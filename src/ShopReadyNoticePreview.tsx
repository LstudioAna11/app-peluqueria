import {useEffect,useRef,useState} from 'react';
import {Mail,X,RefreshCw,LockKeyhole} from 'lucide-react';
import {currentToken,storedRole} from './studioApi';
import './shop-ready-notice-preview.css';
type Preview={subject:string;html:string;simulated:true};
function NoticeContent({close}:{close:()=>void}){
 const [preview,setPreview]=useState<Preview|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(true),[version,setVersion]=useState(0);
 useEffect(()=>{
  let stopped=false;const controller=new AbortController(),timer=window.setTimeout(()=>controller.abort(),15000);
  setLoading(true);setError('');setPreview(null);
  async function load(){
   const token=currentToken(),url=String(import.meta.env.VITE_SUPABASE_URL||'').replace(/\/+$/,''),key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||'');
   if(!token||storedRole()!=='admin'||!url||!key)throw Error('Accede a la intranet.');
   const response=await fetch(url+'/functions/v1/studio-shop-notice',{method:'POST',headers:{Authorization:'Bearer '+token,apikey:key,'Content-Type':'application/json'},body:JSON.stringify({operation:'preview'}),signal:controller.signal,cache:'no-store'});
   const result=await response.json().catch(()=>null);
   if(token!==currentToken()||storedRole()!=='admin')throw Error('La sesión ha cambiado.');
   if(!response.ok||result?.simulated!==true||typeof result.subject!=='string'||typeof result.html!=='string'||result.html.length>30000)throw Error('No se pudo consultar la vista previa.');
   if(!stopped)setPreview(result);
  }
  load().catch(e=>{if(!stopped)setError(e?.name==='AbortError'?'La consulta ha tardado demasiado.':String(e?.message||'No se pudo cargar el aviso.'));}).finally(()=>{if(!stopped)setLoading(false);clearTimeout(timer);});
  return()=>{stopped=true;controller.abort();clearTimeout(timer);};
 },[version]);
 return <div className="lst-notice-wrap"><header><h2 id="lst-notice-title">Aviso de recogida</h2><button type="button" onClick={close} aria-label="Cerrar vista previa"><X size={20}/></button></header>
 <div className="lst-notice-lock"><LockKeyhole size={20}/><span>Vista previa de prueba. No se envía ningún correo, no se reserva stock y no se inicia el plazo de 48 horas.</span></div>
 {loading?<p role="status">Cargando plantilla…</p>:error?<div role="alert">{error}<button type="button" onClick={()=>setVersion(v=>v+1)}><RefreshCw size={17}/> Reintentar</button></div>:preview&&<><p><strong>Asunto:</strong> {preview.subject}</p><iframe title="Vista previa del correo simulado" sandbox="" referrerPolicy="no-referrer" srcDoc={preview.html}/></>}
 </div>;
}
export default function ShopReadyNoticePreview(){
 const ref=useRef<HTMLDialogElement>(null),[open,setOpen]=useState(false);
 return <><button type="button" className="lst-notice-open" onClick={()=>{ref.current?.showModal();setOpen(true);}}><Mail size={18}/> Ver aviso de recogida</button><dialog className="lst-notice-dialog" ref={ref} aria-labelledby="lst-notice-title" onClose={()=>setOpen(false)}>{open&&<NoticeContent close={()=>ref.current?.close()}/>}</dialog></>;
}
