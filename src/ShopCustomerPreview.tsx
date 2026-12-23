import ShopProductDetails from './ShopProductDetails';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ShoppingBag,Search,Package,Plus,Minus,MapPin,CheckCircle2,ZoomIn} from 'lucide-react';
import './shop-customer-preview.css';

export type ShopCustomerProduct={id:string;brand:string;name:string;microtext:string;price_cents:number;imageUrl:string|null};
type Props={products:ShopCustomerProduct[];bestIds:string[];cart:Record<string,number>;maxQty:(p:ShopCustomerProduct)=>number;onChange:(p:ShopCustomerProduct,delta:number)=>void;onClear:()=>void;onReserve:()=>void;onBack:()=>void;message:string;error?:string;dirty:boolean};
const eur=(c:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(c/100);
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function ProductCard({p,best,qty,max,onAdd}:{p:ShopCustomerProduct;best:boolean;qty:number;max:number;onAdd:()=>void}){
  const [failed,setFailed]=useState(false);
  const [detail,setDetail]=useState<'photo'|'details'|null>(null);
  return <article className="lst-cshop-card">
    <div className="lst-cshop-photo">{p.imageUrl&&!failed?<button type="button" className="lst-product-photo-trigger" aria-label={'Ampliar fotografía de '+p.name} onClick={()=>setDetail('details')}><img src={p.imageUrl} alt={p.name} onError={()=>setFailed(true)} loading="lazy" decoding="async"/><span className="lst-product-loupe" aria-hidden="true"><ZoomIn size={19}/></span></button>:<Package size={32} strokeWidth={1.4} aria-hidden="true"/>}{best&&<span className="lst-cshop-best">BEST SELLER</span>}</div>
    <div className="lst-cshop-info"><span>{p.brand}</span><h3><button type="button" className="lst-product-name" onClick={()=>setDetail('details')}>{p.name}</button></h3>{p.microtext&&<p>{p.microtext}</p>}<strong>{eur(p.price_cents)}</strong></div>
    <button className="lst-cshop-gold" type="button" disabled={max===0||qty>=max} onClick={onAdd}>{max===0?'Agotado':qty>=max?'Máximo disponible':<><Plus size={16}/> Añadir{qty>0?' · '+qty:''}</>}</button>
  {detail&&<ShopProductDetails productId={p.id} name={p.name} brand={p.brand} description={p.microtext} imageUrl={failed?null:p.imageUrl} price={eur(p.price_cents)} max={max} quantity={qty} disabled={max===0||qty>=max} initialMode={detail} onAdd={onAdd} onClose={()=>setDetail(null)}/>}</article>;
}
export default function ShopCustomerPreview({products,bestIds,cart,maxQty,onChange,onClear,onReserve,onBack,message,error,dirty}:Props){
  const start=useRef<HTMLDivElement>(null),bag=useRef<HTMLElement>(null);
  const [brand,setBrand]=useState(''),[query,setQuery]=useState(''),[bestOnly,setBestOnly]=useState(false),[review,setReview]=useState(false);
  useEffect(()=>{start.current?.closest('dialog')?.scrollTo({top:0});},[]);
  const marks=new Set(bestIds);
  const brands=[...new Set(products.map(p=>p.brand))].sort((a,b)=>a.localeCompare(b,'es'));
  const search=normalize(query.trim());
  const filtered=products.filter(p=>(!brand||p.brand===brand)&&(!bestOnly||marks.has(p.id))&&(!search||normalize(p.name+' '+p.brand+' '+p.microtext).includes(search)));
  const featured=bestIds.map(id=>products.find(p=>p.id===id)).filter((p):p is ShopCustomerProduct=>!!p);
  const lines=products.map(p=>({p,qty:Math.min(Math.max(0,cart[p.id]||0),maxQty(p))})).filter(l=>l.qty>0);
  const units=lines.reduce((n,l)=>n+l.qty,0);
  const total=lines.reduce((n,l)=>n+l.qty*l.p.price_cents,0);
  const card=(p:ShopCustomerProduct)=> <ProductCard key={p.id} p={p} best={marks.has(p.id)} max={maxQty(p)} qty={Math.min(cart[p.id]||0,maxQty(p))} onAdd={()=>{setReview(false);onChange(p,1);}}/>;
  const scrollBag=()=>bag.current?.scrollIntoView({behavior:'smooth',block:'start'});
  return <div ref={start} className="lst-cshop">
    <div className="lst-cshop-previewbar"><button type="button" className="lst-cshop-outline" onClick={onBack}><ArrowLeft size={17}/> Volver a gestionar catálogo</button><span>Vista privada · Simulación{dirty?' · Incluye cambios sin guardar':''}</span></div>
    <header className="lst-cshop-hero"><h2 id="lst-shop-preview-title">L’Studio Shop</h2><p>THE HAIR BEAUTY BOUTIQUE</p><div className="lst-cshop-rule"/><div><MapPin size={16}/> Click &amp; Collect · Recoge y paga en el Studio</div></header>
    {!products.length?<div className="lst-cshop-empty"><Package size={30}/><h3>Aún no hay productos seleccionados</h3><p>Vuelve al catálogo y marca los productos visibles y los Best Sellers para probar la tienda.</p><button className="lst-cshop-gold" type="button" onClick={onBack}>Seleccionar productos</button></div>:<>
      <div className="lst-cshop-toolbar"><label><Search size={18}/><input aria-label="Buscar en la tienda" placeholder="Buscar tu producto..." value={query} onChange={e=>setQuery(e.target.value)}/></label><button className="lst-cshop-gold" type="button" onClick={scrollBag}><ShoppingBag size={18}/> Mi cesta ({units})</button></div>
      <nav className="lst-cshop-brands" aria-label="Filtrar por marca"><button type="button" aria-pressed={!brand&&!bestOnly} onClick={()=>{setBrand('');setBestOnly(false);}}>Todos</button>{featured.length>0&&<button type="button" aria-pressed={bestOnly} onClick={()=>{setBestOnly(true);setBrand('');}}>Best Sellers</button>}{brands.map(b=><button type="button" key={b} aria-pressed={brand===b&&!bestOnly} onClick={()=>{setBrand(b);setBestOnly(false);}}>{b}</button>)}</nav>
      <div className="lst-cshop-body"><main className="lst-cshop-catalog">
        {!query.trim()&&!brand&&!bestOnly&&featured.length>0&&<section aria-label="Best Sellers"><div className="lst-cshop-heading"><h3>Best Sellers</h3><p>Los favoritos del Studio</p></div><div className="lst-cshop-featured">{featured.map(card)}</div></section>}
        <section aria-label="Catálogo"><div className="lst-cshop-heading"><h3>{bestOnly?'Best Sellers':brand||'Todos los productos'}</h3><p>{filtered.length} {filtered.length===1?'producto':'productos'}</p></div>
          {filtered.length?<div className="lst-cshop-grid">{filtered.map(card)}</div>:<p className="lst-cshop-empty">No encontramos productos con esos filtros.</p>}
        </section></main>
        <aside className="lst-cshop-bag" ref={bag}><h3><ShoppingBag size={20}/> Mi cesta</h3>{!lines.length?<p>Tu cesta está vacía.</p>:lines.map(({p,qty})=><div className="lst-cshop-line" key={p.id}><div><strong>{p.name}</strong><small>{eur(p.price_cents)} / ud.</small></div><div className="lst-cshop-qty"><button type="button" aria-label={'Quitar una unidad de '+p.name} onClick={()=>{setReview(false);onChange(p,-1);}}><Minus size={16}/></button><span>{qty}</span><button type="button" aria-label={'Añadir una unidad de '+p.name} disabled={qty>=maxQty(p)} onClick={()=>{setReview(false);onChange(p,1);}}><Plus size={16}/></button></div><strong>{eur(p.price_cents*qty)}</strong></div>)}
          <div className="lst-cshop-total"><span>Total</span><strong>{eur(total)}</strong></div>
          <div className="lst-cshop-pickup"><MapPin size={19}/><div><strong>Recogida en L’Studio Ana</strong><p>Te avisaremos cuando esté preparado. Tendrás 48 horas desde el aviso para recogerlo. Pagarás en el Studio.</p></div></div>
          {review&&units>0?<><p>Vas a simular la solicitud de reserva. No habrá cobros, avisos ni pedidos reales.</p><button className="lst-cshop-gold" type="button" disabled={!!error} onClick={()=>{onReserve();setReview(false);}}>Confirmar reserva de prueba</button><button type="button" className="lst-cshop-outline" onClick={()=>setReview(false)}>Seguir comprando</button></>:<button className="lst-cshop-gold" type="button" disabled={!units||!!error} onClick={()=>setReview(true)}>Reservar · prueba</button>}
          {units>0&&<button type="button" className="lst-cshop-outline" onClick={()=>{setReview(false);onClear();}}>Vaciar cesta</button>}
          {error&&<p role="alert">{error}</p>}{message&&<div role="status" className="lst-cshop-result"><CheckCircle2 size={18}/>{message}</div>}
        </aside>
      </div>
    </>}
  </div>;
}

// lst-shop-copy-fields-v1
