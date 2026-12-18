import {addTestOrder,readTestOrders,testStock,TEST_EVENT,type TestOrder} from './shopTestOrders'; // lst-shop-test-orders-v1
import { useEffect, useRef, useState } from 'react';
import { ShoppingBag, Search, X, Package, Plus, Minus, RefreshCw, Eye, EyeOff } from 'lucide-react';
import { currentToken, storedRole, studioProducts } from './studioApi';
import './shop-admin-preview.css';
import {readShopSettings,saveShopSettings,type ShopSettings} from './shopSettingsApi';

type Product = { id: string; brand: string; name: string; microtext: string; active: boolean; price_cents: number; stock: number; imageUrl: string | null };
type Page = { items: Product[]; total: number; pageSize: number };
const eur = (cents: number) => new Intl.NumberFormat('es-ES', {style:'currency',currency:'EUR'}).format(cents/100);
const searchText = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const hasPrice = (p: Product) => p.active === true && Number.isSafeInteger(p.price_cents) && p.price_cents > 0;
const available = (p: Product) => hasPrice(p) && Number.isSafeInteger(p.stock) && p.stock > 0;
const visible = (p: Product, hidden: Set<string>) => hasPrice(p) && !hidden.has(p.id);
const label = (p: Product) => !p.active ? 'Inactivo' : !hasPrice(p) ? 'Sin precio' : available(p) ? 'Disponible' : 'Sin stock';

async function readCatalog(token: string, cancelled: () => boolean): Promise<Product[]> {
  const valid = () => !cancelled() && currentToken() === token && storedRole() === 'admin';
  if (!valid()) throw Error('Vuelve a entrar en la intranet.');
  const result = new Map<string, Product>();
  let total = 0;
  let pageSize = 24;
  for (let page=0; page<100; page++) {
    if (!valid()) throw Error('La sesión ha cambiado.');
    const data = await studioProducts<Page>({operation:'list',search:'',brand:'',activeOnly:false,page});
    if (!valid()) throw Error('La sesión ha cambiado.');
    if (!Array.isArray(data.items) || !Number.isInteger(data.total) || data.total<0 || !Number.isInteger(data.pageSize) || data.pageSize<1) throw Error('No se pudo leer el catálogo.');
    total=data.total; pageSize=data.pageSize;
    for (const p of data.items) {
      if (!p || typeof p.id!=='string' || typeof p.name!=='string' || typeof p.brand!=='string') throw Error('Hay una ficha de producto con datos no válidos.');
      result.set(p.id,p);
    }
    if ((page+1)*pageSize>=total) {
      if (result.size!==total) throw Error('El inventario ha cambiado durante la consulta. Pulsa Actualizar.');
      return [...result.values()];
    }
    if (!data.items.length) throw Error('No se pudo leer el catálogo completo.');
  }
  throw Error('El catálogo supera el límite de esta vista de prueba.');
}

