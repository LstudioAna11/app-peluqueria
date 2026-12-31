# Project memory

## Product intent & audience

- L'Studio Ana: single-page React PWA (Vite) with a multilingual client booking portal (secure access) and a 360° studio management intranet view.
- End users: multilingual client audience; intranet (360studio) is studio-only (admin session).
- Client records ("fichas", ~90) may share an email across family members with distinct PINs.

## Brand personality & voice

- Elegant, bespoke, production-grade; explicitly not cookie-cutter.

## Visual design & UX direction

- Tailwind CSS styling; Lucide React icons; `@/` alias for `src/` imports.
- 360studio uses a chocolate/gold palette; new sections must preserve that design language.
- Portal screens include: gift cards (regalos), vouchers (bonos), appointment management (gestión de citas), repeat-appointment flow (repetir cita), permissions (permisos), server error messages, popups/modals, accessibility labels.
- UI text driven by translation dictionaries wired to the language selector; language prop passed down to portal components.
- Login UX: single secure-access form (email + 4-digit PIN + 6-digit email code); password-manager autofill supported; "Confiar en este dispositivo" checkbox during code verification; a "forget this device" option exists.
- Printed documents (tickets, facturas, rectificativas, cierres, docs de prueba) use a logo adapted via `prepareDemoLogo` (B/W, no dark background, centered, compact for 58 mm thermal printer); fiscal data printed below the logo; text fallback "L'Studio Ana" if image fails.

## Decisions, constraints & rationale

- i18n: 12 languages, 734 keys each; Spanish primary. Proper nouns, some intranet texts, private notes/descriptions/saved posts intentionally kept in Spanish/original language. New keys must be added across all 12 languages; verify via build.
- Preserve existing design and app logic; only touch what the task requires.
- Auth: PINs stored as peppered hashes (pgcrypto in `extensions` schema); 6-digit email codes hashed, expire 5 min, max 5 attempts; case-insensitive email lookup; trusted devices last 30 days; trusted-device sessions last 30 days with automatic restore and re-auth via email+PIN only; `start` may return `ok:false` with `challengeId` (401) to avoid revealing email existence.
- Edge function `studio-secure-access` (deployed) handles start/redeem, sends codes via Resend; registration and PIN recovery use the same system.
- Legacy PIN-only auth fully removed: server `auth` action returns 410; `authenticate` removed from `studioApi.ts`; `AuthResult` type retained for portal registration.
- Supabase structure not to be modified beyond applied migrations; do not publish. Do not redeploy already-deployed edge functions unless asked.
- Billing (Caja → Facturación, "Facturación 2027" trial screen): «Configuración fiscal» section under the Verifacti card, connected to `studio-billing-setup` via admin session (no redeploy). Action `get` returns billing series (with `nextReference`), planned start date, and issuer data; `save` accepts `issuer` object. Header shows «En preparación · Envíos a Verifacti desactivados». Real invoicing, counters, and Caja behavior untouched — preparation phase only.
- Ticket/document logo priority: logo configured in Caja → Ajustes → «Datos de impresión del ticket», fallback to bundled `lstudio-logo-v3-512.png`, then text fallback. Applied via `prepareDemoLogo` in all print paths: real Caja tickets (preview modal + direct print on payment), cash closings, practice tickets, and demo invoices/rectificatives/PDFs. Image load awaited; never modify amounts, numbering, payments, or Verifacti config when touching print layouts.

## Open questions & assumptions

- Real-world email deliverability of 6-digit codes via Resend still pending confirmation.
- 30-day session restore flow not yet user-tested end-to-end.
- Private notes/descriptions/saved posts translation strategy still pending.
- Some hard-coded strings may remain unconnected to the language selector if outside touched modules.
- «Configuración fiscal» section only build-verified; browser check of issuer data load pending.
- Adapted logo legibility on real thermal printer / PDFs not yet visually verified by user.
- Terminal tool limits can block repeated build checks; static review used as fallback.