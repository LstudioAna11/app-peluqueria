import {useEffect,useRef,useState} from 'react';
import {ClipboardList,X,Clock3,Check,Package} from 'lucide-react';
import {readTestOrders,writeTestOrders,updateTestOrder,testTotal,effectiveTestState,TEST_EVENT,type TestOrder,type TestPayment,type TestState} from './shopTestOrders';
import './shop-test-orders.css';
const money=(cents:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(cents/100);
const date=(value:number)=>new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'}).format(value);
const labels:Record<TestState,string>={pending:'Nueva reserva',preparing:'En preparación',ready:'Lista para recoger',collected:'Recogida',cancelled:'Cancelada',expired:'Caducada'};
const payments:Record<TestPayment,string>={card:'Tarjeta (datáfono)',cash:'Efectivo',bizum:'Bizum'};
function OrdersPanel({onClose}:{onClose:()=>void}){
 const [orders,setOrders]=useState<TestOrder[]>([]);
 const [error,setError]=useState('');
 const [status,setStatus]=useState('');
 const [now,setNow]=useState(Date.now());
 const [filter,setFilter]=useState<'all'|'active'|'closed'>('active');
 const [pay,setPay]=useState<Record<string,TestPayment>>({});
 function load(){try{setOrders(readTestOrders());setError('');}catch(e){setError(e instanceof Error?e.message:'No se pudieron leer los pedidos de prueba.');}}
 useEffect(()=>{load();const tick=window.setInterval(()=>setNow(Date.now()),30000);window.addEventListener(TEST_EVENT,load);window.addEventListener('storage',load);return()=>{window.clearInterval(tick);window.removeEventListener(TEST_EVENT,load);window.removeEventListener('storage',load);}},[]);
 const active=(o:TestOrder)=>['pending','preparing','ready'].includes(effectiveTestState(o,now));
 const shown=orders.filter(o=>filter==='all'||(filter==='active'?active(o):!active(o)));
 function action(o:TestOrder,next:Parameters<typeof updateTestOrder>[1]){
  try{
   if(next==='cancel'&&!window.confirm('¿Cancelar este pedido de prueba?'))return;
   if(next==='collect'&&!window.confirm('¿Simular la recogida y el pago? No se registrará ningún cobro real.'))return;
   updateTestOrder(o.id,next,pay[o.id]||'card');setStatus('Pedido de prueba '+o.code+' actualizado. No se ha modificado el stock real.');setNow(Date.now());load();
  }catch(e){setError(e instanceof Error?e.message:'No se pudo actualizar la prueba.');}
 }
 function clear(){if(!window.confirm('¿Borrar todos los pedidos de prueba de este navegador? No se borrarán pedidos reales.'))return;try{writeTestOrders([]);setStatus('Pedidos de prueba eliminados.');load();}catch(e){setError(e instanceof Error?e.message:'No se pudieron borrar las pruebas.');}}
 return <div className="lst-shop-orders-content">
  <header className="lst-shop-orders-header"><div><h2 id="lst-shop-orders-title">Pedidos · Click & Collect</h2><p>Modo de prueba · Sin clientes, cobros ni stock real</p></div><button type="button" className="lst-shop-preview-icon" aria-label="Cerrar pedidos de prueba" onClick={onClose}><X size={21}/></button></header>
  <div className="lst-shop-orders-summary"><span><strong>{orders.filter(o=>effectiveTestState(o,now)==='pending').length}</strong> nuevos</span><span><strong>{orders.filter(o=>effectiveTestState(o,now)==='preparing').length}</strong> preparando</span><span><strong>{orders.filter(o=>effectiveTestState(o,now)==='ready').length}</strong> listos</span></div>
  <div className="lst-shop-orders-filters">{(['active','closed','all'] as const).map(f=><button type="button" key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f==='active'?'Activos':f==='closed'?'Finalizados':'Todos'}</button>)}<button type="button" className="lst-shop-preview-button" onClick={clear}>Borrar pruebas</button></div>
  {error&&<p role="alert" className="lst-shop-preview-note">{error}</p>}
  {status&&<p role="status" className="lst-shop-preview-note">{status}</p>}
  {!shown.length&&<p className="lst-shop-orders-empty">No hay pedidos en esta vista. Para crear uno, abre el catálogo de prueba, añade productos y pulsa Simular reserva.</p>}
  <div className="lst-shop-orders-grid">{shown.map(o=>{
    const state=effectiveTestState(o,now);
    return <article className="lst-shop-order-card" key={o.id}><div className="lst-shop-order-heading"><div><h3>{o.code}</h3>{o.origin==='studio'&&<p>Venta en Studio · prueba</p>}<p>{date(o.createdAt)}</p></div><span className={'lst-shop-order-status lst-shop-order-'+state}>{labels[state]}</span></div>
      <div className="lst-shop-order-lines">{o.lines.map(line=><div key={line.id}><span>{line.qty} × {line.name}</span><strong>{money(line.unitCents*line.qty)}</strong></div>)}</div>
      <div className="lst-shop-order-total"><span>Total simulado</span><strong>{money(testTotal(o))}</strong></div>
      {o.readyAt!==undefined&&<p className="lst-shop-order-deadline"><Clock3 size={16}/> {o.simulatedExpiry?'Caducidad simulada':o.expiresAt!==undefined?'Hasta '+date(o.expiresAt):'Sin plazo'}</p>}
      {state==='pending'&&<button type="button" className="lst-shop-preview-add" onClick={()=>action(o,'prepare')}><Package size={17}/> Empezar preparación</button>}
      {state==='preparing'&&<button type="button" className="lst-shop-preview-add" onClick={()=>action(o,'ready')}><Check size={17}/> Marcar listo para recoger</button>}
      {state==='ready'&&<><div className="lst-shop-order-notice">Aviso de recogida simulado: tu pedido está listo. Dispones de 48 horas para recogerlo y pagarlo en el Studio. No se ha enviado ninguna notificación.</div><label className="lst-shop-order-payment">Forma de pago de prueba<select value={pay[o.id]||'card'} onChange={e=>setPay(x=>({...x,[o.id]:e.target.value as TestPayment}))}>{Object.entries(payments).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><button type="button" className="lst-shop-preview-add" onClick={()=>action(o,'collect')}><Check size={17}/> Simular recogida y pago</button><button type="button" className="lst-shop-preview-button" onClick={()=>action(o,'expireDemo')}>Simular caducidad de 48 h</button></>}
      {['pending','preparing','ready'].includes(state)&&<button type="button" className="lst-shop-preview-button" onClick={()=>action(o,'cancel')}>Cancelar prueba</button>}
      {state==='collected'&&<p className="lst-shop-order-notice">Pago simulado: {o.payment?payments[o.payment]:'Registrado'}. Sin cobro real.</p>}
    </article>;
  })}</div>
  <p className="lst-shop-preview-note">Las pruebas se guardan en este navegador. Los pedidos activos y las ventas simuladas reducen solo el stock de prueba. Borrar las pruebas restaura el stock simulado. No se envían avisos, no hay pedidos reales ni se crean tickets.</p>
 </div>;
}
export default function ShopTestOrders(){
 const ref=useRef<HTMLDialogElement>(null);
 const [open,setOpen]=useState(false);
 return <section className="lst-shop-preview-entry"><div><h3>Pedidos Click & Collect</h3><p>Prueba el proceso de preparación, recogida y caducidad.</p></div><button type="button" className="lst-shop-preview-add" onClick={()=>{ref.current?.showModal();setOpen(true);}}><ClipboardList size={18}/> Pedidos de prueba</button><dialog className="lst-shop-preview-dialog" ref={ref} aria-labelledby="lst-shop-orders-title" onClose={()=>setOpen(false)}>{open&&<OrdersPanel onClose={()=>ref.current?.close()}/>}</dialog></section>;
}

// lst-shop-virtual-stock-v1
