import {useState,useRef} from 'react';
import {currentToken,storedRole} from './studioApi';
import './shop-order-actions.css';
type Operation='prepare'|'notice'|'collect'|'cancel'|'refund';
type Method='cash'|'card'|'bizum';
type Order={id:string;status:string;clientName:string;totalCents:number;noticeState:string|null;returned:boolean;paymentMethod:string|null;lines:{id:string;name:string;quantity:number}[]};
type Props={order:Order;enabled:boolean;noticeEnabled:boolean;shiftId:string|null;busy:boolean;setBusy:(value:boolean)=>void;onResult:(message:string,error:boolean)=>void};
const names:Record<Operation,string>={prepare:'Preparar',notice:'Avisar al cliente',collect:'Registrar cobro',cancel:'Cancelar pedido',refund:'Registrar devolución'};
const methods:Record<Method,string>={cash:'Efectivo',card:'Tarjeta (datáfono)',bizum:'Bizum'};
const eur=(c:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(c/100);
async function request(operation:Operation,body:Record<string,unknown>){
 const token=currentToken(),url=String(import.meta.env.VITE_SUPABASE_URL||'').replace(/\/+$/,''),key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||'');
 if(!token||storedRole()!=='admin'||!url||!key)throw Error('Accede a la intranet.');
 const controller=new AbortController(),timer=window.setTimeout(()=>controller.abort(),25000);
 try{
  const res=await fetch(url+'/functions/v1/'+(operation==='notice'?'studio-shop-notice':'studio-shop-admin'),{method:'POST',headers:{Authorization:'Bearer '+token,apikey:key,'Content-Type':'application/json'},body:JSON.stringify({...body,operation:operation==='notice'?'send':operation}),signal:controller.signal,cache:'no-store'});
  const data=await res.json().catch(()=>null);
  if(token!==currentToken()||storedRole()!=='admin')throw Error('La sesión ha cambiado. Consulta el estado antes de repetir.');
  if(!res.ok)throw Error(data?.error||'No se ha podido confirmar la operación. Actualiza el pedido antes de repetir.');
  if(operation==='notice'?data?.state!=='accepted':data?.ok!==true)throw Error('Resultado no confirmado. Actualiza el pedido antes de repetir.');
  return data;
 }finally{clearTimeout(timer);}
}
export default function ShopOrderActions({order:o,enabled,noticeEnabled,shiftId,busy,setBusy,onResult}:Props){
 const [operation,setOperation]=useState<Operation|null>(null),[method,setMethod]=useState<Method|''>(''),[confirmed,setConfirmed]=useState(false),[restock,setRestock]=useState<Record<string,number>>({});
 const working=useRef(false);
 const financial=operation==='collect'||operation==='refund';
 const noticePending=['sending','uncertain','failed'].includes(o.noticeState||'');
 function choose(value:Operation){setOperation(value);setMethod('');setConfirmed(false);setRestock({});}
 function close(){if(!working.current){setOperation(null);setConfirmed(false);}}
 async function run(){
  if(!operation||!enabled||busy||working.current||!confirmed||(financial&&!shiftId)||(operation==='collect'&&!method)||(operation==='notice'&&(!noticeEnabled||noticePending)))return;
  working.current=true;setBusy(true);
  try{
   const body:Record<string,unknown>={orderId:o.id,confirmed:true};
   if(financial){body.shiftId=shiftId;body.amountCents=o.totalCents;}
   if(operation==='collect')body.method=method;
   if(operation==='refund')body.restock=o.lines.filter(l=>(restock[l.id]||0)>0).map(l=>({productId:l.id,quantity:restock[l.id]}));
   const result=await request(operation,body);
   setOperation(null);setConfirmed(false);
   onResult(operation==='notice'?'Aviso aceptado por el proveedor. Empieza el plazo de 48 horas.':financial?'Registro confirmado · Ticket #'+result.ticketNumber:'Estado actualizado: '+(result.status==='expired'?'caducado':result.status==='preparing'?'en preparación':result.status==='cancelled'?'cancelado':'actualizado'),false);
  }catch(e){setOperation(null);setConfirmed(false);onResult((e instanceof Error&&e.name!=='AbortError'?e.message:'Resultado no confirmado. Actualiza el pedido antes de repetir.')+(financial?' No realices otro pago o devolución sin verificar Caja.':''),true);}
  finally{working.current=false;setBusy(false);}
 }
 const controls:Operation[]=[];
 if(o.status==='pending')controls.push('prepare');
 if(o.status==='preparing')controls.push('notice');
 if(o.status==='ready')controls.push('collect');
 if(['pending','preparing','ready'].includes(o.status))controls.push('cancel');
 if(o.status==='collected'&&!o.returned)controls.push('refund');
 function can(op:Operation){return enabled&&!busy&&(!(op==='notice')||noticeEnabled&&!noticePending)&&(!(op==='cancel')||!['sending','uncertain'].includes(o.noticeState||''))&&(!['collect','refund'].includes(op)||!!shiftId);}
 return <>
 <div className="lst-realshop-actions">{controls.map(op=><button type="button" key={op} disabled={!can(op)} onClick={()=>choose(op)}>{names[op]}</button>)}</div>
 {enabled&&!shiftId&&controls.some(op=>op==='collect'||op==='refund')&&<p className="lst-shop-action-note">Abre Caja antes de registrar el pago o devolución.</p>}
 {enabled&&o.status==='preparing'&&noticePending&&<p className="lst-shop-action-note">Aviso pendiente de revisión. No lo reenvíes automáticamente.</p>}
 {operation&&<div className="lst-shop-action-confirm" role="group" aria-label={names[operation]}>
 <h4>{names[operation]} · {o.clientName}</h4>
 {operation==='prepare'&&<p>Confirma que vas a preparar los productos del pedido.</p>}
 {operation==='notice'&&<p>Confirma que el pedido está listo. Se enviará un correo de recogida; las 48 horas empiezan al aceptarlo el proveedor.</p>}
 {operation==='cancel'&&<p>Se cancelará el pedido y se liberarán sus existencias reservadas.</p>}
 {financial&&<><strong className="lst-shop-action-amount">{eur(o.totalCents)}</strong><p>{operation==='collect'?'Cobra primero con el medio elegido. Este botón solo registra un pago ya recibido; no utiliza el datáfono ni Bizum automáticamente.':'Devolución total. Realiza primero la devolución por el medio original. Este botón registra la devolución; no mueve dinero.'}</p></>}
 {operation==='collect'&&<div className="lst-shop-action-methods">{(Object.keys(methods) as Method[]).map(m=><button type="button" key={m} aria-pressed={method===m} disabled={busy} onClick={()=>{setMethod(m);setConfirmed(false);}}>{methods[m]}</button>)}</div>}
 {operation==='refund'&&<><p>Medio original: {methods[o.paymentMethod as Method]||o.paymentMethod||'Consultar ticket'}. Indica solo unidades aptas para volver a vender; por defecto no se repone nada.</p>{o.lines.map(l=><label key={l.id} className="lst-shop-action-line"><span>{l.name} (máx. {l.quantity})</span><select value={restock[l.id]||0} disabled={busy} onChange={e=>{setRestock(v=>({...v,[l.id]:Number(e.target.value)}));setConfirmed(false);}}>{Array.from({length:l.quantity+1},(_,n)=><option value={n} key={n}>{n}</option>)}</select></label>)}</>}
 <label className="lst-shop-action-check"><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/>{operation==='collect'?'Confirmo que he recibido el importe completo.':operation==='refund'?'Confirmo que ya he devuelto el importe completo.':'Confirmo esta operación.'}</label>
 <div className="lst-realshop-actions"><button type="button" disabled={!confirmed||busy||!can(operation)||(operation==='collect'&&!method)} onClick={run}>{busy?'Registrando…':'Confirmar '+names[operation].toLowerCase()}</button><button type="button" disabled={busy} onClick={close}>Volver</button></div>
 </div>}
 </>;
}
