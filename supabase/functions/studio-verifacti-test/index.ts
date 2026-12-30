import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

// Only a read-only health check; NO invoice creation or production path.
const cors = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type','Access-Control-Allow-Methods':'POST,OPTIONS'};
const json = (body: Record<string, unknown>, status = 200) => new Response(JSON.stringify(body), {status, headers:{...cors,'Content-Type':'application/json','Cache-Control':'no-store'}});
Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null,{headers:cors});
  if (req.method !== 'POST') return json({error:'Método no permitido.'},405);
  try {
    const token = (/^Bearer\s+(\S+)$/i.exec(req.headers.get('authorization') || '') || [])[1] || '';
    if (!token || token.length > 512) return json({error:'Accede como administradora.'},401);
    const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('STUDIO_BACKEND_KEY')!, {auth:{persistSession:false,autoRefreshToken:false}});
    const {data:session,error:authError} = await client.from('api_tokens').select('role,expires_at').eq('token',token).maybeSingle();
    if (authError) return json({error:'No se pudo comprobar la sesión.'},503);
    if (!session || !Number.isFinite(Date.parse(session.expires_at)) || Date.parse(session.expires_at) <= Date.now()) return json({error:'La sesión ha caducado.'},401);
    if (session.role !== 'admin') return json({error:'Solo administración puede consultar la conexión fiscal de prueba.'},403);
    const raw = await req.text();
    if (raw.length > 256) return json({error:'Petición no válida.'},400);
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return json({error:'Petición no válida.'},400); }
    if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length !== 1 || (body as {action?:unknown}).action !== 'health') return json({error:'Solo se permite comprobar la conexión de prueba.'},422);
    const key = Deno.env.get('VERIFACTI_TEST_API_KEY')?.trim() || '';
    if (!key) return json({ok:true,state:'missing',message:'Falta configurar la clave de prueba en Supabase.'});
    if (!/^vf_test_[A-Za-z0-9._~-]+$/.test(key)) return json({ok:true,state:'blocked',message:'Clave bloqueada: solo se permite una clave vf_test_ de Verifacti.'});
    let response:Response;
    try {
      response = await fetch('https://api.verifacti.com/verifactu/health',{method:'GET',headers:{Authorization:'Bearer '+key,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(12000)});
    } catch { return json({ok:true,state:'unavailable',message:'No se ha podido contactar con Verifacti. Inténtalo más tarde.'}); }
    // Never return the provider body, headers, NIF or key to the browser or logs.
    if (response.status === 200) return json({ok:true,state:'connected',message:'Conexión de prueba verificada. No se ha enviado ninguna factura.'});
    if (response.status === 401 || response.status === 403) return json({ok:true,state:'rejected',message:'Verifacti no acepta la clave de prueba o el NIF de prueba está desactivado.'});
    return json({ok:true,state:'unavailable',message:'Verifacti no ha confirmado la conexión. Comprueba el servicio e inténtalo más tarde.'});
  } catch { return json({error:'No se pudo comprobar la conexión de prueba.'},503); }
});
