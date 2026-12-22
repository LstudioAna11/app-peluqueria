import {useState,useRef,type FormEvent,type CSSProperties} from 'react';
export type SecureAccessResult={ok:true;role:'admin'|'client';token:string;clientId?:string|null;expiresAt:string;whatsappConsent?:boolean};
const endpoint=String(import.meta.env.VITE_SUPABASE_URL||'').replace(/\/+$/,'')+'/functions/v1/studio-secure-access';
const key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||'');
const field:CSSProperties={width:'100%',boxSizing:'border-box',minHeight:48,padding:'12px',background:'#332D25',border:'1px solid #87704B',borderRadius:7,color:'#FFF8EE',fontSize:16};
const button:CSSProperties={width:'100%',minHeight:48,padding:12,background:'#C49A58',border:0,borderRadius:6,color:'#29231F',fontWeight:700};
async function request(body:Record<string,unknown>){
 if(!key)throw Error('No se pudo configurar el acceso al servidor.');
 const response=await fetch(endpoint,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify(body),signal:AbortSignal.timeout(25000)});
 const data=await response.json().catch(()=>null);
 if(!response.ok||!data)throw Error(data?.error||'No se pudo conectar con el servidor.');
 return data;
}
export default function SecureAccessForm({role,onVerified}:{role:'admin'|'client';onVerified:(r:SecureAccessResult)=>Promise<void>}){
 const [email,setEmail]=useState(''),[pin,setPin]=useState(''),[code,setCode]=useState(''),[challenge,setChallenge]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const pending=useRef(false);
 async function submit(e:FormEvent){
  e.preventDefault();if(pending.current)return;pending.current=true;setBusy(true);setError('');
  try{
   if(!challenge){
    const r=await request({operation:'start',role,email:email.trim().toLowerCase(),pin});
    if(typeof r.challengeId!=='string')throw Error('No se pudo iniciar la verificación.');
    setChallenge(r.challengeId);
   }else{
    const r=await request({operation:'verify',role,pin,challengeId:challenge,code});
    if(r.ok!==true||r.role!==role||typeof r.token!=='string'||typeof r.expiresAt!=='string'||(role==='client'&&typeof r.clientId!=='string'))throw Error('No se ha podido verificar la sesión.');
    await onVerified(r as SecureAccessResult);
    setPin('');setCode('');setChallenge('');
   }
  }catch(e){setError(e instanceof Error?e.message:'No se pudo verificar el acceso.');}
  finally{pending.current=false;setBusy(false);}
 }
 return <form onSubmit={submit} style={{maxWidth:320,margin:'0 auto',display:'grid',gap:12,textAlign:'left'}}>
  {!challenge?<><label htmlFor={'secure-email-'+role} style={{color:'#D6CBB8',fontSize:13}}>Correo electrónico</label>
   <input id={'secure-email-'+role} type="email" autoComplete="email" required maxLength={254} style={field} value={email} onChange={e=>setEmail(e.target.value)} disabled={busy}/>
   <label htmlFor={'secure-pin-'+role} style={{color:'#D6CBB8',fontSize:13}}>{role==='admin'?'PIN maestro':'PIN personal'}</label>
   <input id={'secure-pin-'+role} type="password" autoComplete="current-password" inputMode="numeric" pattern="[0-9]{4}" required maxLength={4} style={{...field,letterSpacing:8,textAlign:'center'}} value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,'').slice(0,4))} disabled={busy}/>
  </>:<><p style={{color:'#D6CBB8',fontSize:13,lineHeight:1.6}}>Si los datos son correctos, recibirás un código en tu correo. Caduca en cinco minutos.</p>
   <label htmlFor={'secure-code-'+role} style={{color:'#D6CBB8',fontSize:13}}>Código de verificación</label>
   <input id={'secure-code-'+role} type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,'').slice(0,6))} style={{...field,letterSpacing:8,textAlign:'center'}} disabled={busy}/></>}
  {error&&<p role="alert" style={{color:'#F2B8AC',fontSize:13,lineHeight:1.6}}>{error}</p>}
  <button type="submit" style={{...button,opacity:busy ? 0.6 : 1}} disabled={busy||(!challenge?pin.length!==4||!email.trim():code.length!==6)}>{busy?'Verificando…':challenge?'Confirmar acceso':'Enviar código'}</button>
  {challenge&&<button type="button" disabled={busy} onClick={()=>{setChallenge('');setCode('');setPin('');setError('');}} style={{background:'none',color:'#E4C687',border:0,minHeight:44}}>Volver y solicitar otro código</button>}
 </form>;
}
