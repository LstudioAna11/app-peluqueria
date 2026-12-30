import {useEffect,useRef,useState} from 'react';
import {CheckCircle2,AlertCircle,LockKeyhole,RefreshCw,ChevronDown} from 'lucide-react';
import {currentToken,storedRole} from './studioApi';
import './shop-opening-control.css';

type Brand = {name:string;selected:number;available:number;noStock:number;invalid:number};
type Status = {mode:'preparing'|'maintenance'|'open';selected:number;available:number;noStock:number;invalid:number;noPhoto:number;incomplete:number;bestSellers:number;bestAvailable:number;activeOrders:number;brands:Brand[];technical:{reservations:boolean;admin:boolean;notices:boolean};openingLocked:boolean;checkedAt:string};
const url=String(import.meta.env.VITE_SUPABASE_URL||'').replace(/\/+$/,'');
const key=(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY) as string;
const count=(v:unknown):v is number=>Number.isSafeInteger(v)&&Number(v)>=0;
function valid(s:any):s is Status{
 return !!s&&['preparing','maintenance','open'].includes(s.mode)&&['selected','available','noStock','invalid','noPhoto','incomplete','bestSellers','bestAvailable','activeOrders'].every(k=>count(s[k]))&&Array.isArray(s.brands)&&s.brands.every((b:any)=>typeof b.name==='string'&&['selected','available','noStock','invalid'].every(k=>count(b[k])))&&s.technical&&['reservations','admin','notices'].every(k=>typeof s.technical[k]==='boolean')&&s.openingLocked===true&&Number.isFinite(Date.parse(s.checkedAt));
}
async function readStatus(signal:AbortSignal):Promise<Status>{
 const token=currentToken();
 if(!url||!key||!token||storedRole()!=='admin')throw Error('Entra en la intranet para consultar la tienda.');
 const response=await fetch(url+'/functions/v1/studio-shop-opening',{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+token},body:JSON.stringify({operation:'status'}),cache:'no-store',signal});
 const result=await response.json().catch(()=>null);
 if(currentToken()!==token||storedRole()!=='admin')throw Error('La sesión ha cambiado.');
 if(!response.ok)throw Error(result?.error||'No se pudo consultar la preparación de la tienda.');
 if(!valid(result))throw Error('No se pudo verificar el estado recibido.');
 return result;
}
function Check({ok,title,detail}:{ok:boolean;title:string;detail:string}){
 return <li className={ok?'lst-opening-check is-ok':'lst-opening-check'}>{ok?<CheckCircle2 size={19}/>:<AlertCircle size={19}/>}<div><strong>{title}</strong><span>{detail}</span></div></li>;
}
export default function ShopOpeningControl(){
 const [s,setStatus]=useState<Status|null>(null),[busy,setBusy]=useState(true),[error,setError]=useState('');
 const pending=useRef<AbortController|null>(null);
 function reload(){
  pending.current?.abort();const controller=new AbortController();pending.current=controller;
  setBusy(true);setError('');setStatus(null);
  const timer=window.setTimeout(()=>controller.abort(),15000);
  readStatus(controller.signal).then(result=>{if(pending.current===controller)setStatus(result);}).catch(e=>{if(pending.current===controller)setError(e?.name==='AbortError'?'La consulta ha tardado demasiado. Reintenta.':e instanceof Error?e.message:'No se pudo consultar la tienda.');}).finally(()=>{window.clearTimeout(timer);if(pending.current===controller)setBusy(false);});
 }
 useEffect(()=>{reload();return()=>{const p=pending.current;pending.current=null;p?.abort();};},[]);
 return <section className="lst-opening" aria-label="Control de apertura de tienda">
  <header className="lst-opening-head"><div><h2>Control de apertura</h2><p>Comprueba el catálogo antes de poner la tienda en marcha.</p></div><button type="button" className="lst-opening-refresh" onClick={reload} disabled={busy}><RefreshCw size={17}/> {busy?'Comprobando…':'Actualizar estado'}</button></header>
  {busy&&<p role="status">Comprobando el inventario real…</p>}
  {error&&<p role="alert" className="lst-opening-error">{error}</p>}
  {s&&<>
   <div className="lst-opening-state"><LockKeyhole size={20}/><div><strong>{s.mode==='preparing'?'Tienda cerrada · En preparación':s.mode==='maintenance'?'Tienda en mantenimiento':'Tienda abierta'}</strong><span>{s.mode==='open'?'Consulta el estado de los pedidos.':'El catálogo y las reservas reales siguen ocultos a las clientas.'}</span></div></div>
   <div className="lst-opening-stats">{[{label:'Seleccionados',value:s.selected},{label:'Con existencias',value:s.available},{label:'Sin existencias',value:s.noStock},{label:'Best Sellers',value:s.bestSellers}].map(m=><div key={m.label}><b>{m.value}</b><span>{m.label}</span></div>)}</div>
   <ul className="lst-opening-checks">
    <Check ok={s.selected>0&&s.invalid===0} title="Productos y precios" detail={s.invalid? s.invalid+' productos necesitan revisión.':s.selected?'Todos los seleccionados están activos y tienen precio.':'Selecciona productos en el catálogo.'}/>
    <Check ok={s.selected>0&&s.noPhoto===0} title="Fotografías" detail={s.noPhoto?s.noPhoto+' productos sin foto asignada.':s.selected?'Todos tienen foto asignada.':'Pendiente de seleccionar productos.'}/>
    <Check ok={s.selected>0&&s.incomplete===0} title="Fichas de producto" detail={s.incomplete?s.incomplete+' fichas por completar.':s.selected?'Descripción, beneficios, tipo de cabello y uso completos.':'Pendiente de seleccionar productos.'}/>
    <Check ok={s.available>0&&s.noStock===0} title="Existencias" detail={s.noStock?s.noStock+' productos sin stock disponible. Revisa las unidades o su selección.':s.available?'Todos los seleccionados válidos tienen unidades disponibles.':'No hay existencias disponibles.'}/>
    <Check ok={s.bestAvailable>0} title="Best Sellers" detail={s.bestAvailable?s.bestAvailable+' destacados con stock disponible.':'Opcional: elige tus productos estrella.'}/>
    <Check ok={s.technical.reservations&&s.technical.admin&&s.technical.notices} title="Puesta en marcha técnica" detail={s.technical.reservations&&s.technical.admin&&s.technical.notices?'Interruptores técnicos habilitados; falta validar el circuito real.':'Reservas, gestión y avisos reales deben habilitarse y validarse antes de abrir.'}/>
   </ul>
   {s.brands.length>0&&<details className="lst-opening-brands"><summary>Existencias por marca <ChevronDown size={16}/></summary><div className="lst-opening-table"><table><thead><tr><th>Marca</th><th>Disponibles</th><th>Sin stock</th><th>Revisar</th></tr></thead><tbody>{s.brands.map(b=><tr key={b.name}><th scope="row">{b.name}</th><td>{b.available}</td><td>{b.noStock}</td><td>{b.invalid}</td></tr>)}</tbody></table></div></details>}
   <p className="lst-opening-note">Pedidos reales activos: <strong>{s.activeOrders}</strong>. Última comprobación: {new Date(s.checkedAt).toLocaleString('es-ES')}.</p>
  </>}
  <button type="button" className="lst-opening-locked" disabled><LockKeyhole size={17}/> Abrir tienda online</button>
  <p className="lst-opening-note">Apertura bloqueada hasta tu autorización y la validación final de pedidos reales. Esta pantalla no modifica el inventario ni publica el catálogo.</p>
 </section>;
}
