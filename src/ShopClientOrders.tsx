import {useEffect,useId,useRef,useState} from 'react';
import {ShoppingBag,Package,Clock3,CheckCircle2,X,RefreshCw,ChevronDown,ArrowLeft} from 'lucide-react';
import {currentToken,storedRole} from './studioApi';
import './shop-client-orders.css';
type Status='pending'|'preparing'|'ready'|'collected'|'cancelled'|'expired'|'returned';
type Filter='active'|'history';
type Line={name:string;brand:string;quantity:number;unitCents:number};
type Order={id:string;reference:string;status:Status;totalCents:number;createdAt:string;readyAt:string|null;expiresAt:string|null;collectedAt:string|null;lines:Line[]};
type Result={mode:'preparing'|'maintenance'|'open';total:number;page:number;pageSize:number;orders:Order[]};
const names:Record<Status,string>={pending:'Reserva recibida',preparing:'En preparación',ready:'Listo para recoger',collected:'Recogido y pagado',cancelled:'Cancelado',expired:'Reserva caducada',returned:'Devuelto'};
const descriptions:Record<Status,string>={pending:'Hemos recibido tu reserva. Te avisaremos cuando puedas recogerla.',preparing:'Estamos preparando tus productos. Espera al aviso de recogida.',ready:'Tu pedido está listo. Puedes recogerlo y pagarlo en el Studio.',collected:'Gracias por confiar en L’Studio Ana.',cancelled:'Este pedido ya no está reservado.',expired:'El plazo de recogida ha terminado.',returned:'Se ha registrado la devolución de este pedido.'};
const euros=(c:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(c/100);
const date=(v:string|null)=>v&&Number.isFinite(Date.parse(v))?new Intl.DateTimeFormat('es-ES',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Madrid'}).format(new Date(v)):'—';
const url=String(import.meta.env.VITE_SUPABASE_URL||'').replace(/\/+$/,'');
const key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||'');
const active=(s:Status)=>['pending','preparing','ready'].includes(s);
async function readOrders(token:string,page:number,filter:Filter,signal:AbortSignal):Promise<Result>{
 if(!url||!key||token!==currentToken()||storedRole()!=='client')throw Error('Vuelve a entrar en tu portal.');
 const res=await fetch(url+'/functions/v1/studio-shop-client',{method:'POST',headers:{Authorization:'Bearer '+token,apikey:key,'Content-Type':'application/json'},body:JSON.stringify({operation:'list',page,filter}),signal,cache:'no-store'});
 const data=await res.json().catch(()=>null);
 if(token!==currentToken()||storedRole()!=='client')throw Error('La sesión ha cambiado.');
 if(!res.ok)throw Error(data?.error||'No se pudieron consultar tus pedidos.');
 if(!data||!['preparing','maintenance','open'].includes(data.mode)||!Number.isSafeInteger(data.total)||data.total<0||!Number.isSafeInteger(data.pageSize)||data.pageSize<1||data.page!==page||!Array.isArray(data.orders)||data.orders.some((o:Order)=>!o||typeof o.id!=='string'||typeof o.reference!=='string'||!Object.prototype.hasOwnProperty.call(names,o.status)||!Number.isSafeInteger(o.totalCents)||o.totalCents<1||!Array.isArray(o.lines)||o.lines.some(l=>!l||typeof l.name!=='string'||!Number.isSafeInteger(l.quantity)||l.quantity<1||!Number.isSafeInteger(l.unitCents)||l.unitCents<1)))throw Error('No se pudo leer el historial.');
 return data;
}
function OrderCard({order:o}:{order:Order}){
 const step=o.status==='pending'?1:o.status==='preparing'?2:o.status==='ready'?3:o.status==='collected'?4:0;
 return <article className="lst-myorder-card">
  <header><span className={'lst-myorder-status lst-myorder-'+o.status}>{o.status==='ready'||o.status==='collected'?<CheckCircle2 size={16}/>:o.status==='pending'||o.status==='preparing'?<Clock3 size={16}/>:<Package size={16}/>} {names[o.status]}</span><strong>{euros(o.totalCents)}</strong></header>
  <div className="lst-myorder-ref"><span>Pedido {o.reference}</span><small>{date(o.createdAt)}</small></div>
  {step>0&&<div className="lst-myorder-track" aria-label={'Paso '+step+' de 4'}>{['Reserva','Preparación','Recogida','Finalizado'].map((label,i)=><div key={label} className={i+1<=step?'done':''}><span>{i+1<=step?<CheckCircle2 size={15}/>:<span className="lst-myorder-dot"/>}</span><small>{label}</small></div>)}</div>}
  <p>{descriptions[o.status]}</p>
  {o.status==='ready'&&o.expiresAt&&<div className="lst-myorder-until"><Clock3 size={19}/><div><strong>Recoger antes de</strong><span>{date(o.expiresAt)}</span></div></div>}
  <details><summary>Productos ({o.lines.reduce((a,l)=>a+l.quantity,0)}) <ChevronDown size={17}/></summary>{o.lines.map((l,i)=><div className="lst-myorder-line" key={i}><div><strong>{l.quantity} × {l.name}</strong><small>{l.brand}</small></div><span>{euros(l.unitCents*l.quantity)}</span></div>)}</details>
  {active(o.status)&&<div className="lst-myorder-pay"><ShoppingBag size={16}/> Pago en el Studio al recoger</div>}
  {o.status==='collected'&&o.collectedAt&&<small>Recogido: {date(o.collectedAt)}</small>}
 </article>;
}
function OrdersContent({token,close,titleId}:{token:string;close:()=>void;titleId:string}){
 const [filter,setFilter]=useState<Filter>('active'),[page,setPage]=useState(0),[revision,setRevision]=useState(0),[data,setData]=useState<Result|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState('');
 useEffect(()=>{
  let stopped=false;const controller=new AbortController(),timer=window.setTimeout(()=>controller.abort(),15000);
  setLoading(true);setError('');setData(null);
  readOrders(token,page,filter,controller.signal).then(result=>{if(!stopped)setData(result);}).catch(e=>{if(!stopped)setError(e instanceof Error&&e.name!=='AbortError'?e.message:'No se pudo completar la consulta.');}).finally(()=>{if(!stopped)setLoading(false);clearTimeout(timer);});
  return()=>{stopped=true;controller.abort();clearTimeout(timer);};
 },[token,page,filter,revision]);
 useEffect(()=>{
  const check=()=>{if(token!==currentToken()||storedRole()!=='client'){setData(null);close();}};
  window.addEventListener('storage',check);window.addEventListener('focus',check);document.addEventListener('visibilitychange',check);
  return()=>{window.removeEventListener('storage',check);window.removeEventListener('focus',check);document.removeEventListener('visibilitychange',check);};
 },[token,close]);
 function choose(value:Filter){setFilter(value);setPage(0);}
 return <div className="lst-myorder-content">
  <header className="lst-myorder-header"><div><button type="button" className="lst-myorder-back" onClick={close}><ArrowLeft size={17}/> Tienda</button><h2 id={titleId}>Mis pedidos</h2><p>Click &amp; Collect · L’Studio Ana</p></div><button type="button" className="lst-myorder-icon" onClick={close} aria-label="Cerrar mis pedidos"><X size={21}/></button></header>
  <div className="lst-myorder-tabs"><button type="button" aria-pressed={filter==='active'} onClick={()=>choose('active')}>En curso</button><button type="button" aria-pressed={filter==='history'} onClick={()=>choose('history')}>Historial</button><button type="button" className="lst-myorder-icon" disabled={loading} onClick={()=>setRevision(v=>v+1)} aria-label="Actualizar pedidos"><RefreshCw size={18}/></button></div>
  {loading?<p role="status">Consultando tus pedidos…</p>:error?<div className="lst-myorder-message" role="alert">{error}<button type="button" onClick={()=>setRevision(v=>v+1)}>Reintentar</button></div>:data&&<>
  {data.mode!=='open'&&<div className="lst-myorder-message">Tienda {data.mode==='maintenance'?'en mantenimiento':'en preparación'}. No se pueden hacer nuevas reservas por ahora.</div>}
  {data.orders.length===0?<div className="lst-myorder-empty"><ShoppingBag size={42} strokeWidth={1.35}/><h3>{filter==='active'?'Todavía no tienes pedidos en curso':'Todavía no tienes pedidos anteriores'}</h3><p>{filter==='active'?'Tus reservas y su estado de recogida aparecerán aquí.':'Aquí podrás consultar tus pedidos finalizados.'}</p></div>:<div className="lst-myorder-list">{data.orders.map(o=><OrderCard key={o.id} order={o}/>)}</div>}
  {data.total>data.pageSize&&<div className="lst-myorder-page"><button type="button" disabled={page===0} onClick={()=>setPage(v=>v-1)}>Anterior</button><span>{page+1} / {Math.ceil(data.total/data.pageSize)}</span><button type="button" disabled={(page+1)*data.pageSize>=data.total} onClick={()=>setPage(v=>v+1)}>Siguiente</button></div>}
  </>}
 </div>;
}
export default function ShopClientOrders(){
 const ref=useRef<HTMLDialogElement>(null),titleId=useId(),[token,setToken]=useState<string|null>(null);
 if(storedRole()!=='client')return null;
 function open(){const t=currentToken();if(!t||storedRole()!=='client')return;setToken(t);ref.current?.showModal();}
 const close=()=>ref.current?.close();
 return <><button type="button" className="lst-myorder-open" onClick={open} aria-haspopup="dialog"><ShoppingBag size={19}/> Mis pedidos</button><dialog className="lst-myorder-dialog" ref={ref} aria-labelledby={titleId} onClose={()=>setToken(null)}>{token&&<OrdersContent token={token} close={close} titleId={titleId}/>}</dialog></>;
}
