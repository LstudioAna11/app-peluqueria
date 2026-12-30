import {useEffect,useRef,useState} from 'react';
import {ShoppingBag,Search,RefreshCw,X,LockKeyhole} from 'lucide-react';
import {loadAllPickups,type PickupList,type PickupOrder,type PickupCommand,type PickupMethod} from './shopPickupApi';
import './cash-shop-pickup.css';

const money=(value:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(value/100);
const date=(v:string)=>new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'}).format(new Date(v));
const norm=(v:string)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const methods={card:'Tarjeta (datáfono)',cash:'Efectivo',bizum:'Bizum'} as const;
type Props={disabled:boolean;hasDraft:boolean;shiftId:string|null;onCollect:(command:PickupCommand)=>void;onPractice:()=>void};
function Content({shiftId,onCollect,onClose,disabled,hasDraft}:Props&{onClose:()=>void}){
 const [data,setData]=useState<PickupList|null>(null),[busy,setBusy]=useState(true),[error,setError]=useState(''),[query,setQuery]=useState(''),[revision,setRevision]=useState(0),[picked,setPicked]=useState<PickupOrder|null>(null),[method,setMethod]=useState<PickupMethod|''>(''),[confirmed,setConfirmed]=useState(false),[now,setNow]=useState(Date.now());
 const guard=useRef(false);
 useEffect(()=>{
  let alive=true;const controller=new AbortController(),timer=window.setTimeout(()=>controller.abort(),25000);
  setBusy(true);setError('');setData(null);setPicked(null);setMethod('');setConfirmed(false);
  loadAllPickups(controller.signal).then(result=>{if(alive)setData(result);}).catch(e=>{if(alive)setError(e instanceof Error&&e.name!=='AbortError'?e.message:'No se pudo completar la consulta.');}).finally(()=>{if(alive)setBusy(false);window.clearTimeout(timer);});
  return()=>{alive=false;controller.abort();window.clearTimeout(timer);};
 },[revision]);
 useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),1000);return()=>window.clearInterval(timer);},[]);
 const ready=(data?.orders||[]).filter(o=>Date.parse(o.expiresAt)>now);
 const canCollect=!!data&&data.mode==='open'&&data.actionsEnabled&&!!shiftId&&data.cashShiftId===shiftId&&!disabled&&!hasDraft&&!busy;
 const matching=ready.filter(o=>!query.trim()||norm(o.clientName+' '+o.id).includes(norm(query)));
 function choose(o:PickupOrder){setPicked(o);setMethod('');setConfirmed(false);}
 function collect(){
  if(guard.current||!canCollect||!picked||!confirmed||!method||!shiftId||Date.parse(picked.expiresAt)<=Date.now())return;
  guard.current=true;
  onClose();
  onCollect({orderId:picked.id,shiftId,method,amountCents:picked.totalCents});
 }
 return <div className="lst-cash-pickup-content">
  <header><div><h2 id="lst-cash-pickup-title">Recogidas · Click &amp; Collect</h2><p>Pedidos reales listos para entregar</p></div><button type="button" className="lst-cash-pickup-close" onClick={onClose} aria-label="Cerrar recogidas"><X size={21}/></button></header>
  {busy&&<p role="status">Comprobando pedidos y turno de Caja…</p>}
  {error&&<p className="lst-cash-pickup-error" role="alert">{error}</p>}
  {data&&!canCollect&&<div className="lst-cash-pickup-banner"><LockKeyhole size={21}/><p>{data.mode!=='open'?'Tienda cerrada · Los cobros reales de recogidas están bloqueados.':!data.actionsEnabled?'Registro de recogidas pendiente de activación.':!shiftId?'Abre un turno de Caja para registrar una recogida.':hasDraft?'Termina o vacía el ticket actual.':'Caja no está disponible o el turno ha cambiado. Actualiza antes de cobrar.'}</p></div>}
  <div className="lst-cash-pickup-tools"><label><Search size={17}/><input aria-label="Buscar por clienta o referencia" placeholder="Nombre o referencia del pedido" value={query} onChange={e=>setQuery(e.target.value)}/></label><button type="button" disabled={busy} onClick={()=>setRevision(n=>n+1)}><RefreshCw size={17}/> Actualizar</button></div>
  {data&&<p role="status">{matching.length} {matching.length===1?'pedido listo':'pedidos listos'}</p>}
  {data&&!matching.length&&<p>{data.mode==='open'?'No hay recogidas listas que coincidan.':'Las reservas reales aparecerán aquí cuando abras la tienda.'}</p>}
  <div className="lst-cash-pickup-orders">{matching.map(o=><article key={o.id} className={picked?.id===o.id?'is-selected':''}><div><strong>{o.clientName}</strong><span>Ref. {o.id.slice(0,8).toUpperCase()} · Hasta {date(o.expiresAt)}</span></div><b>{money(o.totalCents)}</b><button type="button" onClick={()=>choose(o)} aria-pressed={picked?.id===o.id}>Ver pedido</button></article>)}</div>
  {picked&&<section className="lst-cash-pickup-ticket"><h3>{picked.clientName} · {picked.id.slice(0,8).toUpperCase()}</h3>{picked.lines.map(l=><div className="lst-cash-pickup-line" key={l.id}><span>{l.quantity} × {l.name}<small>{l.brand}</small></span><strong>{money(l.quantity*l.unitCents)}</strong></div>)}<div className="lst-cash-pickup-total"><span>Total a cobrar</span><strong>{money(picked.totalCents)}</strong></div>
  {Date.parse(picked.expiresAt)<=now?<p role="alert">La reserva ha caducado. Actualiza antes de realizar ningún pago.</p>:<fieldset disabled={!canCollect}><legend>Forma de pago ya recibido</legend><div className="lst-cash-pickup-methods">{(Object.keys(methods) as PickupMethod[]).map(m=><button type="button" key={m} aria-pressed={m===method} onClick={()=>{setMethod(m);setConfirmed(false);}}>{methods[m]}</button>)}</div><label className="lst-cash-pickup-check"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> Confirmo que ya he recibido el importe completo.</label><button type="button" className="lst-cash-pickup-primary" disabled={!canCollect||!confirmed||!method} onClick={collect}>Registrar recogida · {money(picked.totalCents)}</button></fieldset>}
  </section>}
  <p className="lst-cash-pickup-note">No añadas estos productos al ticket normal. El registro del pedido genera su propio movimiento de Caja y reduce las existencias una sola vez. No realiza un cargo en el datáfono ni en Bizum.</p>
 </div>;
}
export default function CashShopPickup(props:Props){
 const dialog=useRef<HTMLDialogElement>(null),[open,setOpen]=useState(false);
 const close=()=>dialog.current?.close();
 return <section className="lst-cash-pickup-card"><div><h3><ShoppingBag size={21}/> Pedidos online</h3><p>Localiza una reserva Click & Collect y registra su recogida.</p></div><div className="lst-cash-pickup-entry-actions"><button type="button" disabled={props.disabled||props.hasDraft} onClick={props.onPractice}>Ensayar recogida</button><button type="button" className="lst-cash-pickup-primary" disabled={props.disabled||props.hasDraft} onClick={()=>{dialog.current?.showModal();setOpen(true);}}>Recoger pedido online</button></div>{props.hasDraft&&<p className="lst-cash-pickup-note">Termina o vacía el ticket en curso antes de recoger un pedido.</p>}<dialog className="lst-cash-pickup-dialog" ref={dialog} aria-labelledby="lst-cash-pickup-title" onClose={()=>setOpen(false)}>{open&&<Content {...props} onClose={close}/>}</dialog></section>;
}
