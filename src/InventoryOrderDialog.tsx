import {useEffect,useId,useRef,useState} from 'react';
import {ArrowUp,ArrowDown,GripVertical,Package,Search,X,Check,RefreshCw} from 'lucide-react';
import {currentToken,storedRole} from './studioApi';
import './inventory-order-dialog.css';
type Item={id:string;name:string;brand:string;active:boolean;imageUrl:string|null;position:number};
const uid=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const url=String(import.meta.env.VITE_SUPABASE_URL||'').replace(/\/+$/,'');
const key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||'');
async function request(token:string,body:Record<string,unknown>,outer?:AbortSignal){
 if(!url||!key||token!==currentToken()||storedRole()!=='admin')throw Error('Vuelve a entrar en la intranet.');
 const controller=new AbortController(),timer=window.setTimeout(()=>controller.abort(),25000);
 const abort=()=>controller.abort();outer?.addEventListener('abort',abort,{once:true});if(outer?.aborted)controller.abort();
 try{
  const res=await fetch(url+'/functions/v1/studio-inventory-order',{method:'POST',headers:{Authorization:'Bearer '+token,apikey:key,'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal,cache:'no-store'});
  const data=await res.json().catch(()=>null);
  if(token!==currentToken()||storedRole()!=='admin')throw Error('La sesión ha cambiado.');
  if(!res.ok)throw Error(data?.error||'No se pudo confirmar el cambio.');
  return data;
 }finally{clearTimeout(timer);outer?.removeEventListener('abort',abort);}
}
export default function InventoryOrderDialog({onClose,onSaved}:{onClose:()=>void;onSaved:()=>void}){
 const ref=useRef<HTMLDialogElement>(null),title=useId(),token=useRef(currentToken()||''),working=useRef(false);
 const [items,setItems]=useState<Item[]>([]),[original,setOriginal]=useState<string[]>([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[revision,setRevision]=useState(0),[search,setSearch]=useState(''),[brand,setBrand]=useState(''),[jump,setJump]=useState<string|null>(null),[position,setPosition]=useState(''),[dragged,setDragged]=useState<string|null>(null),[status,setStatus]=useState(''),[confirmClose,setConfirmClose]=useState(false);
 const dirty=items.some((p,i)=>p.id!==original[i])||items.length!==original.length;
 const brands=[...new Set(items.map(p=>p.brand))].sort((a,b)=>a.localeCompare(b,'es'));
 const filtered=items.filter(p=>(!brand||p.brand===brand)&&(!search.trim()||normalize(p.name+' '+p.brand).includes(normalize(search.trim()))));
 useEffect(()=>{if(ref.current&&!ref.current.open)ref.current.showModal();},[]);
 useEffect(()=>{
  let stopped=false;const controller=new AbortController();setLoading(true);setError('');setStatus('');
  request(token.current,{operation:'list'},controller.signal).then(d=>{
   if(!d||!Array.isArray(d.items)||d.items.length!==d.total||d.items.length>2000||d.items.some((p:Item)=>!p||!uid.test(p.id)||typeof p.name!=='string'||typeof p.brand!=='string'||typeof p.active!=='boolean'||(p.imageUrl!==null&&(typeof p.imageUrl!=='string'||!p.imageUrl.startsWith(url+'/storage/v1/object/public/product-images/'))))||new Set(d.items.map((p:Item)=>p.id)).size!==d.items.length)throw Error('No se pudo leer el inventario completo.');
   if(!stopped){setItems(d.items);setOriginal(d.items.map((p:Item)=>p.id));setJump(null);}
  }).catch(e=>{if(!stopped)setError(e instanceof Error&&e.name!=='AbortError'?e.message:'No se pudo cargar el inventario.');}).finally(()=>{if(!stopped)setLoading(false);});
  return()=>{stopped=true;controller.abort();};
 },[revision]);
 function move(productId:string,dest:number){
  if(busy||loading||!Number.isInteger(dest)||dest<0||dest>=items.length)return;
  const from=items.findIndex(p=>p.id===productId);if(from<0||from===dest)return;
  const next=items.slice(),[item]=next.splice(from,1);next.splice(dest,0,item);setItems(next);setStatus(item.name+' · posición '+(dest+1));setError('');setJump(null);
 }
 function adjacent(p:Item,direction:-1|1){const i=filtered.findIndex(x=>x.id===p.id),target=filtered[i+direction];if(target)move(p.id,items.findIndex(x=>x.id===target.id));}
 function close(){if(busy)return;if(dirty){setConfirmClose(true);return;}ref.current?.close();}
 async function save(){
  if(!dirty||busy||loading||working.current)return;
  working.current=true;setBusy(true);setError('');setStatus('');
  try{
   const r=await request(token.current,{operation:'save',expectedIds:original,orderedIds:items.map(p=>p.id)});
   if(r?.ok!==true)throw Error('No se pudo confirmar el orden.');
   setOriginal(items.map(p=>p.id));onSaved();ref.current?.close();
  }catch(e){setError(e instanceof Error&&e.name!=='AbortError'?e.message:'Resultado no confirmado. Puedes comprobar el orden o repetir el mismo guardado.');}
  finally{working.current=false;setBusy(false);}
 }
 return <dialog ref={ref} className="lst-invorder-dialog" aria-labelledby={title} onClose={onClose} onCancel={e=>{e.preventDefault();close();}}>
 <div className="lst-invorder-wrap">
  <header className="lst-invorder-head"><div><h2 id={title}>Ordenar inventario</h2><p>Arrastra en el ordenador o usa las flechas en el móvil. Guarda al terminar.</p></div><button type="button" className="lst-invorder-icon" disabled={busy} onClick={close} aria-label="Cerrar ordenación"><X size={21}/></button></header>
  <div className="lst-invorder-tools"><label><Search size={18}/><input placeholder="Buscar producto…" aria-label="Buscar producto para ordenar" value={search} disabled={busy||loading} onChange={e=>{setSearch(e.target.value);setJump(null);}}/></label><select aria-label="Filtrar por marca" value={brand} disabled={busy||loading} onChange={e=>{setBrand(e.target.value);setJump(null);}}><option value="">Todas las marcas</option>{brands.map(b=><option key={b} value={b}>{b}</option>)}</select></div>
  <div className="lst-invorder-meta"><span>{filtered.length} de {items.length} productos</span>{(search||brand)&&<small>Las flechas mueven entre los resultados visibles; la posición es la del inventario completo.</small>}{status&&<span role="status">{status}</span>}</div>
  {loading?<p role="status">Cargando inventario…</p>:error&&items.length===0?<div role="alert">{error}<button type="button" onClick={()=>setRevision(v=>v+1)}>Reintentar</button></div>:<ul className="lst-invorder-list">{filtered.map((p,i)=>{
   const global=items.findIndex(x=>x.id===p.id);
   return <li key={p.id} className={dragged===p.id?'lst-invorder-row dragging':'lst-invorder-row'} onDragOver={e=>{if(dragged&&!busy)e.preventDefault();}} onDrop={e=>{e.preventDefault();if(dragged&&!busy)move(dragged,global);setDragged(null);}}>
    <div className="lst-invorder-product">
     <span className="lst-invorder-number" title={'Posición '+(global+1)}>{global+1}</span>
     <button type="button" className="lst-invorder-grip" title="Arrastrar para ordenar" aria-label={'Arrastrar '+p.name} draggable={!busy} disabled={busy} onDragStart={e=>{setDragged(p.id);e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',p.id);}} onDragEnd={()=>setDragged(null)}><GripVertical size={19}/></button>
     <span className="lst-invorder-thumb">{p.imageUrl?<img src={p.imageUrl} alt="" loading="lazy"/>:<Package size={22}/>}</span>
     <div className="lst-invorder-name"><small>{p.brand}{!p.active?' · Archivado':''}</small><strong>{p.name}</strong></div>
    </div>
    <div className="lst-invorder-actions"><button type="button" disabled={busy||i===0} aria-label={'Subir '+p.name} onClick={()=>adjacent(p,-1)}><ArrowUp size={18}/> Subir</button><button type="button" disabled={busy||i===filtered.length-1} aria-label={'Bajar '+p.name} onClick={()=>adjacent(p,1)}><ArrowDown size={18}/> Bajar</button><button type="button" disabled={busy} onClick={()=>{setJump(jump===p.id?null:p.id);setPosition(String(global+1));}}>Mover a…</button></div>
    {jump===p.id&&<div className="lst-invorder-jump"><label>Posición en inventario<input type="number" min={1} max={items.length} step={1} value={position} onChange={e=>setPosition(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();move(p.id,Number(position)-1);}}}/></label><button type="button" disabled={!Number.isInteger(Number(position))||Number(position)<1||Number(position)>items.length} onClick={()=>move(p.id,Number(position)-1)}>Mover</button><button type="button" onClick={()=>move(p.id,0)}>Al principio</button><button type="button" onClick={()=>move(p.id,items.length-1)}>Al final</button></div>}
   </li>;
  })}</ul>}
  {!loading&&!filtered.length&&items.length>0&&<p>No hay productos con esos filtros.</p>}
  {error&&items.length>0&&<div role="alert" className="lst-invorder-error">{error}<button type="button" disabled={busy} onClick={()=>{if(!dirty||window.confirm('¿Descartar los cambios locales y cargar el orden guardado?'))setRevision(v=>v+1);}}><RefreshCw size={17}/> Recargar</button></div>}
  {confirmClose&&<div className="lst-invorder-error"><p>Hay cambios de orden sin guardar.</p><button type="button" onClick={()=>ref.current?.close()}>Descartar cambios</button><button type="button" onClick={()=>setConfirmClose(false)}>Continuar ordenando</button></div>}
  <footer className="lst-invorder-footer"><span>{dirty?'Cambios sin guardar':'Orden guardado'}</span><button type="button" disabled={busy} onClick={close}>Cancelar</button><button type="button" className="lst-invorder-save" disabled={busy||loading||!dirty} onClick={save}><Check size={18}/>{busy?'Guardando…':'Guardar orden'}</button></footer>
 </div>
 </dialog>;
}
