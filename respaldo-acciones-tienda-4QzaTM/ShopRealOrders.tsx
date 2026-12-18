import ShopReadyNoticePreview from './ShopReadyNoticePreview'; // lst-shop-ready-preview-v1
import {useEffect,useRef,useState} from 'react';
import {ClipboardList,Package,Clock3,CheckCircle2,X,RefreshCw,LockKeyhole,ShoppingBag,Mail} from 'lucide-react';
import {currentToken,storedRole} from './studioApi';
import './shop-real-orders.css';

const states=['pending','preparing','ready','collected','cancelled','expired'] as const;
type State=typeof states[number];
type Filter='all'|State;
type Line={id:string;name:string;brand:string;unitCents:number;quantity:number};
type Order={id:string;status:State;clientName:string;totalCents:number;createdAt:string;readyAt:string|null;expiresAt:string|null;collectedAt:string|null;noticeState:string|null;noticeAt:string|null;returned:boolean;ticketNumber:number|null;paymentMethod:string|null;lines:Line[]};
type Result={mode:'preparing'|'maintenance'|'open';actionsEnabled:false;selectedCount:number;bestSellerCount:number;summary:Record<State,number>;total:number;page:number;pageSize:number;orders:Order[]};
const names:Record<State,string>={pending:'Nuevos',preparing:'Preparando',ready:'Listos para recoger',collected:'Recogidos',cancelled:'Cancelados',expired:'Caducados'};
const singular:Record<State,string>={pending:'Nueva reserva',preparing:'En preparación',ready:'Listo para recoger',collected:'Recogido',cancelled:'Cancelado',expired:'Caducado'};
const noticeNames:Record<string,string>={queued:'Aviso pendiente',sending:'Enviando aviso',accepted:'Aviso aceptado por proveedor',failed:'Error de envío',uncertain:'Envío pendiente de verificar',cancelled:'Aviso cancelado'};
const paymentNames:Record<string,string>={cash:'Efectivo',card:'Tarjeta (datáfono)',bizum:'Bizum'};
const eur=(c:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(c/100);
const date=(v:string|null)=>v&&Number.isFinite(Date.parse(v))?new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'}).format(new Date(v)):'—';
const url=String(import.meta.env.VITE_SUPABASE_URL||'').replace(/\/+$/,'');
const key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||'');
async function loadOrders(page:number,filter:Filter,signal:AbortSignal):Promise<Result>{
 const token=currentToken();
 if(!url||!key||!token||storedRole()!=='admin')throw Error('Accede a la intranet para consultar los pedidos.');
 const res=await fetch(url+'/functions/v1/studio-shop-admin',{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+token},body:JSON.stringify({operation:'list',page,filter}),signal,cache:'no-store'});
 const data=await res.json().catch(()=>null);
 if(token!==currentToken()||storedRole()!=='admin')throw Error('La sesión ha cambiado.');
 if(!res.ok)throw Error(data?.error||'No se pudieron consultar los pedidos.');
 if(!data||!['preparing','maintenance','open'].includes(data.mode)||data.actionsEnabled!==false||!Array.isArray(data.orders)||!Number.isSafeInteger(data.total)||data.total<0||!Number.isSafeInteger(data.pageSize)||data.pageSize<1||data.page!==page||!Number.isSafeInteger(data.selectedCount)||!Number.isSafeInteger(data.bestSellerCount)||states.some(s=>!Number.isSafeInteger(data.summary?.[s])||data.summary[s]<0)||data.orders.some((o:Order)=>!o||!states.includes(o.status)||!Array.isArray(o.lines)||!Number.isSafeInteger(o.totalCents)))throw Error('El servidor devolvió datos no válidos.');
 return data;
}
function OrdersContent({onClose}:{onClose:()=>void}){
 const [data,setData]=useState<Result|null>(null),[filter,setFilter]=useState<Filter>('all'),[page,setPage]=useState(0),[revision,setRevision]=useState(0),[loading,setLoading]=useState(true),[error,setError]=useState('');
 useEffect(()=>{
  let cancelled=false;
  const controller=new AbortController();
  const timer=window.setTimeout(()=>controller.abort(),15000);
  setLoading(true);setError('');setData(null);
  loadOrders(page,filter,controller.signal).then(result=>{if(!cancelled)setData(result);}).catch(e=>{if(!cancelled)setError(e instanceof Error&&e.name!=='AbortError'?e.message:'No se pudo completar la consulta.');}).finally(()=>{if(!cancelled)setLoading(false);window.clearTimeout(timer);});
  return()=>{cancelled=true;controller.abort();window.clearTimeout(timer);};
 },[page,filter,revision]);
 function select(f:Filter){setFilter(f);setPage(0);}
 return <div className="lst-realshop-content">
  <header className="lst-realshop-header"><div><h2 id="lst-realshop-title">Pedidos · Click &amp; Collect</h2><p>Gestión real · Independiente de los pedidos de prueba</p></div><button type="button" className="lst-realshop-icon" onClick={onClose} aria-label="Cerrar pedidos"><X size={20}/></button></header>
  <div className="lst-realshop-banner"><LockKeyhole size={21}/><div><strong>{data?.mode==='maintenance'?'Tienda en mantenimiento':data?.mode==='open'?'Gestión en consulta':'Tienda en preparación · Cerrada'}</strong><p>Los pedidos reales, avisos y cobros no están habilitados desde este panel. Puedes ensayar el proceso desde Pedidos de prueba.</p></div></div>
  <div className="lst-realshop-tools"><strong>Resumen de pedidos</strong><button type="button" className="lst-realshop-button" disabled={loading} onClick={()=>setRevision(v=>v+1)}><RefreshCw size={17}/> Actualizar</button></div>
  {loading?<p role="status">Consultando los pedidos reales…</p>:error?<div role="alert" className="lst-realshop-banner">{error}</div>:data&&<>
  <div className="lst-realshop-summary">{states.map(s=><button type="button" key={s} aria-pressed={filter===s} onClick={()=>select(s)}><strong>{data.summary[s]}</strong><span>{names[s]}</span></button>)}</div>
  <div className="lst-realshop-tools"><button className="lst-realshop-button" type="button" aria-pressed={filter==='all'} onClick={()=>select('all')}>Todos</button><span>{data.total} {data.total===1?'pedido':'pedidos'} · {data.selectedCount} productos seleccionados · {data.bestSellerCount} Best Sellers</span></div>
  {!data.orders.length?<div className="lst-realshop-empty"><Package size={36} strokeWidth={1.4}/><h3>No hay pedidos {filter==='all'?'reales':'en este estado'}</h3><p>{filter==='all'?'Aparecerán aquí cuando abras la tienda. Los pedidos de prueba se gestionan por separado.':'Selecciona otro estado para consultar el historial.'}</p></div>:
  <div className="lst-realshop-grid">{data.orders.map(o=><article key={o.id} className="lst-realshop-order">
    <div className="lst-realshop-order-top"><div><span className="lst-realshop-status">{o.returned?'Devuelto':singular[o.status]}</span><h3>{o.clientName}</h3><p>{date(o.createdAt)}</p><small>Ref. {o.id.slice(0,8).toUpperCase()}</small></div><strong className="lst-realshop-total">{eur(o.totalCents)}</strong></div>
    <details><summary>Ver productos ({o.lines.length})</summary>{o.lines.map(l=><div key={l.id} className="lst-realshop-line"><span>{l.quantity} × {l.name}<small>{l.brand}</small></span><strong>{eur(l.unitCents*l.quantity)}</strong></div>)}</details>
    {o.noticeState&&<p><Mail size={15}/> {noticeNames[o.noticeState]||o.noticeState}{o.noticeAt?' · '+date(o.noticeAt):''}</p>}
    {o.expiresAt&&<p><Clock3 size={15}/> Recogida hasta {date(o.expiresAt)}</p>}
    {o.ticketNumber&&<p><CheckCircle2 size={15}/> Ticket #{o.ticketNumber} · {paymentNames[o.paymentMethod||'']||o.paymentMethod||''}</p>}
    <div className="lst-realshop-actions">{o.status==='pending'&&<button disabled type="button">Preparar</button>}{o.status==='preparing'&&<button disabled type="button">Avisar al cliente</button>}{o.status==='ready'&&<button disabled type="button">Cobrar pedido</button>}{['pending','preparing','ready'].includes(o.status)&&<button disabled type="button">Cancelar</button>}{o.status==='collected'&&!o.returned&&<button disabled type="button">Registrar devolución</button>}</div>
  </article>)}</div>}
  {data.total>data.pageSize&&<div className="lst-realshop-tools"><button type="button" className="lst-realshop-button" disabled={page===0} onClick={()=>setPage(v=>v-1)}>Anterior</button><span>Página {page+1} de {Math.ceil(data.total/data.pageSize)}</span><button type="button" className="lst-realshop-button" disabled={(page+1)*data.pageSize>=data.total} onClick={()=>setPage(v=>v+1)}>Siguiente</button></div>}
  </>}
  <footer className="lst-realshop-footer"><ShoppingBag size={18}/> Consulta segura de la base de datos real. No registra ventas ni modifica existencias.</footer>
 </div>;
}
export default function ShopRealOrders(){
 const dialog=useRef<HTMLDialogElement>(null),[open,setOpen]=useState(false);
 return <section className="lst-realshop-entry"><div><h3><ClipboardList size={23}/> Pedidos reales</h3><p>Reservas, recogidas, avisos y devoluciones de la tienda.</p></div><div className="lst-realshop-entry-actions"><ShopReadyNoticePreview /><button type="button" className="lst-realshop-main" onClick={()=>{dialog.current?.showModal();setOpen(true);}}>Gestionar pedidos</button></div><dialog className="lst-realshop-dialog" ref={dialog} aria-labelledby="lst-realshop-title" onClose={()=>setOpen(false)}>{open&&<OrdersContent onClose={()=>dialog.current?.close()}/>}</dialog></section>;
}
