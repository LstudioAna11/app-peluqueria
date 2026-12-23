import {useEffect,useRef,useState} from 'react';
import {currentToken,storedRole} from './studioApi';
import './shop-product-copy-fields.css';
type Copy={description:string;benefits:string;hair_type:string;usage:string;revision:string|null};
const fields=[
 {key:'description',title:'Descripción completa',limit:1800,placeholder:'Información del fabricante sobre el producto'},
 {key:'benefits',title:'Beneficios',limit:1000,placeholder:'Qué aporta al cabello'},
 {key:'hair_type',title:'Tipo de cabello',limit:400,placeholder:'Para qué tipos de cabello está indicado'},
 {key:'usage',title:'Modo de empleo',limit:1200,placeholder:'Indicaciones básicas del fabricante. No incluir una rutina personalizada.'}
] as const;
const url=String(import.meta.env.VITE_SUPABASE_URL||'').replace(/\/+$/,'');
const key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||'');
async function request(productId:string,operation:'get'|'save',copy?:Copy,signal?:AbortSignal):Promise<Copy>{
 const token=currentToken(),role=storedRole();
 if(!token||!url||!key||!['admin','client'].includes(role||'')||operation==='save'&&role!=='admin')throw Error('Vuelve a entrar.');
 const body=operation==='save'&&copy?{productId,operation,revision:copy.revision,copy:{description:copy.description,benefits:copy.benefits,hair_type:copy.hair_type,usage:copy.usage}}:{productId,operation};
 const r=await fetch(url+'/functions/v1/studio-shop-product-copy',{method:'POST',headers:{Authorization:'Bearer '+token,apikey:key,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal});
 const result=await r.json().catch(()=>null);
 if(token!==currentToken()||role!==storedRole())throw Error('La sesión ha cambiado.');
 if(!r.ok||!result?.copy)throw Error(result?.error||'No se pudo consultar la ficha.');
 const c=result.copy;
 if(fields.some(f=>typeof c[f.key]!=='string'||c[f.key].length>f.limit)||!(c.revision===null||typeof c.revision==='string'))throw Error('Información de producto no válida.');
 return c;
}
function useCopy(productId:string){
 const [copy,setCopy]=useState<Copy|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(true),[version,reload]=useState(0);
 useEffect(()=>{const controller=new AbortController();let alive=true;setCopy(null);setError('');setLoading(true);
  request(productId,'get',undefined,controller.signal).then(c=>{if(alive)setCopy(c);}).catch(e=>{if(alive)setError(e instanceof Error?e.message:'No se pudo cargar.');}).finally(()=>{if(alive)setLoading(false);});
  return()=>{alive=false;controller.abort();};
 },[productId,version]);
 return {copy,setCopy,error,setError,loading,retry:()=>reload(v=>v+1)};
}
export function ShopProductCopyEditor({productId}:{productId:string}){
 const {copy,setCopy,error,setError,loading,retry}=useCopy(productId);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('');const busyRef=useRef(false);
 async function save(){
  if(!copy||busyRef.current)return;busyRef.current=true;setBusy(true);setError('');setMessage('');
  try{const saved=await request(productId,'save',copy);setCopy(saved);setMessage('Información de tienda guardada.');}
  catch(e){setError(e instanceof Error?e.message:'No se pudo guardar.');}
  finally{busyRef.current=false;setBusy(false);}
 }
 return <section className="lst-shop-copy-editor" aria-label="Información de tienda online">
 <h3>Información de tienda online</h3><p>Indicaciones generales del fabricante. La rutina personalizada se prepara por separado en ADN capilar.</p>
 {loading?<p role="status">Cargando información…</p>:copy?<><div className="lst-shop-copy-fields">{fields.map(f=><label key={f.key}>{f.title}<textarea name={'shop-copy-'+f.key} rows={f.key==='description'?4:3} maxLength={f.limit} value={copy[f.key]} disabled={busy} placeholder={f.placeholder} onChange={e=>{setCopy({...copy,[f.key]:e.target.value});setMessage('');}}/><small>{copy[f.key].length}/{f.limit}</small></label>)}</div>
 <button type="button" className="lst-shop-copy-save" disabled={busy} onClick={save}>{busy?'Guardando…':'Guardar información de tienda'}</button></>:<button type="button" className="lst-shop-copy-save" onClick={retry}>Reintentar</button>}
 {error&&<p role="alert">{error}</p>}{message&&<p role="status">{message}</p>}
 </section>;
}
export function ShopProductCopyDetails({productId}:{productId:string}){
 const {copy}=useCopy(productId);
 return <div className="lst-shop-copy-details">{copy&&fields.map(f=>copy[f.key].trim()?<section key={f.key}><h4>{f.title}</h4><p>{copy[f.key]}</p></section>:null)}
 <aside className="lst-shop-diagnosis-callout"><h4>Tu cabello es único.</h4><p>Descubre qué productos necesita realmente con nuestro diagnóstico capilar personalizado en L’Studio Ana.</p></aside>
 </div>;
}
