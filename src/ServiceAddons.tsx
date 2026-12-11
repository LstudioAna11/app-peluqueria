import React from 'react';
import { Sparkles } from 'lucide-react';
import { catalogLabel, catalogPrice, experienceCopy } from './portalCatalogLabels';
import type {SubService, ServiceVariant, CatalogCategory} from './App';
export type AddonGroup = {id:string;title:string;mode:'optional'|'required'|'included';serviceIds:string[]};
type Item={sub:SubService;variant:ServiceVariant|null};
// lst-addon-required-names-v3
export function addonOptionIsStyling(sub:SubService):boolean {
  return sub.isStylingService===true || /peinad|styl[yi]ng|brushing|blow.?dry/i.test(sub.bookingName||sub.name||'');
}
export function addonError(items:Item[],catalog:CatalogCategory[]):string|null {
  const all=catalog.flatMap(c=>c.subservices);
  for(const item of items){
    const owner=all.find(s=>s.id===item.sub.id)||item.sub;
    for(const group of owner.addonGroups||[]){
      if(group.mode!=='required')continue;
      const valid=all.filter(s=>s.active!==false&&s.id!==owner.id&&group.serviceIds.includes(s.id));
      const selected=items.filter(i=>valid.some(s=>s.id===i.sub.id));
      if(!selected.length){
        const names=[...new Set(valid.map(s=>(s.bookingName||s.name).trim()))].filter(Boolean);
        return names.length ? `Elige ${names.join(' / ')} antes de seleccionar hora.` : `No hay opciones disponibles para el complemento obligatorio «${group.title.trim()||owner.bookingName||owner.name}».`;
      }
      for(const choice of selected){
        const current=valid.find(s=>s.id===choice.sub.id)!;
        if(current.hasVariants&&current.variants?.length&&!current.variants.some(v=>v.id===choice.variant?.id))return `Elige la variante de «${current.bookingName||current.name}».`;
      }
    }
  }
  return null;
}
export function AddonEditor({sub,catalog,onChange}:{sub:SubService;catalog:CatalogCategory[];onChange:(groups:AddonGroup[]|undefined)=>void}){
  const groups=sub.addonGroups||[];
  const patch=(id:string,changes:Partial<AddonGroup>)=>onChange(groups.map(g=>g.id===id?{...g,...changes}:g));
  return <section className="studio-editor-booking" style={{padding:16,border:'1px solid #C5A059',borderRadius:10}}>
    <h4>Complementos para completar esta cita</h4>
    <p style={{fontSize:13}}>Crea grupos con las opciones exactas que quieres ofrecer. La persona puede añadir varios servicios del mismo grupo. En un grupo obligatorio debe elegir al menos uno. Para exigir corte y peinado, crea un grupo obligatorio para cada uno.</p>
    {sub.addonGroups===undefined?<button type="button" onClick={()=>onChange([])}>Configurar mi selección de complementos</button>:<>
      {groups.map(group=><fieldset key={group.id} style={{margin:'12px 0',padding:12,border:'1px solid #67543C'}}>
        <label>Nombre del grupo<input value={group.title} onChange={e=>patch(group.id,{title:e.target.value})} placeholder="Ej. Peinado" /></label>
        <label style={{display:'block',marginTop:8}}>Cómo se ofrece <select value={group.mode} onChange={e=>patch(group.id,{mode:e.target.value as AddonGroup['mode']})}>
          <option value="required">Obligatorio · Al menos un servicio</option><option value="optional">Opcional · Añadir si lo desea</option><option value="included">Incluido en el pack · Sin cargo ni tiempo adicional</option>
        </select></label>
        {group.mode==='included'?<p>Se informa de que está incluido. Ajusta el precio y la duración del pack en Datos.</p>:<div style={{maxHeight:240,overflowY:'auto',marginTop:10}}>
          {catalog.map(cat=><div key={cat.id}><strong>{cat.title}</strong>{cat.subservices.filter(s=>s.id!==sub.id&&s.active!==false).map(option=><label key={option.id} style={{display:'block',padding:6,fontSize:13}}>
            <input type="checkbox" checked={group.serviceIds.includes(option.id)} onChange={e=>patch(group.id,{serviceIds:e.target.checked?[...new Set([...group.serviceIds,option.id])]:group.serviceIds.filter(id=>id!==option.id)})}/> {option.bookingName||option.name} · {option.price} · {option.duration}
          </label>)}</div>)}
        </div>}
        <button type="button" onClick={()=>onChange(groups.filter(g=>g.id!==group.id))}>Eliminar grupo</button>
      </fieldset>)}
      <button type="button" onClick={()=>onChange([...groups,{id:crypto.randomUUID(),title:'',mode:'optional',serviceIds:[]}])}>＋ Añadir grupo de complementos</button>
      <p style={{fontSize:12}}>Los grupos sustituyen los ajustes antiguos de corte, peinado y matiz para este servicio. Guarda el catálogo para publicarlos.</p>
    </>}
  </section>;
}
// lst-compact-addons-v2: only configured offers, grouped by catalog category.
type LegacyAddonOffer = {owner:SubService;kind:'styling'|'toner';mode:'required'|'optional';options:SubService[];select:(sub:SubService,variant:ServiceVariant|null)=>void};
export function AddonChoices({owner,owners,optionalOwnerIds,legacyOffers=[],catalog,items,setItems,showPrices,language='es',serviceTitle=sub=>sub.bookingName||sub.name,variantTitle=variant=>variant.name,categoryTitle=category=>category.portalTitle||category.title,showSelected=true,excludeSelectedId,removeLabel='Quitar'}:{language?:string;serviceTitle?:(sub:SubService)=>string;variantTitle?:(variant:ServiceVariant,sub:SubService)=>string;categoryTitle?:(category:CatalogCategory)=>string;owner?:SubService;owners?:SubService[];optionalOwnerIds?:string[];legacyOffers?:LegacyAddonOffer[];catalog:CatalogCategory[];items:Item[];setItems:React.Dispatch<React.SetStateAction<Item[]>>;showPrices:boolean;showSelected?:boolean;excludeSelectedId?:string;removeLabel?:string}){
  const l=(key:Parameters<typeof catalogLabel>[1])=>catalogLabel(language,key);
  const all=catalog.flatMap(category=>category.subservices);
  const ownerList=owners??(owner?[owner]:[]);
  const optionalIds=new Set(optionalOwnerIds??ownerList.map(current=>current.id));
  const groups=ownerList.flatMap(current=>(current.addonGroups||[]).filter(group=>group.mode==='required'||optionalIds.has(current.id)).map(group=>({owner:current,group,options:all.filter(sub=>sub.id!==current.id&&sub.active!==false&&group.serviceIds.includes(sub.id))})));
  const complete=(options:SubService[])=>{
    const selected=items.filter(item=>options.some(sub=>sub.id===item.sub.id));
    return selected.length>0&&selected.every(item=>{const sub=options.find(option=>option.id===item.sub.id)!;return !sub.hasVariants||!sub.variants?.length||sub.variants.some(variant=>variant.id===item.variant?.id);});
  };
  const pending=groups.filter(entry=>entry.group.mode==='required'&&!complete(entry.options));
  const pendingLegacy=legacyOffers.filter(entry=>entry.mode==='required'&&!complete(entry.options));
  const pendingStyling=pending.some(({group,options})=>/peinad|styl[yi]ng/i.test(group.title)||options.some(addonOptionIsStyling))||pendingLegacy.some(entry=>entry.kind==='styling');
  const offered=new Map<string,SubService>();
  for(const entry of groups.filter(entry=>entry.group.mode!=='included'&&(optionalIds.has(entry.owner.id)||!complete(entry.options))))for(const sub of entry.options)offered.set(sub.id,sub);
  for(const entry of legacyOffers.filter(entry=>optionalIds.has(entry.owner.id)||!complete(entry.options)))for(const sub of entry.options)offered.set(sub.id,sub);
  const included=[...new Set(groups.filter(({group})=>group.mode==='included').map(({group})=>group.title.trim()).filter(Boolean))];
  // El aviso identifica las opciones ofrecidas, nunca el servicio que las solicita.
  const pendingLabels=[...new Set([...pending,...pendingLegacy].map(entry=>entry.options.map(sub=>serviceTitle(sub).trim()).filter(Boolean).join(' / ')).filter(Boolean))];
  const hasPending=pending.length+pendingLegacy.length>0;
  const requiredIds=new Set([...groups.filter(entry=>entry.group.mode==='required'),...legacyOffers.filter(entry=>entry.mode==='required')].flatMap(entry=>entry.options.map(sub=>sub.id)));
  const pendingIds=new Set([...pending,...pendingLegacy].flatMap(entry=>entry.options.map(sub=>sub.id)));
  const priority=(sub:SubService)=>pendingIds.has(sub.id)?0:requiredIds.has(sub.id)?1:2;
  const categoryRows=catalog.map(category=>({category,services:category.subservices.filter(sub=>offered.has(sub.id)&&sub.id!==excludeSelectedId&&(showSelected||pendingIds.has(sub.id)||!items.some(item=>item.sub.id===sub.id))).sort((a,b)=>priority(a)-priority(b))})).filter(entry=>entry.services.length).sort((a,b)=>priority(a.services[0])-priority(b.services[0]));
  const details=(sub:SubService,variant:ServiceVariant|null)=>[showPrices?catalogPrice(variant?.price||sub.price,language):'',variant?.duration||sub.duration].filter(Boolean).join(' · ');
  const select=(sub:SubService,variant:ServiceVariant|null)=>{
    const legacy=legacyOffers.find(entry=>(optionalIds.has(entry.owner.id)||!complete(entry.options))&&entry.options.some(option=>option.id===sub.id));
    if(legacy){legacy.select(sub,variant);return;}
    setItems(previous=>previous.some(item=>item.sub.id===sub.id)?previous.map(item=>item.sub.id===sub.id?{...item,sub,variant}:item):[...previous,{sub,variant}]);
  };
  const remove=(id:string)=>setItems(previous=>previous.filter(item=>item.sub.id!==id));
  const selectStyle:React.CSSProperties={minWidth:0,maxWidth:'100%',width:'100%',minHeight:40,boxSizing:'border-box',padding:'6px',background:'#221D19',color:'#FFF8EE',border:'1px solid #A88A55',borderRadius:5,fontSize:12};
  const actionStyle:React.CSSProperties={background:'none',border:0,color:'#E4C687',fontSize:20,cursor:'pointer',width:44,minWidth:44,minHeight:44,padding:0};
  if(!categoryRows.length&&!included.length&&!hasPending)return null;
  return <section className="lst-compact-addons-v2" tabIndex={-1} data-addon-pending={hasPending?(pendingStyling?'styling':'required'):undefined} style={{display:'grid',gap:10,padding:'12px 0',borderTop:'1px solid rgba(197,160,89,.35)',borderBottom:'1px solid rgba(197,160,89,.35)',minWidth:0}}>
    <h3 style={{display:'flex',alignItems:'center',gap:7,color:'#E4C687',fontSize:15,fontWeight:700,margin:0}}><Sparkles size={16} aria-hidden="true"/>{experienceCopy(language,'general').title}</h3>
    {!!included.length&&<p style={{margin:0,fontSize:12,color:'#D6CBB8'}}>{included.join(' · ')} · {l('packageIncluded')}</p>}
    {hasPending&&<div role="status" style={{fontSize:12,color:'#E4C687',lineHeight:1.5}}><strong>{l('required')} · {l('chooseOptionFirst')}</strong>{pendingLabels.map(title=><div key={title} style={{fontWeight:600}}>{title}</div>)}{[...pending,...pendingLegacy].some(entry=>!entry.options.length)&&<p role="alert" style={{margin:0}}>{l('noOptions')}</p>}</div>}
    {/* lst-addon-category-disclosure-v1 */}
    <style>{`details.lst-addon-disclosure > summary { list-style:none; } details.lst-addon-disclosure > summary::-webkit-details-marker { display:none; } details.lst-addon-disclosure > summary::after { content:''; width:8px; height:8px; border-right:1.5px solid #E4C687; border-bottom:1.5px solid #E4C687; transform:rotate(45deg); flex-shrink:0; margin:0 3px 4px 8px; } details.lst-addon-disclosure[open] > summary::after { transform:rotate(225deg); margin-bottom:0; } details.lst-addon-disclosure > summary:focus-visible { outline:2px solid #E4C687; outline-offset:2px; }`}</style>
    {categoryRows.map(({category,services})=><details className="lst-addon-disclosure" key={(excludeSelectedId||owner?.id||'booking')+':'+category.id} open={services.some(sub=>requiredIds.has(sub.id)||items.some(item=>item.sub.id===sub.id))} style={{minWidth:0,border:'1px solid rgba(197,160,89,.25)',borderRadius:8,background:'rgba(255,248,238,.025)'}}>
      <summary style={{display:'flex',alignItems:'center',gap:8,justifyContent:'space-between',fontSize:13,fontWeight:700,color:'#E4C687',cursor:'pointer',padding:'10px 12px',minHeight:44,boxSizing:'border-box',lineHeight:1.4}}><span style={{flex:1,minWidth:0,overflowWrap:'anywhere'}}>{categoryTitle(category)}{services.every(sub=>requiredIds.has(sub.id))?' · '+l('required'):services.every(sub=>!requiredIds.has(sub.id))?' · '+l('optional'):''}</span>{services.some(sub=>items.some(item=>item.sub.id===sub.id))&&<span aria-hidden="true" style={{fontSize:13,color:'#E4C687'}}>✓</span>}</summary>
      <div style={{padding:'0 10px 6px',borderTop:'1px solid rgba(197,160,89,.16)',minWidth:0}}>
      {services.map(sub=>{
        const chosen=items.find(item=>item.sub.id===sub.id);
        const variants=sub.hasVariants&&sub.variants?.length?sub.variants:[];
        const validVariant=variants.find(variant=>variant.id===chosen?.variant?.id);
        return <div key={sub.id} style={{display:'flex',alignItems:'center',gap:7,padding:'2px 0',borderBottom:'1px solid rgba(197,160,89,.16)',minWidth:0}}>
          <span aria-hidden="true" style={{color:'#E4C687',width:12,flexShrink:0}}>{chosen?'✓':''}</span>
          <div style={{flex:1,minWidth:0,fontSize:13,color:'#FFF8EE',lineHeight:1.35,overflowWrap:'anywhere'}}>{serviceTitle(sub)}{requiredIds.has(sub.id)&&<small style={{display:'block',fontSize:10,color:'#D6CBB8'}}>{l('required')}</small>}</div>
          {variants.length?<div style={{flex:'1 1 43%',minWidth:0}}><select aria-label={serviceTitle(sub)} value={validVariant?.id||''} style={selectStyle} onChange={event=>{const variant=variants.find(option=>option.id===event.target.value);if(variant)select(sub,variant);}}>
            <option value="" disabled>{l('select')}</option>
            {variants.map(variant=><option key={variant.id} value={variant.id}>{variantTitle(variant,sub)} · {details(sub,variant)}</option>)}
          </select></div>:<small style={{color:'#D6CBB8',fontSize:11,maxWidth:'34%',textAlign:'end'}}>{details(sub,null)}</small>}
          {chosen?<button type="button" title={removeLabel} aria-label={`${removeLabel}: ${serviceTitle(sub)}`} style={actionStyle} onClick={()=>remove(sub.id)}>×</button>:variants.length?<span style={{width:4}}/>:<button type="button" aria-label={`${l('select')}: ${serviceTitle(sub)}`} title={l('select')} style={actionStyle} onClick={()=>select(sub,null)}>＋</button>}
        </div>;
      })}
      </div>
    </details>)}
  </section>;
}