function PreviewContent({onClose,onDirty}:{onClose:()=>void;onDirty:(value:boolean,busy:boolean)=>void}) {
  const cartRef=useRef<HTMLElement>(null);
  const [products,setProducts]=useState<Product[]>([]);
  const [testOrders,setTestOrders]=useState<TestOrder[]>([]);
  const [testNow,setTestNow]=useState(Date.now());
  const [testError,setTestError]=useState('');
  useEffect(()=>{
    const refreshTest=()=>{try{setTestOrders(readTestOrders());setTestError('');setTestNow(Date.now());}catch(e){setTestError(e instanceof Error?e.message:'No se pudo leer el stock de prueba.');}};
    refreshTest();window.addEventListener(TEST_EVENT,refreshTest);window.addEventListener('storage',refreshTest);
    const timer=window.setInterval(()=>setTestNow(Date.now()),30000);
    return()=>{window.removeEventListener(TEST_EVENT,refreshTest);window.removeEventListener('storage',refreshTest);window.clearInterval(timer);};
  },[]);
  const [brand,setBrand]=useState('');
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState<'all'|'ready'|'preview'>('all');
  const [hidden,setHidden]=useState<Set<string>>(new Set());
  const [cart,setCart]=useState<Record<string,number>>({});
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [revision,setRevision]=useState(0);
  const [message,setMessage]=useState('');
  const [settings,setSettings]=useState<ShopSettings|null>(null);
  const [saving,setSaving]=useState(false);
  const [selectionStatus,setSelectionStatus]=useState('');
  useEffect(()=>{
    let cancelled=false;
    const token=currentToken();
    setLoading(true);setError('');setProducts([]);setCart({});setMessage('');setSettings(null);setSelectionStatus('');
    if (!token || storedRole()!=='admin') {setLoading(false);setError('Accede a la intranet para consultar el catálogo.');return;}
    Promise.all([readCatalog(token,()=>cancelled),readShopSettings(token)]).then(([rows,config])=>{if(!cancelled){const allowed=new Set(config.visibleProductIds);setProducts(rows);setHidden(new Set(rows.filter(p=>!allowed.has(p.id)).map(p=>p.id)));setSettings(config);}})
      .catch(e=>{if(!cancelled)setError(e instanceof Error?e.message:'No se pudo cargar el inventario.');})
      .finally(()=>{if(!cancelled)setLoading(false);});
    return()=>{cancelled=true;};
  },[revision]);
  const brands=[...new Set(products.map(p=>p.brand))].sort((a,b)=>a.localeCompare(b,'es'));
  const virtual=(p:Product)=>testStock(p.id,p.stock,testOrders,testNow);
  const canReserve=(p:Product)=>!testError&&available(p)&&visible(p,hidden)&&virtual(p).remaining>0;
  const ready=products.filter(canReserve).length;
  const selectedIds=products.filter(p=>visible(p,hidden)).map(p=>p.id).sort();
  const shown=selectedIds.length;
  const dirty=!!settings&&JSON.stringify(selectedIds)!==JSON.stringify([...settings.visibleProductIds].sort());
  useEffect(()=>{onDirty(dirty,saving);return()=>onDirty(false,false);},[dirty,saving,onDirty]);
  function close(){if(saving)return;if(!dirty||window.confirm('Hay cambios de selección sin guardar. ¿Cerrar igualmente?'))onClose();}
  function refresh(){if(saving)return;if(!dirty||window.confirm('¿Descartar cambios y volver a cargar la selección guardada?'))setRevision(v=>v+1);}
  async function save(){
    const token=currentToken();
    if(!token||!settings||!dirty||saving)return;
    setSaving(true);setSelectionStatus('');
    try{
      const updated=await saveShopSettings(token,settings.revision,selectedIds);
      if(JSON.stringify([...updated.visibleProductIds].sort())!==JSON.stringify(selectedIds))throw Error('No se pudo verificar la selección. Actualiza el catálogo.');
      setSettings(updated);setSelectionStatus('Selección guardada en el servidor. La tienda sigue cerrada.');
    }catch(e){setSelectionStatus(e instanceof Error?e.message:'No se pudo guardar la selección.');}
    finally{setSaving(false);}
  }
  function selectAvailable(){
    if(saving||!settings)return;
    setHidden(previous=>{const next=new Set(previous);for(const p of products)if(available(p))next.delete(p.id);return next;});setSelectionStatus('');
  }
  function hideAll(){
    if(saving||!settings||!window.confirm('¿Ocultar todos los productos de la futura tienda? Se aplicará al guardar.'))return;
    setHidden(new Set(products.map(p=>p.id)));setCart({});setMessage('');setSelectionStatus('');
  }
  const q=searchText(query.trim());
  const filtered=products.filter(p=>(!brand||p.brand===brand)&&(!q||searchText(p.name+' '+p.brand).includes(q))&&(filter==='all'||(filter==='ready'?canReserve(p):visible(p,hidden))));
  const lines=products.filter(p=>canReserve(p)&&(cart[p.id]||0)>0).map(p=>({p,qty:Math.min(virtual(p).remaining,cart[p.id])}));
  const total=lines.reduce((sum,line)=>sum+line.p.price_cents*line.qty,0);
  const units=lines.reduce((sum,line)=>sum+line.qty,0);
  function change(p:Product,delta:number) {
    if(!canReserve(p))return;
    setCart(current=>{
      const next={...current},qty=Math.max(0,Math.min(virtual(p).remaining,(next[p.id]||0)+delta));
      if(qty)next[p.id]=qty;else delete next[p.id];return next;
    });setMessage('');
  }
  function toggle(p:Product) {
    if(!hasPrice(p)||saving||!settings)return;
    setHidden(previous=>{const next=new Set(previous);if(next.has(p.id))next.delete(p.id);else next.add(p.id);return next;});
    setCart(previous=>{const next={...previous};delete next[p.id];return next;});setMessage('');setSelectionStatus('');
  }
  function submitTest(origin:'online'|'studio'){
    try{
      if(!units||testError)return;
      const order=addTestOrder(lines.map(({p,qty})=>({id:p.id,name:p.name,brand:p.brand,unitCents:p.price_cents,qty})),Object.fromEntries(products.map(p=>[p.id,p.stock])),origin);
      setCart({});setMessage((origin==='online'?'Reserva ':'Venta en Studio ')+order.code+' creada. Solo se ha reducido el stock disponible de prueba.');
    }catch(e){setMessage(e instanceof Error?e.message:'No se pudo crear la prueba.');}
  }
  return <div className="lst-shop-preview-layout">
    <header className="lst-shop-preview-header">
      <div><h2 id="lst-shop-preview-title">L’Studio Shop · Catálogo</h2><p>Vista previa privada · Sin reservas ni cobros reales</p></div>
      <button type="button" className="lst-shop-preview-icon" onClick={close} disabled={saving} aria-label="Cerrar catálogo"><X size={21}/></button>
    </header>
    <div className="lst-shop-preview-toolbar">
      <label className="lst-shop-preview-search"><Search size={18}/><input aria-label="Buscar producto" placeholder="Buscar producto o marca" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <button type="button" className="lst-shop-preview-button" disabled={loading||saving} onClick={refresh}><RefreshCw size={16}/> Actualizar</button>
      <button type="button" className="lst-shop-preview-button" disabled={loading||!!error} onClick={()=>cartRef.current?.scrollIntoView({block:'start',behavior:'smooth'})}><ShoppingBag size={16}/> Carrito ({units})</button>
    </div>
    {loading?<p role="status" className="lst-shop-preview-note">Cargando precios y existencias del inventario…</p>:error?<p role="alert" className="lst-shop-preview-note">{error}</p>:<>
      <div className="lst-shop-preview-counts"><span><strong>{products.length}</strong> productos</span><span><strong>{shown}</strong> seleccionados</span><span><strong>{ready}</strong> reservables</span></div>
      <div className="lst-shop-save-bar">
        <div><strong>Selección de la tienda · {settings?.mode==='maintenance'?'En mantenimiento':'En preparación'}</strong><p>{dirty?'Cambios sin guardar':'Selección sincronizada con el servidor'}</p></div>
        <button type="button" className="lst-shop-preview-button" disabled={saving||!settings} onClick={selectAvailable}>Seleccionar disponibles</button>
        <button type="button" className="lst-shop-preview-button" disabled={saving||!settings||!shown} onClick={hideAll}>Ocultar todos</button>
        <button type="button" className="lst-shop-preview-add" disabled={saving||!dirty||!settings} onClick={()=>void save()}>{saving?'Guardando…':'Guardar selección'}</button>
        {selectionStatus&&<p role="status" className="lst-shop-save-status">{selectionStatus}</p>}
      </div>
      <nav className="lst-shop-preview-brands" aria-label="Marcas"><button type="button" aria-pressed={!brand} onClick={()=>setBrand('')}>Todas</button>{brands.map(name=><button type="button" key={name} aria-pressed={name===brand} onClick={()=>setBrand(name)}>{name}</button>)}</nav>
      <div className="lst-shop-preview-filters"><label>Mostrar <select value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}><option value="all">Todo el inventario</option><option value="ready">Disponibles para reservar</option><option value="preview">Seleccionados para tienda</option></select></label><span>{filtered.length} resultados</span></div>
      <div className="lst-shop-preview-body">
        <main className="lst-shop-preview-grid">
          {filtered.length===0&&<p>No hay productos que coincidan con el filtro.</p>}
          {filtered.map(p=><article key={p.id} className="lst-shop-preview-product">
            <div className="lst-shop-preview-image">{p.imageUrl?<img alt="" src={p.imageUrl} decoding="async" loading="lazy"/>:<Package size={32}/>}</div>
            <div className="lst-shop-preview-product-text"><span className="lst-shop-preview-brand">{p.brand}</span><h3>{p.name}</h3>
            <p className="lst-shop-preview-description">{p.microtext||''}</p>
            <div className="lst-shop-preview-price">{hasPrice(p)?eur(p.price_cents):'—'}</div>
            <span className={available(p)?'lst-shop-preview-available':'lst-shop-preview-unavailable'}>{label(p)}{Number.isInteger(p.stock)&&p.stock>=0?' · '+p.stock+' ud. reales':''}</span><div className="lst-shop-virtual-stock"><strong>{virtual(p).remaining} disponibles en prueba</strong>{virtual(p).reserved} reservadas · {virtual(p).sold} vendidas en prueba</div></div>
            {hasPrice(p)&&<button type="button" className="lst-shop-preview-visibility" aria-pressed={visible(p,hidden)} disabled={saving||!settings} onClick={()=>toggle(p)}>{visible(p,hidden)?<><Eye size={16}/> Visible al abrir</>:<><EyeOff size={16}/> Oculto al abrir</>}</button>}
            <button type="button" className="lst-shop-preview-add" disabled={!canReserve(p)||(cart[p.id]||0)>=virtual(p).remaining} onClick={()=>change(p,1)}><Plus size={16}/> Añadir a la prueba{cart[p.id]? ' ('+cart[p.id]+')':''}</button>
          </article>)}
        </main>
        <aside ref={cartRef} className="lst-shop-preview-cart">
          <h3><ShoppingBag size={21}/> Carrito de prueba</h3><p>Los pedidos activos y las ventas simuladas reducen las unidades de prueba, no el inventario real. {testError&&<strong role="alert">{testError}</strong>}</p>
          {!lines.length?<p>Añade productos para probar una reserva.</p>:lines.map(({p,qty})=><div key={p.id} className="lst-shop-preview-line"><strong>{p.name}</strong><div><span className="lst-shop-preview-qty"><button type="button" aria-label={'Quitar una unidad de '+p.name} onClick={()=>change(p,-1)}><Minus size={15}/></button><span>{qty}</span><button type="button" aria-label={'Añadir una unidad de '+p.name} disabled={qty>=virtual(p).remaining} onClick={()=>change(p,1)}><Plus size={15}/></button></span><strong>{eur(p.price_cents*qty)}</strong></div></div>)}
          <div className="lst-shop-preview-total"><span>Total · {units} ud.</span><strong>{eur(total)}</strong></div>
          <p>Click & Collect · Pago en el Studio</p>
          <button type="button" className="lst-shop-preview-add" disabled={!units||!!testError} onClick={()=>submitTest('online')}>Simular reserva</button>
          <button type="button" className="lst-shop-preview-button" disabled={!units||!!testError} onClick={()=>submitTest('studio')}>Simular venta de salón (tarjeta)</button>
          <button type="button" className="lst-shop-preview-button" disabled={!units} onClick={()=>{setCart({});setMessage('');}}>Vaciar carrito</button>
          {message&&<p role="status" className="lst-shop-preview-note">{message}</p>}
        </aside>
      </div>
    </>}
    <footer className="lst-shop-preview-note">Los datos se leen del inventario real. Guarda la selección para conservarla en el servidor. El carrito sigue siendo una prueba temporal. La tienda pública sigue cerrada.</footer>
  </div>;
}
export default function ShopAdminPreview(){
  const dialog=useRef<HTMLDialogElement>(null);
  const [open,setOpen]=useState(false);
  const dirtyRef=useRef(false);
  const busyRef=useRef(false);
  const dirtyChanged=useRef((value:boolean,busy:boolean)=>{dirtyRef.current=value;busyRef.current=busy;}).current;
  return <section className="lst-shop-preview-entry">
    <div><h3>Preparar catálogo de la tienda</h3><p>Revisa productos, marcas, precios y prueba el carrito antes de abrir.</p></div>
    <button type="button" className="lst-shop-preview-add" onClick={()=>{dialog.current?.showModal();setOpen(true);}}><ShoppingBag size={18}/> Abrir catálogo de prueba</button>
    <dialog ref={dialog} className="lst-shop-preview-dialog" aria-labelledby="lst-shop-preview-title" onCancel={event=>{if(busyRef.current||(dirtyRef.current&&!window.confirm('Hay cambios pendientes. ¿Cerrar sin guardar?')))event.preventDefault();}} onClose={()=>{dirtyRef.current=false;busyRef.current=false;setOpen(false);}}>{open&&<PreviewContent onDirty={dirtyChanged} onClose={()=>dialog.current?.close()}/>}</dialog>
  </section>;
}

// lst-shop-settings-persistent-v1

// lst-shop-virtual-stock-v1
