import { useRef, useState } from 'react';
import { CheckCircle2, ShieldCheck, RefreshCw, AlertCircle } from 'lucide-react';
import { currentToken, storedRole } from './studioApi';

type Connection = {state:'idle'|'missing'|'blocked'|'connected'|'rejected'|'unavailable'|'error';message:string};
const states:Record<Connection['state'],string> = {idle:'Sin comprobar',missing:'Pendiente de configurar',blocked:'Clave bloqueada',connected:'Conectado · Pruebas',rejected:'Clave no aceptada',unavailable:'Sin conexión',error:'No se pudo comprobar'};

export default function VerifactiTestConnection(){
  const [status,setStatus]=useState<Connection>({state:'idle',message:'Conecta la cuenta gratuita de Verifacti antes de realizar pruebas externas.'});
  const [busy,setBusy]=useState(false);
  const lock=useRef(false);
  async function check(){
    if(lock.current)return;
    const token=currentToken();
    if(!token||storedRole()!=='admin'){setStatus({state:'error',message:'Accede como administradora.'});return;}
    lock.current=true;setBusy(true);
    try{
      const url=String(import.meta.env.VITE_SUPABASE_URL||'');
      const key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||'');
      if(!url||!key)throw Error('La conexión con Supabase no está configurada.');
      const response=await fetch(url.replace(/\/$/,'')+'/functions/v1/studio-verifacti-test',{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+token},body:JSON.stringify({action:'health'}),signal:AbortSignal.timeout(22000),cache:'no-store'});
      if(currentToken()!==token||storedRole()!=='admin')throw Error('La sesión ha cambiado.');
      const result=await response.json();
      if(!response.ok||result.ok!==true||!['missing','blocked','connected','rejected','unavailable'].includes(result.state)||typeof result.message!=='string')throw Error('No se pudo comprobar la conexión. Revisa la sesión o la función de Supabase.');
      setStatus({state:result.state,message:result.message});
    }catch(error){setStatus({state:'error',message:error instanceof Error?error.message:'No se pudo comprobar la conexión.'});}
    finally{lock.current=false;setBusy(false);}
  }
  return <section className="cash-card" aria-label="Conexión Verifacti de prueba" style={{display:'grid',gap:12}}>
    <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',justifyContent:'space-between'}}><h3 style={{display:'flex',alignItems:'center',gap:8,margin:0}}><ShieldCheck size={20}/>Verifacti · conexión de prueba</h3><span style={{color:'#E4C687',fontWeight:600}}>Producción bloqueada</span></div>
    <div role="status" aria-live="polite" style={{display:'flex',gap:8,alignItems:'flex-start',padding:12,border:'1px solid #8B694B',borderRadius:8}}>{status.state==='connected'?<CheckCircle2 size={20} color="#BDE1B8"/>:<AlertCircle size={20} color="#E4C687"/>}<div><strong>{busy?'Comprobando…':states[status.state]}</strong><p style={{margin:'4px 0 0'}}>{status.message}</p></div></div>
    <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}><button type="button" disabled={busy} onClick={()=>void check()}><RefreshCw size={16}/> {busy?'Comprobando…':'Comprobar conexión'}</button><a href="https://app.verifacti.com" target="_blank" rel="noopener noreferrer" style={{color:'#E4C687'}}>Abrir Verifacti</a></div>
    <small>Solo consulta de conexión. No modifica Caja, inventario ni facturas, y no envía ningún registro a Hacienda.</small>
  </section>;
}
