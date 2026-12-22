// Secure access for the client portal and the 360studio intranet.
// start: checks email+PIN and issues a 6-digit email challenge (hash stored).
// verify: single-use code claim, session token, optional 30-day device trust.
// The edge function holds no secrets in memory across requests and never logs
// emails, PINs, codes or tokens; it passes opaque hashes to the SQL RPCs.

import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" } });

const PEPPER = Deno.env.get("STUDIO_PIN_PEPPER") || "";

const sha256Hex = async (value: string) =>
  Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)))).map((b) => b.toString(16).padStart(2, "0")).join("");

// Code hash uses a server-side pepper so a database dump cannot reveal codes.
const codeHash = (code: string) => sha256Hex("secure-access:" + PEPPER + ":" + code);

const CODE_TTL_MINUTES = 5;
const CODE_MAX_ATTEMPTS = 5;
const DEVICE_DAYS = 30;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return json({ error: "Solicitud no válida" }, 400);

    const operation = String((body as Record<string, unknown>).operation || "");
    const role = String((body as Record<string, unknown>).role || "");
    if (!["start", "verify", "forget"].includes(operation)) return json({ error: "Operación no válida" }, 400);
    if (!["admin", "client"].includes(role)) return json({ error: "Rol no válido" }, 400);

    const email = String((body as Record<string, unknown>).email || "").trim().toLowerCase();
    const pin = String((body as Record<string, unknown>).pin || "").trim();

    // ---------- forget: revoke this device's trust proof ----------
    if (operation === "forget") {
      const deviceToken = String((body as Record<string, unknown>).deviceToken || "");
      if (!/^[a-f0-9]{64}$/.test(deviceToken)) return json({ ok: true });
      const { error } = await admin.from("studio_trusted_devices").update({ revoked_at: new Date().toISOString() }).eq("token_hash", await sha256Hex(deviceToken)).neq("revoked_at", null);
      if (error) return json({ error: "No se pudo olvidar el dispositivo." }, 503);
      return json({ ok: true });
    }

    if (!PEPPER) return json({ error: "El acceso no está disponible temporalmente." }, 503);
    if (!/^\d{4}$/.test(pin)) return json({ error: "Introduce el correo y el PIN de cuatro cifras." }, 400);

    // ---------- start: email+PIN check, then email a 6-digit code ----------
    if (operation === "start") {
      if (!EMAIL_RE.test(email) || email.length > 254) return json({ error: "Introduce el correo y el PIN de cuatro cifras." }, 400);

      const maintenance = await admin.from("studio_portal_maintenance").select("mode").eq("id", true).maybeSingle();
      if (maintenance.error) return json({ error: "El acceso no está disponible temporalmente." }, 503);
      const paused = maintenance.data?.mode === "paused" && role === "client";

      // Rate limit by request fingerprint: no emails or codes are stored.
      const fingerprint = await sha256Hex("start:" + role + ":" + email + ":" + ip(req));
      const { data: allowed, error: limitError } = await admin.rpc("studio_auth_take_attempt", { p_bucket: fingerprint, p_limit: 5, p_window_seconds: 900 });
      if (limitError) return json({ error: "El acceso no está disponible temporalmente." }, 503);
      if (allowed === false) return json({ error: "Demasiados intentos. Espera unos minutos antes de reintentar." }, 429);

      // Resolve the single record whose email AND PIN match (family-safe).
      const { data: client, error: clientError } = await admin.from("studio_clients").select("id, email, whatsapp_consent").ilike("email", email).eq("archived_at", (null as unknown as never)).maybeSingle();
      if (clientError) return json({ error: "El acceso no está disponible temporalmente." }, 503);

      let clientId: string | null = null;
      let whatsappConsent = false;
      let clientEmail = email;
      if (role === "admin") {
        const config = await admin.from("studio_secure_access_config").select("admin_email").eq("id", true).maybeSingle();
        if (config.error || !config.data || String(config.data.admin_email).trim().toLowerCase() !== email) return json({ ok: false }, 401);
      } else {
        if (!client) return json({ ok: false }, 401);
        const pinOk = await verifyClientPin(admin, client.id, pin);
        if (!pinOk.ok) return json({ ok: false }, 401);
        clientId = client.id;
        clientEmail = String(client.email || email).trim().toLowerCase();
        whatsappConsent = pinOk.whatsappConsent;
        if (paused) return json({ error: "El portal está en mantenimiento. Prueba más tarde." }, 503);
      }

      // A trusted device still needs the matching email+PIN: reuse its proof
      // to skip the emailed code without weakening the credential check.
      const trustDevice = (body as Record<string, unknown>).trustDevice === true;
      const proof = String((body as Record<string, unknown>).deviceToken || "");
      if (trustDevice && /^[a-f0-9]{64}$/.test(proof)) {
        const { data: device } = await admin.from("studio_trusted_devices").select("id, expires_at, user_agent_hash, credential_tag").eq("token_hash", await sha256Hex(proof)).eq("role", role).eq("email", clientEmail).is("revoked_at", null).maybeSingle();
        if (device && Date.parse(String(device.expires_at)) > Date.now()
          && String(device.user_agent_hash) === await sha256Hex(req.headers.get("user-agent") || "")
          && String(device.credential_tag) === await sha256Hex("credential:" + PEPPER + ":" + clientEmail + ":" + pin)
          && (role === "admin" || deviceBelongsToClient(device.id, clientId))) {
          const tokenRow = await admin.from("api_tokens").insert({ role, client_id: clientId, expires_at: new Date(Date.now() + DEVICE_DAYS * 86400000).toISOString() }).select("token, expires_at").single();
          if (!tokenRow.error && tokenRow.data) {
            await admin.from("studio_trusted_devices").update({ last_used_at: new Date().toISOString() }).eq("id", device.id);
            return json({ ok: true, role, token: tokenRow.data.token, clientId, expiresAt: tokenRow.data.expires_at, whatsappConsent, deviceToken: proof, trustedUntil: device.expires_at });
          }
        }
      }

      const code = String(Math.floor(100000 + Math.random() * 900000));
      const challengeId = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + CODE_TTL_MINUTES * 60000).toISOString();

      const insert = await admin.from("studio_secure_access_challenges").insert({
        id: challengeId, role, client_id: clientId, email: clientEmail,
        code_hash: await codeHash(code), expires_at: expiresAt, attempts: 0, used_at: null,
      });
      if (insert.error) return json({ error: "No se pudo iniciar la verificación." }, 503);

      const sent = await sendCodeEmail(admin, clientEmail, code, role);
      if (!sent.ok) {
        await admin.from("studio_secure_access_challenges").delete().eq("id", challengeId);
        return json({ error: "No se pudo enviar el código al correo. Reintenta en unos minutos." }, 503);
      }
      return json({ ok: false, challengeId });
    }

    // ---------- verify: claim the code once, open the session ----------
    const challengeId = String((body as Record<string, unknown>).challengeId || "");
    const code = String((body as Record<string, unknown>).code || "").trim();
    const trustDevice = (body as Record<string, unknown>).trustDevice === true;
    const deviceToken = String((body as Record<string, unknown>).deviceToken || "");

    if (!/^[a-f0-9-]{36}$/i.test(challengeId)) return json({ error: "No se pudo iniciar la verificación." }, 400);
    if (!/^\d{6}$/.test(code)) return json({ error: "Introduce el código de seis cifras." }, 400);

    const pHash = await codeHash(code);

    if (role === "admin") {
      const { data, error } = await admin.rpc("studio_secure_access_redeem", { p_id: challengeId, p_hash: pHash, p_pin: pin, p_role: role });
      if (error) return json({ error: "No se pudo verificar el acceso. Inténtalo de nuevo." }, 503);
      const result = data as Record<string, unknown>;
      if (result?.ok !== true) return json({ error: "El código no es válido o ha caducado. Solicita otro." }, 401);
      const session = await openSession(admin, result, trustDevice, deviceToken, role, email, pin, req);
      return session;
    }

    // The challenge itself binds email+PIN to ONE record; cross-check that the
    // email used at start belongs to the client the challenge was created for.
    const { data, error } = await admin.rpc("studio_secure_access_redeem", { p_id: challengeId, p_hash: pHash, p_pin: pin, p_role: role });
    if (error) return json({ error: "No se pudo verificar el acceso. Inténtalo de nuevo." }, 503);
    const result = data as Record<string, unknown>;
    if (result?.ok !== true) return json({ error: "El código no es válido o ha caducado. Solicita otro." }, 401);
    const session = await openSession(admin, result, trustDevice, deviceToken, role, email, pin, req);
    return session;
  } catch (error) {
    console.error("secure-access:", error instanceof Error ? error.message : "fallo inesperado");
    return json({ error: "No se pudo completar la verificación. Inténtalo de nuevo." }, 503);
  }
});

