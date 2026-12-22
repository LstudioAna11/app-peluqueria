import {useState,useRef,type FormEvent,type CSSProperties} from 'react';
export type SecureAccessResult={ok:true;role:'admin'|'client';token:string;clientId?:string|null;expiresAt:string;whatsappConsent?:boolean};
// Trust proof is not a session: email and PIN are still required.
const trustKey=(role:string)=>'studio_secure_device_v1_'+role;
type TrustedProof={deviceToken:string;trustedUntil:string};
function readTrusted(role:string):TrustedProof|null{try{const x=JSON.parse(localStorage.getItem(trustKey(role))||'null');if(x&&typeof x.deviceToken==='string'&&/^[a-f0-9]{64}$/.test(x.deviceToken)&&typeof x.trustedUntil==='string'&&Date.parse(x.trustedUntil)>Date.now())return x;}catch{}return null;}
function storeTrusted(role:string,r:any){try{if(typeof r.deviceToken==='string'&&/^[a-f0-9]{64}$/.test(r.deviceToken)&&typeof r.trustedUntil==='string'&&Date.parse(r.trustedUntil)>Date.now())localStorage.setItem(trustKey(role),JSON.stringify({deviceToken:r.deviceToken,trustedUntil:r.trustedUntil}));}catch{}}
function clearTrusted(role:string){try{localStorage.removeItem(trustKey(role));}catch{}}
// Offer credentials only to the browser's own password manager after a verified login.
function offerBrowserSave(email:string,pin:string){
 try{
  const P=(window as any).PasswordCredential;
  if(window.isSecureContext&&typeof P==='function'&&navigator.credentials?.store){
   const credential=new P({id:email,password:pin});
   void navigator.credentials.store(credential).catch(()=>undefined);
  }
 }catch{/* Native autocomplete remains available; never persist the PIN in app storage. */}
}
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
 const [trustDevice,setTrustDevice]=useState(()=>!!readTrusted(role)),[remembered,setRemembered]=useState(()=>!!readTrusted(role));
 const pending=useRef(false);
 async function forget(){const saved=readTrusted(role);if(saved)await request({operation:'forget',role,deviceToken:saved.deviceToken});clearTrusted(role);setRemembered(false);setTrustDevice(false);}
 async function finish(r:any,verifiedEmail:string,verifiedPin:string){
  if(r.ok!==true||r.role!==role||typeof r.token!=='string'||typeof r.expiresAt!=='string'||(role==='client'&&typeof r.clientId!=='string'))throw Error('No se ha podido verificar la sesión.');
  await onVerified(r as SecureAccessResult);
  offerBrowserSave(verifiedEmail,verifiedPin);
  if(trustDevice&&r.deviceToken){storeTrusted(role,r);setRemembered(!!readTrusted(role));}
  setPin('');setCode('');setChallenge('');
 }

 async function submit(e:FormEvent){
  e.preventDefault();if(pending.current)return;const fields=new FormData(e.currentTarget as HTMLFormElement);const enteredEmail=challenge?email:String(fields.get('username')||email).trim().toLowerCase();const enteredPin=challenge?pin:String(fields.get('password')||pin);if(!/^\d{4}$/.test(enteredPin)||!enteredEmail){setError('Introduce el correo y el PIN de cuatro cifras.');return;}setEmail(enteredEmail);setPin(enteredPin);pending.current=true;setBusy(true);setError('');
  try{
   if(!challenge){
    const saved=readTrusted(role);
    if(!trustDevice&&saved)await forget();
    const r=await request({operation:'start',role,email:enteredEmail,pin:enteredPin,trustDevice,deviceToken:trustDevice?saved?.deviceToken:undefined});
    if(r.ok===true){await finish(r,enteredEmail,enteredPin);return;}
    if(typeof r.challengeId!=='string')throw Error('No se pudo iniciar la verificación.');
    if(saved){clearTrusted(role);setRemembered(false);}
    setChallenge(r.challengeId);
   }else{
    const r=await request({operation:'verify',role,email:enteredEmail,pin:enteredPin,challengeId:challenge,code,trustDevice});
    await finish(r,enteredEmail,enteredPin);
   }
  }catch(e){setError(e instanceof Error?e.message:'No se pudo verificar el acceso.');}
  finally{pending.current=false;setBusy(false);}
 }
 return <form onSubmit={submit} style={{maxWidth:320,margin:'0 auto',display:'grid',gap:12,textAlign:'left'}}>
  {!challenge?<><label htmlFor={'secure-email-'+role} style={{color:'#D6CBB8',fontSize:13}}>Correo electrónico</label>
   <input id={'secure-email-'+role} name="username" type="email" autoComplete="username" required maxLength={254} style={field} value={email} onChange={e=>setEmail(e.target.value)} disabled={busy}/>
   <label htmlFor={'secure-pin-'+role} style={{color:'#D6CBB8',fontSize:13}}>{role==='admin'?'PIN maestro':'PIN personal'}</label>
   <input id={'secure-pin-'+role} name="password" type="password" autoComplete="current-password" inputMode="numeric" pattern="[0-9]{4}" required maxLength={4} style={{...field,letterSpacing:8,textAlign:'center'}} value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,'').slice(0,4))} disabled={busy}/>
  </>:<><p style={{color:'#D6CBB8',fontSize:13,lineHeight:1.6}}>Si los datos son correctos, recibirás un código en tu correo. Caduca en cinco minutos.</p>
   <label htmlFor={'secure-code-'+role} style={{color:'#D6CBB8',fontSize:13}}>Código de verificación</label>
   <input id={'secure-code-'+role} type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,'').slice(0,6))} style={{...field,letterSpacing:8,textAlign:'center'}} disabled={busy}/></>}
  <label style={{display:'flex',gap:9,alignItems:'flex-start',color:'#D6CBB8',fontSize:13,lineHeight:1.5}}><input type="checkbox" checked={trustDevice} disabled={busy} onChange={e=>setTrustDevice(e.target.checked)} style={{accentColor:'#C49A58',width:18,height:18,flexShrink:0}}/><span>Confiar en este dispositivo durante 30 días. No uses esta opción en equipos compartidos.</span></label>
  {remembered&&!challenge&&<button type="button" disabled={busy} onClick={async()=>{if(pending.current)return;pending.current=true;setBusy(true);setError('');try{await forget();}catch(e){setError(e instanceof Error?e.message:'No se pudo olvidar el dispositivo.');}finally{pending.current=false;setBusy(false);}}} style={{background:'none',color:'#E4C687',border:0,minHeight:44}}>Olvidar este dispositivo</button>}
  {error&&<p role="alert" style={{color:'#F2B8AC',fontSize:13,lineHeight:1.6}}>{error}</p>}
  <button type="submit" style={{...button,opacity:busy ? 0.6 : 1}} disabled={busy||(!!challenge&&code.length!==6)}>{busy?'Verificando…':challenge?'Confirmar acceso':remembered&&trustDevice?'Entrar':'Enviar código'}</button>
  {challenge&&<button type="button" disabled={busy} onClick={()=>{setChallenge('');setCode('');setPin('');setError('');}} style={{background:'none',color:'#E4C687',border:0,minHeight:44}}>Volver y solicitar otro código</button>}
 </form>;
}

// lst-trusted-device-v1
// lst-browser-pin-autofill-v1
