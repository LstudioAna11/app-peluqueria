import ShopProductDetails from './ShopProductDetails';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {ShoppingBag,Search,Package,Plus,Minus,ArrowLeft,RefreshCw,MapPin,CheckCircle2,ArrowRight,ZoomIn} from 'lucide-react';
import {currentToken,storedRole,storedClientId} from './studioApi';
import './shop-portal-catalog.css';
type Product={id:string;name:string;brand:string;microtext:string;priceCents:number;imageUrl:string|null;maxQty:number};
type Catalog={mode:'preparing'|'maintenance'|'open';preview:boolean;reservationsEnabled:boolean;products:Product[];bestIds:string[]};
type Line={productId:string;quantity:number;unitCents:number};
type Pending={requestId:string;lines:Line[]};
const id=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const eur=(c:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(c/100);
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const url=String(import.meta.env.VITE_SUPABASE_URL||'').replace(/\/+$/,'');
const brandShowcase=[
 {id:'balmain',name:'Balmain Hair Couture',eyebrow:'Marca estrella',filter:'Balmain Hair',image:'shop-campaign/balmain.jpg'},
 {id:'authentic',name:'Authentic Beauty Concept',eyebrow:'Belleza auténtica',filter:'Authentic Beauty Concept',image:'shop-campaign/authentic.jpg'},
 {id:'blondme',name:'Blondme',eyebrow:'Especialistas en rubios',filter:'BlondMe Care',image:'shop-campaign/blondme.jpg'},
 {id:'stmnt',name:'STMNT',eyebrow:'Grooming & Styling',filter:'STMNT',image:'shop-campaign/stmnt.jpg'},
 {id:'revivre',name:'Revivre Exence',eyebrow:'Reconstrucción profesional',filter:'Revivre Essence',image:'assets/images/revivre.png'},
] as const;
function showcaseImage(path:string){return (import.meta.env.BASE_URL||'/')+path;}
const key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||'');
async function call(token:string,role:string,body:Record<string,unknown>,outer?:AbortSignal){
 if(!url||!key||token!==currentToken()||storedRole()!==role)throw Error('Vuelve a entrar en tu portal.');
 const controller=new AbortController(),timer=window.setTimeout(()=>controller.abort(),25000);
 const abort=()=>controller.abort();outer?.addEventListener('abort',abort,{once:true});if(outer?.aborted)controller.abort();
 try{
  const res=await fetch(url+'/functions/v1/studio-shop-catalog',{method:'POST',headers:{Authorization:'Bearer '+token,apikey:key,'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal,cache:'no-store'});
  const data=await res.json().catch(()=>null);
  if(token!==currentToken()||storedRole()!==role)throw Error('La sesión ha cambiado.');
  if(!res.ok){const e=new Error(data?.error||'No se pudo confirmar la operación.');Object.assign(e,{rejected:data?.rejected===true});throw e;}
  return data;
 }finally{clearTimeout(timer);outer?.removeEventListener('abort',abort);}
}
function parseCatalog(d:any,preview:boolean):Catalog{
 if(!d||!['preparing','maintenance','open'].includes(d.mode)||d.preview!==preview||typeof d.reservationsEnabled!=='boolean'||!Array.isArray(d.products)||!Array.isArray(d.bestIds)||d.products.some((p:Product)=>!p||!id.test(p.id)||typeof p.name!=='string'||typeof p.brand!=='string'||typeof p.microtext!=='string'||!Number.isSafeInteger(p.priceCents)||p.priceCents<1||!Number.isSafeInteger(p.maxQty)||p.maxQty<0||p.maxQty>99||(p.imageUrl!==null&&(typeof p.imageUrl!=='string'||!p.imageUrl.startsWith(url+'/storage/v1/object/public/product-images/')))))throw Error('No pudimos leer el catálogo.');
 return d;
}
function storageKey(){const c=storedClientId();return c&&id.test(c)?'lst-shop-request-v1:'+c:null;}
function readPending():Pending|null{
 try{const k=storageKey(),raw=k&&localStorage.getItem(k);if(!raw)return null;const p=JSON.parse(raw);return id.test(p?.requestId)&&Array.isArray(p?.lines)&&p.lines.length>0&&p.lines.length<=30&&p.lines.every((l:Line)=>id.test(l.productId)&&Number.isSafeInteger(l.quantity)&&l.quantity>0&&l.quantity<=99&&Number.isSafeInteger(l.unitCents)&&l.unitCents>0)?p:null;}catch{return null;}
}
function savePending(p:Pending){const k=storageKey();if(!k)throw Error('No se pudo guardar la referencia. Vuelve a entrar.');const old=localStorage.getItem(k);if(old&&JSON.parse(old).requestId!==p.requestId)throw Error('Ya tienes una reserva pendiente de comprobar.');localStorage.setItem(k,JSON.stringify(p));if(localStorage.getItem(k)!==JSON.stringify(p))throw Error('No se pudo guardar la referencia. No se ha enviado nada.');}
function clearPending(requestId:string){const k=storageKey();if(k&&readPending()?.requestId===requestId)localStorage.removeItem(k);}
function ProductCard({p,best,qty,onAdd,disabled}:{p:Product;best:boolean;qty:number;onAdd:()=>void;disabled:boolean}){
 const [failed,setFailed]=useState(false);
  const [detail,setDetail]=useState<'photo'|'details'|null>(null);
 return <article className="lst-portalshop-card"><div className="lst-portalshop-photo">{p.imageUrl&&!failed?<button type="button" className="lst-product-photo-trigger" aria-label={'Ampliar fotografía de '+p.name} onClick={()=>setDetail('details')}><img src={p.imageUrl} alt={p.name} loading="lazy" decoding="async" onError={()=>setFailed(true)}/><span className="lst-product-loupe" aria-hidden="true"><ZoomIn size={19}/></span></button>:<Package size={32} strokeWidth={1.4}/>} {best&&<span>BEST SELLER</span>}</div><div className="lst-portalshop-cardinfo"><small>{p.brand}</small><h3><button type="button" className="lst-product-name" onClick={()=>setDetail('details')}>{p.name}</button></h3>{p.microtext&&<p>{p.microtext}</p>}<strong>{eur(p.priceCents)}</strong></div><button type="button" className="lst-portalshop-gold" disabled={disabled||qty>=p.maxQty} onClick={onAdd}>{p.maxQty===0?'Agotado':qty>=p.maxQty?'Máximo disponible':<><Plus size={16}/> Añadir{qty>0?' · '+qty:''}</>}</button>{detail&&<ShopProductDetails productId={p.id} name={p.name} brand={p.brand} description={p.microtext} imageUrl={failed?null:p.imageUrl} price={eur(p.priceCents)} max={p.maxQty} quantity={qty} disabled={disabled||qty>=p.maxQty} initialMode={detail} onAdd={onAdd} onClose={()=>setDetail(null)}/>}</article>;
}
function PrivateBrandShowcase({selected,onSelect}:{selected:string;onSelect:(brand:string)=>void}){
 const choose=(brand:string)=>onSelect(brand);
 return <section className="lst-portalshop-showcase" aria-label="Marcas de L’Studio Shop">
  <button type="button" className={'lst-portalshop-hero-brand'+(selected==='Balmain Hair'?' is-selected':'')} onClick={()=>choose('Balmain Hair')}>
   <img src={showcaseImage('shop-campaign/balmain.jpg')} alt="" loading="eager" decoding="async" />
   <span className="lst-portalshop-showcase-shade" />
   <span className="lst-portalshop-hero-copy"><small>Marca estrella</small><strong>Balmain Hair Couture</strong><span>Alta costura para el cuidado del cabello</span><em>Ver productos <ArrowRight size={16} aria-hidden="true" /></em></span>
  </button>
  <div className="lst-portalshop-brand-grid">
   {brandShowcase.slice(1).map(item=><button type="button" key={item.id} className={'lst-portalshop-brand-tile'+(selected===item.filter?' is-selected':'')} onClick={()=>choose(item.filter)}>
    <img src={showcaseImage(item.image)} alt="" loading="lazy" decoding="async" />
    <span className="lst-portalshop-showcase-shade" />
    <span className="lst-portalshop-tile-copy"><small>{item.eyebrow}</small><strong>{item.name}</strong><em>Ver productos <ArrowRight size={14} aria-hidden="true" /></em></span>
   </button>)}
  </div>
 </section>;
}
function CatalogView({data,token,close,refresh}:{data:Catalog;token:string;close:()=>void;refresh:()=>void}){
 const [brand,setBrand]=useState(''),[query,setQuery]=useState(''),[bestOnly,setBestOnly]=useState(false),[cart,setCart]=useState<Record<string,number>>({}),[review,setReview]=useState(false),[pending,setPending]=useState<Pending|null>(()=>data.preview?null:readPending()),[message,setMessage]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const working=useRef(false),bag=useRef<HTMLElement>(null);
 const products=data.products,marks=new Set(data.bestIds),brands=[...new Set(products.map(p=>p.brand))].sort((a,b)=>a.localeCompare(b,'es'));
 const filtered=products.filter(p=>(!brand||p.brand===brand)&&(!bestOnly||marks.has(p.id))&&(!query.trim()||normalize(p.name+' '+p.brand+' '+p.microtext).includes(normalize(query.trim()))));
 const featured=data.bestIds.map(i=>products.find(p=>p.id===i)).filter((p):p is Product=>!!p);
 const lines=products.map(p=>({p,qty:Math.min(cart[p.id]||0,p.maxQty)})).filter(l=>l.qty>0);
 const total=lines.reduce((n,l)=>n+l.qty*l.p.priceCents,0),units=lines.reduce((n,l)=>n+l.qty,0);
 const blocked=busy||!!pending;
 const canReserve=data.preview||data.reservationsEnabled;
 function chooseBrand(nextBrand:string){setBrand(nextBrand);setBestOnly(false);setQuery('');window.requestAnimationFrame(()=>document.querySelector('.lst-portalshop-body')?.scrollIntoView({behavior:'smooth',block:'start'}));}
 function change(p:Product,delta:number){if(blocked)return;setReview(false);setMessage('');setError('');setCart(old=>{const qty=Math.max(0,Math.min(p.maxQty,(old[p.id]||0)+delta));if(delta>0&&((qty>0&&!old[p.id]&&Object.values(old).filter(n=>n>0).length>=30)||Object.values(old).reduce((a,b)=>a+b,0)>=100)){return old;}return {...old,[p.id]:qty};});}
 function finish(ref:string){setMessage('Reserva recibida. Referencia: '+ref+'. Consulta Mis pedidos.');setPending(null);setCart({});setReview(false);}
 async function submit(existing?:Pending){
  if(working.current||!data.reservationsEnabled||data.preview)return;
  working.current=true;setBusy(true);setError('');setMessage('');
  let p=existing;
  try{
   if(!p){const old=readPending();if(old){setPending(old);throw Error('Ya tienes una reserva pendiente de comprobar.');}if(!units||units>100||lines.length>30)throw Error('Revisa tu cesta.');p={requestId:crypto.randomUUID(),lines:lines.map(({p,qty})=>({productId:p.id,quantity:qty,unitCents:p.priceCents}))};}
   savePending(p);setPending(p);
   const answer=await call(token,'client',{operation:'reserve',requestId:p.requestId,lines:p.lines,confirmed:true});
   if(answer?.ok!==true||typeof answer.reference!=='string')throw Error('Resultado no confirmado. Comprueba el estado.');
   clearPending(p.requestId);finish(answer.reference);
  }catch(e){if(p&&!existing&&!(e instanceof Error&&e.name==='AbortError')&&(e as any)?.rejected===true){clearPending(p.requestId);setPending(null);setReview(false);}setError(e instanceof Error&&e.name!=='AbortError'?e.message:'Resultado no confirmado. Comprueba el estado antes de repetir.');}
  finally{working.current=false;setBusy(false);}
 }
 async function check(){if(!pending||working.current)return;working.current=true;setBusy(true);setError('');setMessage('');try{const result=await call(token,'client',{operation:'reservationStatus',requestId:pending.requestId});if(result?.found===true&&typeof result.reference==='string'){clearPending(pending.requestId);finish(result.reference);}else setMessage('Todavía no aparece la reserva. Si vuelves a solicitarla, se utilizará la misma referencia.');}catch(e){setError(e instanceof Error?e.message:'No se pudo comprobar.');}finally{working.current=false;setBusy(false);}}
 function confirm(){if(data.preview){setMessage('Prueba completada. No se ha creado una reserva ni se ha modificado el stock.');setCart({});setReview(false);}else void submit();}
 const card=(p:Product)=><ProductCard key={p.id} p={p} best={marks.has(p.id)} qty={cart[p.id]||0} disabled={blocked||!canReserve} onAdd={()=>change(p,1)}/>;
 return <div className="lst-portalshop">
 <div className="lst-portalshop-top">{data.preview&&<button type="button" className="lst-portalshop-outline" disabled={busy} onClick={close}><ArrowLeft size={17}/> Volver a portada</button>}<span>{data.preview?'Vista privada · Productos guardados · Sin reservas reales':'Click & Collect · Recoge y paga en el Studio'}</span><button type="button" className="lst-portalshop-outline" onClick={refresh} disabled={blocked||units>0} title="Actualizar catálogo"><RefreshCw size={17}/></button></div>
 {data.preview&&<PrivateBrandShowcase selected={brand} onSelect={chooseBrand}/>} 
	 {pending&&<div className="lst-portalshop-alert"><strong>Reserva pendiente de comprobar</strong><p>No se ha confirmado el resultado. Consulta su estado antes de crear otro pedido.</p><button type="button" className="lst-portalshop-gold" disabled={busy} onClick={check}>Comprobar reserva</button>{data.reservationsEnabled&&<button type="button" className="lst-portalshop-outline" disabled={busy} onClick={()=>submit(pending)}>Reintentar la misma solicitud</button>}</div>}
 {!data.preview&&!data.reservationsEnabled&&!pending&&<p className="lst-portalshop-alert">Las reservas todavía no están activadas.</p>}
 {products.length===0?<div className="lst-portalshop-empty"><Package size={34}/><h3>{data.preview?'No hay productos guardados para la tienda':'Todavía no hay productos disponibles'}</h3><p>{data.preview?'Desde Tienda online, selecciona productos y Best Sellers, guarda los cambios y vuelve a actualizar.':'Vuelve más tarde.'}</p></div>:<>
 <div className="lst-portalshop-tools"><label><Search size={18}/><input aria-label="Buscar producto" placeholder="Buscar tu producto…" value={query} onChange={e=>setQuery(e.target.value)}/></label><button type="button" className="lst-portalshop-gold" onClick={()=>bag.current?.scrollIntoView({behavior:'smooth'})}><ShoppingBag size={18}/> Mi cesta ({units})</button></div>
 <nav className="lst-portalshop-filters" aria-label="Filtrar por marca"><button type="button" aria-pressed={!brand&&!bestOnly} onClick={()=>{setBrand('');setBestOnly(false);}}>Todos</button>{featured.length>0&&<button type="button" aria-pressed={bestOnly} onClick={()=>{setBrand('');setBestOnly(true);}}>Best Sellers</button>}{brands.map(b=><button type="button" key={b} aria-pressed={brand===b&&!bestOnly} onClick={()=>{setBrand(b);setBestOnly(false);}}>{b}</button>)}</nav>
 <div className="lst-portalshop-body"><main>{!brand&&!bestOnly&&!query.trim()&&featured.length>0&&<section><h3>Best Sellers</h3><div className="lst-portalshop-grid">{featured.map(card)}</div></section>}<section><h3>{bestOnly?'Best Sellers':brand||'Todos los productos'}</h3>{filtered.length?<div className="lst-portalshop-grid">{filtered.map(card)}</div>:<p>No encontramos productos.</p>}</section></main>
 <aside ref={bag} className="lst-portalshop-bag"><h3><ShoppingBag size={20}/> Mi cesta</h3>{lines.length?lines.map(({p,qty})=><div className="lst-portalshop-line" key={p.id}><div><strong>{p.name}</strong><small>{eur(p.priceCents)} / ud.</small></div><div className="lst-portalshop-qty"><button type="button" aria-label={'Quitar una unidad de '+p.name} disabled={blocked} onClick={()=>change(p,-1)}><Minus size={16}/></button><span>{qty}</span><button type="button" aria-label={'Añadir una unidad de '+p.name} disabled={blocked||qty>=p.maxQty} onClick={()=>change(p,1)}><Plus size={16}/></button></div><strong>{eur(p.priceCents*qty)}</strong></div>):<p>Tu cesta está vacía.</p>}
 <div className="lst-portalshop-total"><span>Total</span><strong>{eur(total)}</strong></div><div className="lst-portalshop-pickup"><MapPin size={20}/><p>Recoge y paga en L’Studio Ana. Tendrás 48 horas desde el aviso de recogida.</p></div>
 {review?<><p>{data.preview?'Simulación sin reserva real.':'Confirma tu reserva. No se realizará ningún cobro online.'}</p><button type="button" className="lst-portalshop-gold" disabled={blocked||!units||!canReserve} onClick={confirm}>{data.preview?'Confirmar prueba':'Confirmar reserva'}</button><button type="button" className="lst-portalshop-outline" disabled={blocked} onClick={()=>setReview(false)}>Seguir comprando</button></>:<button type="button" className="lst-portalshop-gold" disabled={blocked||!units||!canReserve} onClick={()=>setReview(true)}>{data.preview?'Reservar · prueba':'Reservar'}</button>}
 {units>0&&<button type="button" className="lst-portalshop-outline" disabled={blocked} onClick={()=>{setCart({});setReview(false);}}>Vaciar cesta</button>}
 </aside></div></>}
 {error&&<p role="alert" className="lst-portalshop-alert">{error}</p>}{message&&<div role="status" className="lst-portalshop-result"><CheckCircle2 size={18}/>{message}</div>}
 </div>;
}
export default function ShopPortalCatalog({admin,privatePortal,children}:{admin:boolean;privatePortal:boolean;children:ReactNode}){
 const anchor=useRef<HTMLDivElement>(null),[opened,setOpened]=useState(false),[preview,setPreview]=useState(false),[revision,setRevision]=useState(0),[data,setData]=useState<Catalog|null>(null),[loading,setLoading]=useState(false),[error,setError]=useState(''),[token,setToken]=useState('');
 const role=admin?'admin':'client';
 useEffect(()=>{const dialog=anchor.current?.closest('dialog');if(!dialog)return;const sync=()=>{setOpened(dialog.open);if(!dialog.open){setPreview(false);setData(null);setError('');}};const observer=new MutationObserver(sync);observer.observe(dialog,{attributes:true,attributeFilter:['open']});sync();return()=>observer.disconnect();},[]);
 useEffect(()=>{
  if(!opened||(!admin&&!privatePortal)||(admin&&!preview))return;
  const t=currentToken();if(!t||storedRole()!==role)return;
  let stopped=false;const controller=new AbortController();setToken(t);setLoading(true);setError('');setData(null);
  call(t,role,{operation:admin?'preview':'catalog'},controller.signal).then(result=>{if(!stopped)setData(parseCatalog(result,admin));}).catch(e=>{if(!stopped)setError(e instanceof Error?e.message:'No se pudo abrir la tienda.');}).finally(()=>{if(!stopped)setLoading(false);});
  return()=>{stopped=true;controller.abort();};
 },[opened,admin,privatePortal,preview,revision,role]);
 const valid=token===currentToken()&&storedRole()===role;
 return <div ref={anchor}>
 {admin&&!preview&&<button type="button" className="lst-portalshop-gold lst-portalshop-preview" onClick={()=>setPreview(true)}>Ver catálogo conectado</button>}
 {loading&&<p role="status" className="lst-portalshop-alert">Consultando catálogo…</p>}
 {error&&<div role="alert" className="lst-portalshop-alert">{error}<button type="button" className="lst-portalshop-outline" onClick={()=>setRevision(v=>v+1)}>Reintentar</button></div>}
 {opened&&valid&&data&&(admin&&preview||!admin&&(data.mode==='open'||readPending()))?<CatalogView key={revision} data={data} token={token} close={()=>{setPreview(false);setData(null);}} refresh={()=>setRevision(v=>v+1)}/>:children}
 </div>;
}

// lst-shop-copy-fields-v1