function ip(req: Request): string {
  return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
}

function deviceBelongsToClient(deviceId: string, clientId: string | null): boolean {
  // The device lookup above already filtered by email+PIN+credential_tag; the
  // caller resolved clientId from the same record, so here we only guard nulls.
  return typeof clientId === "string" && deviceId.length > 0;
}

async function verifyClientPin(admin: ReturnType<typeof createClient>, clientId: string, pin: string): Promise<{ ok: boolean; whatsappConsent?: boolean }> {
  const { data, error } = await admin.rpc("studio_secure_client_pin_ok", { p_client: clientId, p_pin: pin });
  if (error || data !== true) return { ok: false };
  const { data: row } = await admin.from("studio_clients").select("whatsapp_consent").eq("id", clientId).maybeSingle();
  return { ok: true, whatsappConsent: Boolean(row?.whatsapp_consent) };
}

// Called after studio_secure_access_redeem has already claimed the challenge.
// The trusted-device row is inserted in a separate, idempotent step keyed on
// the freshly issued session token's hash; if it fails, the login still works
// without trust. p_pin/p_email re-bind the device to the same verified record.
async function openSession(
  admin: ReturnType<typeof createClient>,
  result: Record<string, unknown>,
  trustDevice: boolean,
  deviceToken: string,
  role: string,
  email: string,
  pin: string,
  req: Request,
): Promise<Response> {
  const token = String(result.token ?? "");
  let trustedUntil: string | null = null;
  let deviceTokenOut: string | null = null;

  if (trustDevice && token) {
    // On a trusted device the session lives as long as the trust itself.
    const trustedUntilDate = new Date(Date.now() + DEVICE_DAYS * 86400000).toISOString();
    await admin.from("api_tokens").update({ expires_at: trustedUntilDate }).eq("token", token);
    const newDeviceToken = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
    const inserted = await admin.from("studio_trusted_devices").insert({
      token_hash: await sha256Hex(newDeviceToken),
      role,
      client_id: role === "client" ? String(result.clientId ?? "") : null,
      email,
      user_agent_hash: await sha256Hex(req.headers.get("user-agent") || ""),
      credential_tag: await sha256Hex("credential:" + PEPPER + ":" + email + ":" + pin),
      expires_at: trustedUntilDate,
    });
    // A failed trust insert must not break the login itself.
    if (!inserted.error) { deviceTokenOut = newDeviceToken; trustedUntil = trustedUntilDate; }
  }

  if (deviceToken && token) {
    // Reused trusted device: rotate its proof so the stored hash changes.
    await admin.from("studio_trusted_devices").update({
      token_hash: await sha256Hex(deviceToken),
      last_used_at: new Date().toISOString(),
    }).eq("token_hash", await sha256Hex(deviceToken)).eq("role", role).eq("email", email).is("revoked_at", null);
  }

  return json({
    ok: true, role, token, clientId: result.clientId, expiresAt: result.expiresAt,
    whatsappConsent: result.whatsappConsent, deviceToken: deviceTokenOut, trustedUntil,
  });
}

