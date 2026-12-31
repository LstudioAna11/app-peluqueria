import { useRef, useState } from 'react';
import { CheckCircle2, ShieldCheck, RefreshCw, AlertCircle, QrCode, FileText } from 'lucide-react';
import { currentToken, storedRole } from './studioApi';

type Connection = {state:'idle'|'missing'|'blocked'|'connected'|'rejected'|'unavailable'|'error';message:string};
const states:Record<Connection['state'],string> = {idle:'Sin comprobar',missing:'Pendiente de configurar',blocked:'Clave bloqueada',connected:'Conectado · Pruebas',rejected:'Clave no aceptada',unavailable:'Sin conexión',error:'No se pudo comprobar'};
type Sample = {reference:string;status:string;qr:string|null;url:string|null};
const SAMPLE_PRICE = '55,00 €';

function pick(...values:unknown[]):string|null{
  for(const value of values){if(typeof value==='string'&&value.trim())return value.trim();}
  return null;
}
function parseSample(result:any):Sample|null{
  if(!result||typeof result!=='object')return null;
  const source = result.sample&&typeof result.sample==='object'?{...result.sample,...result}:result;
  const reference = pick(source.reference,source.id,source.sample_id);
  if(!reference)return null;
  return {reference,status:pick(source.status,source.estado,source.sample_status,source.aeat_state)||'Desconocido',qr:pick(source.qr,source.qr_url,source.qr_image,source.qrUrl),url:pick(source.url,source.verifacti_url,source.link)};
}
async function callVerifacti(action:string,extra:Record<string,unknown>={}){
  const url=String(import.meta.env.VITE_SUPABASE_URL||'');
  const key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||'');
  const token=currentToken();
  if(!token||storedRole()!=='admin')throw Error('Accede como administradora.');
  if(!url||!key)throw Error('La conexión con Supabase no está configurada.');
  const response=await fetch(url.replace(/\/$/,'')+'/functions/v1/studio-verifacti-test',{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+token},body:JSON.stringify({action,...extra}),signal:AbortSignal.timeout(30000),cache:'no-store'});
  const result=await response.json().catch(()=>null);
  if(!response.ok||result?.ok!==true)throw Error(typeof result?.error==='string'&&result.error?result.error:'No se pudo completar la operación de prueba.');
  return result;
}

