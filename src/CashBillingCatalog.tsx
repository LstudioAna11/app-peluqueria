import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { CashQuickService } from './cashQuickServices';
import { studioProducts } from './studioApi';

export type BillingCatalogItem = { kind:'service'|'product'; id:string; label:string; priceCents:number|null; categoryId:string; categoryLabel:string; stock?:number; imageUrl?:string|null };
type Product = { id:string; name:string; brand?:string; price_cents:number; stock:number; imageUrl?:string|null };
type ProductPage = { items:Product[]; total:number; pageSize:number };
const money=(n:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n/100);
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const existingBrands=['Balmain Hair','Authentic Beauty Concept','BlondMe Care','Revivre Essence','STMNT'];
function checkedPrice(n:number|null):number|null{return typeof n==='number'&&Number.isSafeInteger(n)&&n>0&&n<=9999999?n:null;}
export function flattenServiceCatalog(services:CashQuickService[]):BillingCatalogItem[]{
  return services.flatMap(s=>{
    const categoryId=s.categoryId||'other',categoryLabel=s.categoryLabel||'Otros servicios';
    return s.variants.length?s.variants.map(v=>({kind:'service' as const,id:JSON.stringify([s.id,v.id]),label:s.label+' · '+v.label,priceCents:checkedPrice(v.priceCents),categoryId,categoryLabel})):[{kind:'service' as const,id:JSON.stringify([s.id]),label:s.label,priceCents:checkedPrice(s.priceCents),categoryId,categoryLabel}];
  });
}
export default function CashBillingCatalog({services,disabled,onAdd}:{services:CashQuickService[];disabled:boolean;onAdd:(item:BillingCatalogItem)=>void}){
  const [mode,setMode]=useState<'service'|'product'>('service');
  const [category,setCategory]=useState('');
  const [brands,setBrands]=useState(existingBrands);
  const [query,setQuery]=useState('');
  const [page,setPage]=useState(0);
  const [retry,setRetry]=useState(0);
  const [remote,setRemote]=useState<ProductPage>();
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(false);
  const flattened=useMemo(()=>flattenServiceCatalog(services),[services]);
  const categories=useMemo(()=>[...new Map(flattened.map(x=>[x.categoryId,x.categoryLabel])).entries()], [flattened]);
  const filtered=useMemo(()=>{const q=normalize(query);return flattened.filter(s=>(!category||s.categoryId===category)&&(!q||normalize(s.label).includes(q)));},[flattened,query,category]);
  useEffect(()=>{
    if(mode!=='product')return;
    let active=true;setLoading(true);setRemote(undefined);setError('');
    const timeout=window.setTimeout(()=>{
      studioProducts<ProductPage>({operation:'list',search:query.trim(),brand:category,page,activeOnly:true}).then(result=>{
        if(!active)return;
        if(!Array.isArray(result?.items)||!Number.isInteger(result.total)||!Number.isInteger(result.pageSize)||result.pageSize<1){setError('Respuesta de catálogo no válida.');return;}
        setRemote(result);
        setBrands(prev=>[...new Set([...prev,...result.items.map(p=>p.brand).filter((b):b is string=>typeof b==='string'&&!!b.trim())])]);
      }).catch(()=>{if(active)setError('No se pudieron consultar tus productos.');}).finally(()=>{if(active)setLoading(false);});
    },220);
    return()=>{active=false;window.clearTimeout(timeout);};
  },[mode,query,category,page,retry]);
  function changeMode(m:typeof mode){if(m===mode)return;setMode(m);setCategory('');setQuery('');setPage(0);setRemote(undefined);setError('');}
  function chooseCategory(id:string){setCategory(id);setPage(0);setRemote(undefined);setError('');}
  const products:BillingCatalogItem[]=(remote?.items||[]).filter(p=>typeof p?.id==='string'&&typeof p.name==='string').map(p=>({kind:'product',id:p.id,label:p.name,priceCents:checkedPrice(p.price_cents),categoryId:p.brand||'',categoryLabel:p.brand||'',stock:Number.isFinite(p.stock)?p.stock:undefined,imageUrl:typeof p.imageUrl==='string'&&p.imageUrl.startsWith('https://')?p.imageUrl:undefined}));
  const items=mode==='service'?filtered.slice(page*18,(page+1)*18):products;
  const pages=mode==='service'?Math.ceil(filtered.length/18):remote?Math.ceil(remote.total/remote.pageSize):0;
  const tabs=mode==='service'?categories:brands.map(b=>[b,b]);
  return <section className="lst-bill-picker" aria-label="Catálogo de facturación de prueba">
    <div className="lst-bill-tabs"><button type="button" aria-pressed={mode==='service'} onClick={()=>changeMode('service')}>Servicios</button><button type="button" aria-pressed={mode==='product'} onClick={()=>changeMode('product')}>Productos</button></div>
    <div className="lst-bill-tabs lst-bill-categories"><button type="button" aria-pressed={!category} onClick={()=>chooseCategory('')}>Todos</button>{tabs.map(([id,label])=><button type="button" key={id} aria-pressed={category===id} onClick={()=>chooseCategory(id)}>{label}</button>)}</div>
    <label className="lst-bill-search"><Search size={16} aria-hidden="true"/><input aria-label={mode==='service'?'Buscar servicio':'Buscar producto'} type="search" maxLength={120} value={query} placeholder={mode==='service'?'Buscar servicio…':'Buscar producto, SKU…'} onChange={e=>{setQuery(e.target.value);setPage(0);setRemote(undefined);setError('');}}/></label>
    {mode==='product'&&error&&<div role="alert">{error} <button type="button" onClick={()=>setRetry(x=>x+1)}>Reintentar</button></div>}
    {mode==='product'&&loading&&!error&&<p role="status">Consultando productos…</p>}
    {mode==='service'&&!services.length&&<p role="status">El catálogo no está disponible. Vuelve a abrir Caja cuando se haya sincronizado.</p>}
    {((mode==='service'&&services.length>0)||(mode==='product'&&remote&&!loading&&!error))&&!items.length&&<p>No hay resultados.</p>}
    <div className="lst-bill-grid">{items.map(item=><button type="button" className="lst-bill-item" key={item.kind+item.id} disabled={disabled} onClick={()=>onAdd(item)}>{item.kind==='product'&&item.imageUrl&&<img src={item.imageUrl} alt="" loading="lazy" decoding="async" onError={e=>{e.currentTarget.hidden=true;}}/>}<span className="lst-practice-service-name">{item.kind==='service' && item.label.includes(' · ') ? item.label.split(' · ').slice(0,-1).join(' · ') : item.label}</span>{item.kind==='service' && item.label.includes(' · ') && <span className="lst-practice-variant-name">{item.label.split(' · ').slice(-1)[0]}</span>}<strong>{item.priceCents===null?'A confirmar':money(item.priceCents)}</strong></button>)}</div>
    {pages>1&&<div className="cash-actions"><button type="button" disabled={page===0||mode==='product'&&loading} onClick={()=>{setPage(p=>p-1);setRemote(undefined);}}>Anterior</button><span>{page+1} / {pages}</span><button type="button" disabled={page+1>=pages||mode==='product'&&loading} onClick={()=>{setPage(p=>p+1);setRemote(undefined);}}>Siguiente</button></div>}
  </section>;
}
