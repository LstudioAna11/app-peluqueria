import React from 'react';
import { Sparkles } from 'lucide-react';
import { catalogLabel, catalogPrice, experienceCopy } from './portalCatalogLabels';
import type {SubService, ServiceVariant, CatalogCategory} from './App';
export type AddonGroup = {id:string;title:string;mode:'optional'|'required'|'included';serviceIds:string[]};
type Item={sub:SubService;variant:ServiceVariant|null};
export function addonError(items:Item[],catalog:CatalogCategory[]):string|null {
  const all=catalog.flatMap(c=>c.subservices);
  for(const item of items){
    const owner=all.find(s=>s.id===item.sub.id)||item.sub;
    for(const group of owner.addonGroups||[]){
      if(group.mode!=='required')continue;
      const valid=all.filter(s=>s.active!==false&&s.id!==owner.id&&group.serviceIds.includes(s.id));
      const selected=items.filter(i=>valid.some(s=>s.id===i.sub.id));
      if(!selected.length)return `Completa «${owner.bookingName||owner.name}»: elige ${group.title.toLowerCase()} antes de seleccionar hora.`;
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
    <p style={{fontSize:13}}>Crea grupos con las opciones exactas que quieres ofrecer. La clienta puede añadir varios servicios del mismo grupo. En un grupo obligatorio debe elegir al menos uno. Para exigir corte y peinado, crea un grupo obligatorio para cada uno.</p>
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
// lst-compact-addons-v1: one compact selection for all selected services.
export function AddonChoices({owner,owners,catalog,items,setItems,showPrices,language = 'es',serviceTitle = sub => sub.bookingName || sub.name,variantTitle = variant => variant.name,showSelected = true,excludeSelectedId,removeLabel = 'Quitar',children}:{language?:string;serviceTitle?:(sub:SubService)=>string;variantTitle?:(variant:ServiceVariant,sub:SubService)=>string;owner?:SubService;owners?:SubService[];catalog:CatalogCategory[];items:Item[];setItems:React.Dispatch<React.SetStateAction<Item[]>>;showPrices:boolean;showSelected?:boolean;excludeSelectedId?:string;removeLabel?:string;children?:React.ReactNode}){
  const l = (key: Parameters<typeof catalogLabel>[1]) => catalogLabel(language, key);
  const all = catalog.flatMap(category => category.subservices);
  const ownerList = owners ?? (owner ? [owner] : []);
  const groups = ownerList.flatMap(current => (current.addonGroups || []).map(group => ({
    owner:current,group,options:all.filter(sub => sub.id !== current.id && sub.active !== false && group.serviceIds.includes(sub.id))
  })));
  const offered = new Map<string,SubService>();
  for(const entry of groups.filter(entry=>entry.group.mode!=='included')){
    for(const sub of entry.options)offered.set(sub.id,sub);
  }
  const chosen = items.filter(item=>item.sub.id!==excludeSelectedId);
  const pending = groups.filter(({group,options})=>{
    if(group.mode!=='required')return false;
    const selected = items.filter(item=>options.some(sub=>sub.id===item.sub.id));
    return !selected.length || selected.some(item=>{
      const sub=options.find(option=>option.id===item.sub.id)!;
      return !!(sub.hasVariants&&sub.variants?.length&&!sub.variants.some(variant=>variant.id===item.variant?.id));
    });
  });
  const pendingStyling=pending.some(({group})=>/peinad|styling/i.test(group.title));
  const included=[...new Set(groups.filter(({group})=>group.mode==='included').map(({group})=>group.title.trim()).filter(Boolean))];
  const needsOption=(sub:SubService)=>!items.some(item=>item.sub.id===sub.id);
  const choices=[...offered.values()].filter(sub=>sub.id!==excludeSelectedId && (showSelected || needsOption(sub))).map(sub=>({
    sub,variants:(sub.hasVariants&&sub.variants?.length?sub.variants:[null]).filter(variant=>!items.some(item=>item.sub.id===sub.id&&(item.variant?.id??null)===(variant?.id??null)))
  })).filter(entry=>entry.variants.length);
  const token=(sub:SubService,variant:ServiceVariant|null)=>JSON.stringify([sub.id,variant?.id??null]);
  const details=(sub:SubService,variant:ServiceVariant|null)=>[showPrices?catalogPrice(variant?.price||sub.price,language):'',variant?.duration||sub.duration].filter(Boolean).join(' · ');
  const experience=experienceCopy(language,'general');
  const addLabel=language==='es'?(items.some(item=>offered.has(item.sub.id)&&item.sub.id!==excludeSelectedId)?'Añadir o cambiar complemento':'Añadir complemento'):l('select');
  const selectStyle:React.CSSProperties={width:'100%',minWidth:0,boxSizing:'border-box',minHeight:44,padding:'8px 10px',background:'#221D19',color:'#FFF8EE',border:'1px solid #A88A55',borderRadius:7,fontSize:13};
  const pendingLabels=[...new Set(pending.map(({group,owner})=>`${group.title.trim()||l('required')} · ${serviceTitle(owner)}`))];
  if(!groups.length&&!children&&(!showSelected||!chosen.length))return null;
  return <section className="lst-compact-addons-v1" tabIndex={-1} data-addon-pending={pending.length?(pendingStyling?'styling':'required'):undefined} style={{display:'grid',gap:9,padding:'12px 0',borderTop:'1px solid rgba(197,160,89,.35)',borderBottom:'1px solid rgba(197,160,89,.35)',minWidth:0}}>
    <h3 style={{display:'flex',alignItems:'center',gap:7,color:'#E4C687',fontSize:15,fontWeight:500,margin:0}}><Sparkles size={16} aria-hidden="true"/>{experience.title}</h3>
    {!!included.length&&<p style={{margin:0,fontSize:12,color:'#D6CBB8'}}>{included.join(' · ')} · {l('packageIncluded')}</p>}
    {!!pending.length&&<div role="status" style={{fontSize:12,color:'#E4C687',lineHeight:1.5}}><strong>{l('required')} · {l('chooseOptionFirst')}</strong>{pendingLabels.map(title=><div key={title}>{title}</div>)}{pending.some(entry=>!entry.options.length)&&<p role="alert" style={{margin:0}}>{l('noOptions')}</p>}</div>}
    {showSelected&&chosen.map(item=><div key={item.sub.id} style={{display:'flex',alignItems:'center',gap:7,minWidth:0,borderBottom:'1px solid rgba(197,160,89,.2)',padding:'3px 0'}}>
      <span aria-hidden="true" style={{color:'#E4C687',flexShrink:0}}>✓</span>
      <span style={{flex:1,minWidth:0,fontSize:13,lineHeight:1.35,color:'#FFF8EE',overflowWrap:'anywhere'}}>{serviceTitle(item.sub)}{item.variant?' · '+variantTitle(item.variant,item.sub):''}</span>
      <small style={{color:'#D6CBB8',fontSize:11,textAlign:'end',flexShrink:0,maxWidth:'35%'}}>{details(item.sub,item.variant)}</small>
      <button type="button" aria-label={`${removeLabel}: ${serviceTitle(item.sub)}`} title={removeLabel} onClick={()=>setItems(previous=>previous.filter(selected=>selected.sub.id!==item.sub.id))} style={{background:'none',border:0,color:'#D6CBB8',fontSize:20,cursor:'pointer',width:44,minWidth:44,minHeight:44,padding:0}}>×</button>
    </div>)}
    {!!choices.length&&<label style={{display:'grid',gap:5,fontSize:12,color:'#E4C687'}}>
      <span>{addLabel} · {pending.length?l('required'):l('optional')}</span>
      <select aria-label={experience.title} value="" style={selectStyle} onChange={event=>{
        const value=event.target.value;
        if(!value)return;
        for(const entry of choices){
          const variant=entry.variants.find(option=>token(entry.sub,option)===value);
          if(variant===undefined)continue;
          setItems(previous=>previous.some(item=>item.sub.id===entry.sub.id)?previous.map(item=>item.sub.id===entry.sub.id?{...item,sub:entry.sub,variant}:item):[...previous,{sub:entry.sub,variant}]);
          break;
        }
      }}>
        <option value="">＋ {addLabel}</option>
        {choices.map(({sub,variants})=>sub.hasVariants&&sub.variants?.length?<optgroup key={sub.id} label={serviceTitle(sub)}>{variants.map(variant=><option key={token(sub,variant)} value={token(sub,variant)}>{variant?variantTitle(variant,sub):serviceTitle(sub)} · {details(sub,variant)}</option>)}</optgroup>:<option key={sub.id} value={token(sub,null)}>{serviceTitle(sub)} · {details(sub,null)}</option>)}
      </select>
    </label>}
    {children}
  </section>;
}