export default function VerifactiTestConnection(){
  const [status,setStatus]=useState<Connection>({state:'idle',message:'Conecta la cuenta gratuita de Verifacti antes de realizar pruebas externas.'});
  const [busy,setBusy]=useState(false);
  const [sample,setSample]=useState<Sample|null>(null);
  const [sampleBusy,setSampleBusy]=useState(false);
  const [sampleError,setSampleError]=useState('');
  const [sampleNote,setSampleNote]=useState('');
  const lock=useRef(false),sampleLock=useRef(false);
  async function check(){
    if(lock.current)return;
    const token=currentToken();
    if(!token||storedRole()!=='admin'){setStatus({state:'error',message:'Accede como administradora.'});return;}
    lock.current=true;setBusy(true);
    try{
      const result=await callVerifacti('health');
      if(!['missing','blocked','connected','rejected','unavailable'].includes(result.state)||typeof result.message!=='string')throw Error('No se pudo comprobar la conexión. Revisa la sesión o la función de Supabase.');
      setStatus({state:result.state,message:result.message});
      if(result.state==='connected'&&result.can_create_ticket===true)void loadSample();
    }catch(error){setStatus({state:'error',message:error instanceof Error?error.message:'No se pudo comprobar la conexión.'});}
    finally{lock.current=false;setBusy(false);}
  }
  async function loadSample(){
    if(sampleLock.current)return;
    sampleLock.current=true;
    try{
      const result=await callVerifacti('sample-read');
      const found=parseSample(result);
      if(found){setSample(found);setSampleNote('Ya existe un ticket de prueba enviado. No se permite duplicarlo.');}
    }catch{/* reading the stored sample is optional */}
    finally{sampleLock.current=false;}
  }
  async function sendSample(){
    if(sampleLock.current||sampleBusy||sample)return;
    if(!window.confirm('Se enviará a Verifacti (entorno de PRUEBAS) un ticket fiscal ficticio de '+SAMPLE_PRICE+', sin datos reales y sin validez fiscal. No afecta a Caja ni a las facturas reales. ¿Continuar?'))return;
    sampleLock.current=true;setSampleBusy(true);setSampleError('');setSampleNote('');
    try{
      const result=await callVerifacti('sample-create');
      const created=parseSample(result);
      if(!created)throw Error('Verifacti no devolvió la referencia del ticket de prueba.');
      setSample(created);
      if(!pick(result.status,result.estado))void refreshStatus(created.reference,true);
    }catch(error){setSampleError(error instanceof Error?error.message:'No se pudo enviar el ticket de prueba.');}
    finally{sampleLock.current=false;setSampleBusy(false);}
  }
  async function refreshStatus(reference?:string,silent=false){
    const target=reference||sample?.reference;
    if(!target||sampleLock.current)return;
    if(!silent){sampleLock.current=true;setSampleBusy(true);setSampleError('');setSampleNote('');}
    try{
      const result=await callVerifacti('sample-status',{reference:target});
      const updated=parseSample(result);
      if(updated)setSample(old=>old?{...old,status:updated.status,qr:updated.qr??old.qr,url:updated.url??old.url}:updated);
      else if(!silent)setSampleError('Verifacti no devolvió el estado del ticket.');
    }catch(error){if(!silent)setSampleError(error instanceof Error?error.message:'No se pudo consultar el estado.');}
    finally{if(!silent){sampleLock.current=false;setSampleBusy(false);}}
  }
  const canSend=status.state==='connected'&&!sample;
  return <section className="cash-card" aria-label="Conexión Verifacti de prueba" style={{display:'grid',gap:12}}>
    <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',justifyContent:'space-between'}}><h3 style={{display:'flex',alignItems:'center',gap:8,margin:0}}><ShieldCheck size={20}/>Verifacti · conexión de prueba</h3><span style={{color:'#E4C687',fontWeight:600}}>Producción bloqueada</span></div>
    <div role="status" aria-live="polite" style={{display:'flex',gap:8,alignItems:'flex-start',padding:12,border:'1px solid #8B694B',borderRadius:8}}>{status.state==='connected'?<CheckCircle2 size={20} color="#BDE1B8"/>:<AlertCircle size={20} color="#E4C687"/>}<div><strong>{busy?'Comprobando…':states[status.state]}</strong><p style={{margin:'4px 0 0'}}>{status.message}</p></div></div>
    <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}><button type="button" disabled={busy} onClick={()=>void check()}><RefreshCw size={16}/> {busy?'Comprobando…':'Comprobar conexión'}</button><a href="https://app.verifacti.com" target="_blank" rel="noopener noreferrer" style={{color:'#E4C687'}}>Abrir Verifacti</a></div>
    <div role="separator" style={{borderTop:'1px solid #66503a'}}/>
    <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',justifyContent:'space-between'}}>
      <h4 style={{display:'flex',alignItems:'center',gap:8,margin:0,fontSize:'.95rem'}}><FileText size={18}/>Primer ticket fiscal de prueba</h4>
      <span style={{color:'#ac9882',fontSize:'.78rem'}}>Entorno de pruebas · sin validez fiscal</span>
    </div>
    <p style={{margin:0,color:'#ac9882',fontSize:'.84rem',lineHeight:1.5}}>Envía un ticket ficticio de {SAMPLE_PRICE} a Verifacti para comprobar el envío a Hacienda en su entorno de pruebas. No modifica Caja, inventario, la numeración fiscal ni las facturas existentes.</p>
    {sample
      ? <div style={{display:'grid',gap:10,padding:12,border:'1px solid #8B694B',borderRadius:8,background:'#282019'}}>
          <div style={{display:'flex',flexWrap:'wrap',gap:14,alignItems:'center'}}>
            <div style={{minWidth:0,flex:1}}>
              <small style={{color:'#ac9882',display:'block'}}>Referencia</small>
              <strong style={{overflowWrap:'anywhere'}}>{sample.reference}</strong>
            </div>
            <div style={{minWidth:0}}>
              <small style={{color:'#ac9882',display:'block'}}>Estado Verifacti</small>
              <strong style={{color:'#BDE1B8'}}>{sample.status}</strong>
            </div>
          </div>
          {sample.qr&&<div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap'}}><QrCode size={16} color="#E4C687"/><img src={sample.qr} alt="QR de prueba del ticket enviado a Verifacti" width={96} height={96} style={{borderRadius:6,border:'1px solid #8B694B',background:'#fff8ee',objectFit:'contain'}}/></div>}
          <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}>
            <button type="button" disabled={sampleBusy} onClick={()=>void refreshStatus()}><RefreshCw size={16}/> {sampleBusy?'Consultando…':'Comprobar estado'}</button>
            {sample.url&&<a href={sample.url} target="_blank" rel="noopener noreferrer" style={{color:'#E4C687'}}>Ver en Verifacti</a>}
          </div>
          {sampleNote&&<small style={{color:'#ac9882'}}>{sampleNote}</small>}
        </div>
      : <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}>
          <button type="button" className="cash-primary" disabled={!canSend||sampleBusy} onClick={()=>void sendSample()}>{sampleBusy?'Enviando ticket…':'Enviar ticket de prueba · '+SAMPLE_PRICE}</button>
          {!canSend&&!sampleBusy&&<small style={{color:'#ac9882'}}>{status.state==='connected'?'Ticket de prueba ya enviado.':'Comprueba la conexión antes de enviar el ticket.'}</small>}
        </div>}
    {sampleError&&<p role="alert" className="cash-message cash-error" style={{margin:0}}>{sampleError}</p>}
    <small>Solo pruebas en el entorno de Verifacti. No modifica Caja, inventario ni facturas, y no envía ningún registro real a Hacienda.</small>
  </section>;
}
