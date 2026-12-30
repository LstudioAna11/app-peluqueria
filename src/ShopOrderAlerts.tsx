import {useEffect,useRef,useState} from 'react';
import {Bell,Mail,RefreshCw,ArrowRight} from 'lucide-react';
import {currentToken,storedRole} from './studioApi';
import './shop-order-alerts.css';

type Status={recipient:string|null;mode:'preparing'|'maintenance'|'open';pending:number;accepted:number;notAccepted:number};
const url=String(import.meta.env.VITE_SUPABASE_URL||'').replace(/\/+$/,'');
const key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||'');
const mail=/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/;
const valid=(s:any):s is Status=>!!s&&['preparing','maintenance','open'].includes(s.mode)&&(s.recipient===null||(typeof s.recipient==='string'&&mail.test(s.recipient)))&&['pending','accepted','notAccepted'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0);
async function request(body:unknown,signal:AbortSignal):Promise<Status>{
 const token=currentToken();
 if(!url||!key||!token||storedRole()!=='admin')throw Error('Accede a la intranet.');
 const response=await fetch(url+'/functions/v1/studio-shop-alerts',{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+token},body:JSON.stringify(body),cache:'no-store',signal});
 const result=await response.json().catch(()=>null);
 if(token!==currentToken()||storedRole()!=='admin')throw Error('La sesión ha cambiado.');
 if(!response.ok)throw Error(result?.error||'No se pudieron consultar los avisos.');
 if(!valid(result))throw Error('El estado de los avisos no es válido.');
 return result;
}
export default function ShopOrderAlerts({showSettings,onOpen}:{showSettings:boolean;onOpen:()=>void}){
 const [status,setStatus]=useState<Status|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[saving,setSaving]=useState(false),[draft,setDraft]=useState(''),[edited,setEdited]=useState(false),[result,setResult]=useState(''),[preview,setPreview]=useState(false);
 const mounted=useRef(false),pending=useRef<AbortController|null>(null),saveRef=useRef<AbortController|null>(null);
 async function refresh(){
  if(!mounted.current||pending.current||saveRef.current||!currentToken()||storedRole()!=='admin')return;
  const controller=new AbortController();pending.current=controller;setBusy(true);
  const timer=window.setTimeout(()=>controller.abort(),15000);
  try{const data=await request({operation:'status'},controller.signal);if(mounted.current&&pending.current===controller){setStatus(data);setError('');}}
  catch(e){if(mounted.current&&pending.current===controller){setStatus(null);setError(e instanceof Error&&e.name!=='AbortError'?e.message:'No se pudieron comprobar los avisos.');}}
  finally{window.clearTimeout(timer);if(pending.current===controller){pending.current=null;if(mounted.current)setBusy(false);}}
 }
 useEffect(()=>{
  mounted.current=true;void refresh();
  const interval=window.setInterval(()=>{if(document.visibilityState==='visible')void refresh();},45000);
  const onVisible=()=>{if(document.visibilityState==='visible')void refresh();};
  window.addEventListener('focus',onVisible);document.addEventListener('visibilitychange',onVisible);
  return()=>{mounted.current=false;const p=pending.current;pending.current=null;p?.abort();const s=saveRef.current;saveRef.current=null;s?.abort();window.clearInterval(interval);window.removeEventListener('focus',onVisible);document.removeEventListener('visibilitychange',onVisible);};
 },[]);
 useEffect(()=>{if(showSettings){setEdited(false);setResult('');setPreview(false);void refresh();}},[showSettings]);
 useEffect(()=>{if(!edited&&status)setDraft(status.recipient||'');},[status,edited]);
 async function save(recipient:string|null){
  if(saveRef.current||!status)return;
  if(recipient!==null&&(!mail.test(recipient)||recipient.length>254))return;
  if(!window.confirm(recipient?'¿Recibir avisos de pedidos reales en '+recipient+'?':'¿Desactivar los avisos por correo? Los avisos en 360studio seguirán activos.'))return;
  const old=pending.current;pending.current=null;old?.abort();setBusy(false);
  const controller=new AbortController();saveRef.current=controller;setSaving(true);setResult('');setError('');
  const timer=window.setTimeout(()=>controller.abort(),15000);
  try{const data=await request({operation:'save',recipient,confirmed:true},controller.signal);if(mounted.current&&saveRef.current===controller){setStatus(data);setDraft(data.recipient||'');setEdited(false);setResult(recipient?'Correo guardado. No se ha enviado ninguna prueba.':'Avisos por correo desactivados.');}}
  catch(e){if(mounted.current&&saveRef.current===controller)setError(e instanceof Error&&e.name!=='AbortError'?e.message:'No se pudo confirmar el cambio. Actualiza el estado.');}
  finally{window.clearTimeout(timer);if(saveRef.current===controller){saveRef.current=null;if(mounted.current)setSaving(false);}}
 }
 return <>
  {status&&status.pending>0&&!showSettings&&<aside className="lst-shop-alert-banner" role="status"><Bell size={22} aria-hidden="true"/><div><strong>{status.pending===1?'1 nuevo pedido online':status.pending+' nuevos pedidos online'}</strong><p>Pendientes de preparar</p></div><button type="button" onClick={onOpen}>Ver tienda <ArrowRight size={17}/></button></aside>}
  {showSettings&&<section className="lst-shop-alert-panel" aria-label="Avisos de pedidos online">
   <header><div><h2><Bell size={21}/> Avisos de pedidos online</h2><p>Recibe un aviso en 360studio y por correo al registrarse cada reserva real.</p></div><button type="button" disabled={busy||saving} onClick={refresh}><RefreshCw size={17}/> {busy?'Actualizando…':'Actualizar'}</button></header>
   {error&&<p role="alert" className="lst-shop-alert-error">{error}</p>}
   {status&&<>
    <div className="lst-shop-alert-state"><div><strong>{status.pending}</strong><span>Nuevos pedidos</span></div><div><strong>{status.accepted}</strong><span>Emails aceptados</span></div><div><strong>{status.notAccepted}</strong><span>Envíos por revisar</span></div></div>
    <p>{status.mode==='open'?(status.recipient?'Avisos de correo configurados.':'Falta guardar un destinatario de correo.'):'Tienda cerrada. Los ensayos no envían avisos.'}</p>
    <form onSubmit={e=>{e.preventDefault();void save(draft.trim());}}><label>Correo para nuevos pedidos<input type="email" placeholder="Tu correo de administración" required value={draft} maxLength={254} disabled={saving} onChange={e=>{setEdited(true);setDraft(e.target.value);}}/></label><div className="lst-shop-alert-actions"><button type="submit" className="lst-shop-alert-primary" disabled={saving||!mail.test(draft.trim())||draft.trim()===status.recipient}>Guardar correo</button>{status.recipient&&<button type="button" disabled={saving} onClick={()=>void save(null)}>Desactivar correo</button>}</div></form>
    {result&&<p role="status">{result}</p>}
    {status.notAccepted>0&&<p className="lst-shop-alert-error">Hay envíos sin confirmación. Consulta los pedidos en Gestión; no se repiten automáticamente si existe riesgo de duplicado.</p>}
    <button type="button" onClick={()=>setPreview(v=>!v)}><Mail size={17}/> {preview?'Ocultar ejemplo':'Ver ejemplo de aviso'}</button>
    {preview&&<article className="lst-shop-alert-example"><small>PRUEBA · NO ENVIADO</small><h3>Nuevo pedido online</h3><p>Referencia DEMO-001 · Cliente de prueba</p><div><span>1 × Glow Cleanser</span><strong>32,00 €</strong></div><div><span>1 × Glow Conditioner</span><strong>37,35 €</strong></div><div><strong>Total</strong><strong>69,35 €</strong></div><p>Recogida y pago en el Studio.</p></article>}
   </>}
   {!status&&!error&&<p role="status">Comprobando avisos…</p>}
  </section>}
 </>;
}
