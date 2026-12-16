import { useState } from 'react';
import type { CatalogCategory, SubService } from './App';
import './cash-price-editor.css';

type Props = {
  catalog: CatalogCategory[];
  bookingName: (service: SubService) => string;
  update: (categoryId:string,serviceId:string,patch:Partial<SubService>)=>void;
  dirty: boolean; disabled: boolean; save: ()=>Promise<void>; message: string|null;
  onReturn: ()=>void;
};
const types = {fijo:'Fijo',desde:'Desde',aprox:'Aproximado',consultar:'Consultar'} as const;
const normalize=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export default function CashPriceEditor({catalog,bookingName,update,dirty,disabled,save,message,onReturn}:Props){
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('');
  const [busy,setBusy]=useState(false);
  const locked=disabled||busy;
  const q=normalize(query.trim());
  const rows=catalog.filter(c=>!category||c.id===category).flatMap(c=>c.subservices.filter(s=>s.active!==false).map(s=>({c,s}))).filter(({c,s})=>normalize(c.title+' '+bookingName(s)+' '+(s.variants??[]).map(v=>v.name).join(' ')).includes(q));
  async function commit(){
    if(locked||!dirty)return;
    if(!window.confirm('¿Guardar los cambios del catálogo? Los precios visibles en el portal se actualizarán según las reglas actuales.'))return;
    setBusy(true);try{await save();}finally{setBusy(false);}
  }
  return <div className="lst-cash-price-editor">
    <p>Tarifas del catálogo compartido. Conserva la política de precio y la visibilidad de cada servicio. Los cobros registrados no se modifican.</p>
    <div className="lst-cash-price-filters">
      <label>Categoría<select value={category} onChange={event=>setCategory(event.target.value)}><option value="">Todas</option>{catalog.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
      <label>Buscar servicio o variante<input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Ej. Matiz, largo, balayage"/></label>
    </div>
    <div className="lst-cash-price-list">
      {rows.map(({c,s})=><article key={JSON.stringify([c.id,s.id])}>
        <header><strong>{bookingName(s)}</strong><small>{c.title} · {types[s.priceType??'fijo']}</small></header>
        {s.hasVariants && s.variants?.length ? s.variants.map(v=><label key={v.id}><span>{v.name}</span><input aria-label={bookingName(s)+' · '+v.name+' · Precio'} value={v.price} maxLength={60} disabled={locked} onChange={event=>update(c.id,s.id,{variants:(s.variants??[]).map(item=>item.id===v.id?{...item,price:event.target.value}:item)})}/></label>)
          : <label><span>Precio</span><input aria-label={bookingName(s)+' · Precio'} value={s.price} maxLength={60} disabled={locked} onChange={event=>update(c.id,s.id,{price:event.target.value})}/></label>}
      </article>)}
      {!rows.length&&<p>No hay servicios que coincidan.</p>}
    </div>
    <div className="lst-cash-price-actions"><button type="button" disabled={!dirty||locked} onClick={()=>void commit()}>{busy?'Guardando…':'Guardar catálogo'}</button><button type="button" disabled={dirty||locked} onClick={onReturn}>Volver a Caja</button><span>{dirty?'Cambios sin guardar':'Sin cambios pendientes'}</span></div>
    {message&&<p role="status">{message}</p>}
  </div>;
}