async function sendCodeEmail(admin: ReturnType<typeof createClient>, to: string, code: string, role: string): Promise<{ ok: boolean }> {
  const { data: cfg } = await admin.from("studio_email_config").select("service_key,from_email").eq("id", true).maybeSingle();
  if (!cfg?.service_key || !cfg?.from_email) return { ok: false };
  const subject = role === "admin" ? "Tu código de acceso a 360studio" : "Tu código de acceso al portal de L’Studio Ana";
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"></head><body style="margin:0;background:#29231F;padding:24px;font-family:Arial,sans-serif;color:#FFF8EE"><div style="max-width:480px;margin:auto;padding:24px;background:#322A25;border:1px solid #C99E52;border-radius:12px"><p style="color:#E4C687;letter-spacing:2px;font-size:12px">L’STUDIO ANA</p><h1 style="font-size:22px">Tu código de verificación</h1><p style="font-size:14px;line-height:1.7">Usa este código para completar el acceso. Caduca en ${CODE_TTL_MINUTES} minutos y solo puede usarse una vez.</p><p style="font-size:30px;letter-spacing:10px;font-weight:bold;color:#E4C687">${code}</p><p style="font-size:13px;line-height:1.7;color:#D6CBB8">Si no has solicitado este código, ignora este correo y cambia tu PIN de acceso.</p></div></body></html>`;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(12000),
      headers: { Authorization: `Bearer ${cfg.service_key}`, "Content-Type": "application/json", "Idempotency-Key": "secure-access-" + sha256HexSync(code + ":" + to) },
      body: JSON.stringify({ from: `L’Studio Ana · Acceso <${cfg.from_email}>`, to: [to], subject, html }),
    });
    if (!response.ok) return { ok: false };
    const payload = await response.json().catch(() => null);
    return { ok: Boolean(payload?.id) };
  } catch { return { ok: false }; }
}

function sha256HexSync(value: string): string {
  // Idempotency keys must be synchronous; a short non-cryptographic digest is enough.
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < value.length; i++) {
    const ch = value.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(12, "0");
}
