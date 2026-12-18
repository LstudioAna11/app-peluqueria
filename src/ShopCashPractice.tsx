import {useEffect,useRef,useState} from 'react';
import {ShoppingBag,Package,X} from 'lucide-react';
import {studioProducts,currentToken,storedRole} from './studioApi';
import {addTestOrder,readTestOrders,testStock,effectiveTestState,updateTestOrder,TEST_EVENT,testTotal,type TestOrder,type TestPayment,type TestLine} from './shopTestOrders';
import './shop-admin-preview.css';
import './shop-cash-practice.css';

type Product={id:string;name:string;brand:string;active:boolean;price_cents:number;stock:number;imageUrl:string|null};
type Page={items:Product[];total:number;pageSize:number};
const money=(value:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(value/100);
const date=(value:number)=>new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'}).format(value);
async function inventory(token:string,stopped:()=>boolean){
 const products=new Map<string,Product>();
 for(let page=0;page<100;page++){
  if(stopped()||currentToken()!==token||storedRole()!=='admin')throw Error('Sesión de administración necesaria.');
  const data=await studioProducts<Page>({operation:'list',search:'',brand:'',activeOnly:true,page});
  if(stopped()||currentToken()!==token||storedRole()!=='admin')throw Error('La sesión ha cambiado.');
  if(!Array.isArray(data.items)||!Number.isInteger(data.total)||data.total<0||!Number.isInteger(data.pageSize)||data.pageSize<1)throw Error('No se pudo leer el inventario.');
  for(const p of data.items)products.set(p.id,p);
  if((page+1)*data.pageSize>=data.total){
   if(products.size!==data.total)throw Error('El inventario ha cambiado. Cierra y vuelve a abrir la prueba.');
   return [...products.values()].filter(p=>p.active&&Number.isSafeInteger(p.price_cents)&&p.price_cents>0&&Number.isSafeInteger(p.stock)&&p.stock>=0);
  }
  if(!data.items.length)throw Error('No se pudo cargar el inventario completo.');
 }
 throw Error('Se superó el límite de productos de esta prueba.');
}
function PracticePanel({onClose,onSale}:{onClose:()=>void;onSale:(order:TestOrder,payment:TestPayment)=>void}){
 const [tab,setTab]=useState<'pickup'|'retail'>('pickup');
 const [products,setProducts]=useState<Product[]>([]);
 const [orders,setOrders]=useState<TestOrder[]>([]);
 const [cart,setCart]=useState<Record<string,number>>({});
 const [query,setQuery]=useState('');
 const [brand,setBrand]=useState('');
 const [payment,setPayment]=useState<TestPayment>('card');
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [stockError,setStockError]=useState('');
 const [now,setNow]=useState(Date.now());
 const [busy,setBusy]=useState(false);
 const guard=useRef(false);
 useEffect(()=>{
  let stopped=false;const token=currentToken();
  if(!token||storedRole()!=='admin'){setError('Accede a la intranet.');setLoading(false);return;}
  inventory(token,()=>stopped).then(rows=>{if(!stopped)setProducts(rows);}).catch(e=>{if(!stopped)setError(e instanceof Error?e.message:'No se pudo leer el inventario.');}).finally(()=>{if(!stopped)setLoading(false);});
  return()=>{stopped=true;};
 },[]);
 useEffect(()=>{
  const load=()=>{try{setOrders(readTestOrders());setStockError('');setNow(Date.now());}catch(e){setStockError(e instanceof Error?e.message:'No se pudieron leer las pruebas.');}};
  load();window.addEventListener(TEST_EVENT,load);window.addEventListener('storage',load);
  const timer=window.setInterval(()=>setNow(Date.now()),30000);
  return()=>{window.removeEventListener(TEST_EVENT,load);window.removeEventListener('storage',load);window.clearInterval(timer);};
 },[]);
 const remaining=(p:Product)=>testStock(p.id,p.stock,orders,now).remaining;
 const lines=products.filter(p=>(cart[p.id]||0)>0&&remaining(p)>0).map(p=>({p,qty:Math.min(cart[p.id],remaining(p))}));
 const total=lines.reduce((sum,{p,qty})=>sum+p.price_cents*qty,0);
 const ready=orders.filter(order=>effectiveTestState(order,now)==='ready');
 const brands=[...new Set(products.map(p=>p.brand))].sort((a,b)=>a.localeCompare(b,'es'));
 const norm=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const filtered=products.filter(p=>(!brand||p.brand===brand)&&(!query||norm(p.name+' '+p.brand).includes(norm(query))));
 function change(p:Product,delta:number){setCart(previous=>{const next={...previous};const qty=Math.max(0,Math.min(remaining(p),(next[p.id]||0)+delta));if(qty)next[p.id]=qty;else delete next[p.id];return next;});}
 function submit(orderId?:string){
  if(guard.current||stockError||(!orderId&&(!lines.length||loading||error)))return;
  if(currentToken()===null||storedRole()!=='admin'){setError('Sesión de administración necesaria.');return;}
  if(!window.confirm(orderId?'¿Simular el pago y la recogida de este pedido?':'¿Registrar esta venta de productos en Caja de prueba?'))return;
  guard.current=true;setBusy(true);setError('');
  try{
   let order:TestOrder;
   if(orderId)order=updateTestOrder(orderId,'collect',payment);
   else{
    const selected:TestLine[]=lines.map(({p,qty})=>({id:p.id,name:p.name,brand:p.brand,unitCents:p.price_cents,qty}));
    order=addTestOrder(selected,Object.fromEntries(products.map(p=>[p.id,p.stock])),'studio',payment);
   }
   onSale(order,payment);onClose();
  }catch(e){setError(e instanceof Error?e.message:'No se pudo completar la prueba.');}
  finally{guard.current=false;setBusy(false);}
 }
 return <div className="lst-shop-cash-practice-content">
  <header className="lst-shop-preview-header"><div><h2 id="lst-shop-cash-practice-title">Caja · Productos y recogidas</h2><p>Prueba conectada con L’Studio Shop · Sin dinero ni stock real</p></div><button type="button" className="lst-shop-preview-icon" disabled={busy} onClick={onClose} aria-label="Cerrar"><X size={20}/></button></header>
  <div className="lst-shop-preview-brands"><button type="button" aria-pressed={tab==='pickup'} onClick={()=>setTab('pickup')}>Pedidos listos ({ready.length})</button><button type="button" aria-pressed={tab==='retail'} onClick={()=>setTab('retail')}>Venta de productos</button></div>
  {stockError&&<p role="alert" className="lst-shop-preview-note">{stockError}</p>}
  {error&&<p role="alert" className="lst-shop-preview-note">{error}</p>}
  <fieldset className="lst-shop-cash-tenders"><legend>Forma de pago simulado</legend>{(['card','cash','bizum'] as const).map(method=><button key={method} type="button" aria-pressed={payment===method} onClick={()=>setPayment(method)}>{method==='card'?'Tarjeta':method==='cash'?'Efectivo':'Bizum'}</button>)}</fieldset>
  {tab==='pickup'?<div className="lst-shop-cash-orders">
    {!ready.length&&<p className="lst-shop-preview-note">No hay pedidos de prueba listos. Marca un pedido como «Listo para recoger» desde Productos → Pedidos de prueba.</p>}
    {ready.map(order=><article key={order.id} className="lst-shop-cash-order"><div><h3>{order.code}</h3><span>Hasta {date(order.expiresAt!)}</span></div>{order.lines.map(line=><div key={line.id} className="lst-shop-cash-order-line"><span>{line.qty} × {line.name}</span><strong>{money(line.qty*line.unitCents)}</strong></div>)}<div className="lst-shop-preview-total"><span>Total a cobrar</span><strong>{money(testTotal(order))}</strong></div><button className="lst-shop-preview-add" type="button" disabled={busy||!!stockError} onClick={()=>submit(order.id)}>Cobrar recogida de prueba</button></article>)}
  </div>:<>
    {loading?<p role="status">Cargando inventario…</p>:<>
      <div className="lst-shop-preview-toolbar"><label className="lst-shop-preview-search"><input value={query} onChange={e=>setQuery(e.target.value)} aria-label="Buscar producto" placeholder="Buscar producto o marca"/></label><select className="lst-shop-cash-select" value={brand} onChange={e=>setBrand(e.target.value)} aria-label="Filtrar marca"><option value="">Todas las marcas</option>{brands.map(name=><option key={name}>{name}</option>)}</select></div>
      <div className="lst-shop-cash-grid">
        <div className="lst-shop-preview-grid">{filtered.map(p=><article className="lst-shop-preview-product" key={p.id}><div className="lst-shop-preview-image">{p.imageUrl?<img alt="" src={p.imageUrl} decoding="async" loading="lazy"/>:<Package size={28}/>}</div><div className="lst-shop-preview-product-text"><span className="lst-shop-preview-brand">{p.brand}</span><h3>{p.name}</h3><strong className="lst-shop-preview-price">{money(p.price_cents)}</strong><p>{remaining(p)} disponibles en prueba</p></div><button className="lst-shop-preview-add" type="button" disabled={busy||!!stockError||(cart[p.id]||0)>=remaining(p)} onClick={()=>change(p,1)}>Añadir{cart[p.id]?' ('+cart[p.id]+')':''}</button></article>)}</div>
        <aside className="lst-shop-preview-cart"><h3>Ticket de productos</h3>{!lines.length&&<p>Añade un producto.</p>}{lines.map(({p,qty})=><div className="lst-shop-preview-line" key={p.id}><strong>{p.name}</strong><div><span className="lst-shop-preview-qty"><button type="button" onClick={()=>change(p,-1)} aria-label={'Quitar '+p.name}>−</button>{qty}<button type="button" disabled={qty>=remaining(p)} onClick={()=>change(p,1)} aria-label={'Añadir '+p.name}>+</button></span><strong>{money(qty*p.price_cents)}</strong></div></div>)}<div className="lst-shop-preview-total"><span>Total</span><strong>{money(total)}</strong></div><button className="lst-shop-preview-add" type="button" disabled={!lines.length||busy||!!error||!!stockError} onClick={()=>submit()}>Cobrar venta de prueba</button></aside>
      </div>
    </>}
  </>}
  <p className="lst-shop-preview-note">Estas operaciones usan solo el stock simulado del navegador. Se añadirá un ticket al turno de Caja de prueba; no hay cobro, factura ni movimiento de existencias reales.</p>
 </div>;
}
export default function ShopCashPractice({disabled,onSale}:{disabled:boolean;onSale:(order:TestOrder,payment:TestPayment)=>void}){
 const dialog=useRef<HTMLDialogElement>(null);const [open,setOpen]=useState(false);
 return <><button type="button" className="lst-shop-preview-add lst-shop-cash-launch" disabled={disabled} onClick={()=>{dialog.current?.showModal();setOpen(true);}}><ShoppingBag size={18}/> Productos y recogidas · prueba</button>{disabled&&<p className="cash-pos-note">Termina o vacía el ticket actual para abrir una venta independiente de productos o recoger un pedido.</p>}<dialog className="lst-shop-preview-dialog" ref={dialog} aria-labelledby="lst-shop-cash-practice-title" onClose={()=>setOpen(false)}>{open&&<PracticePanel onClose={()=>dialog.current?.close()} onSale={onSale}/>}</dialog></>;
}
