import {useState} from 'react';
import {estimateMargin,parseMarginNumber} from './marginMath';
import './service-margin.css';
const money=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'});
const pct=new Intl.NumberFormat('es-ES',{maximumFractionDigits:1});
export default function ServiceMarginSimulator(){
 const [mode,setMode]=useState<'service'|'product'>('service');
 const [name,setName]=useState(''),[price,setPrice]=useState(''),[materials,setMaterials]=useState(''),[extras,setExtras]=useState(''),[minutes,setMinutes]=useState(''),[hourly,setHourly]=useState('');
 const p=parseMarginNumber(price),m=parseMarginNumber(materials),e=parseMarginNumber(extras),t=mode==='service'?parseMarginNumber(minutes):null,h=mode==='service'&&hourly.trim()?parseMarginNumber(hourly):null;
 const result=p!==null&&m!==null&&e!==null&&(mode==='product'||(t!==null&&(!hourly.trim()||h!==null)))?estimateMargin(p,m,e,t,h):null;
 const field=(label:string,value:string,change:(v:string)=>void,placeholder:string)=><label>{label}<input inputMode="decimal" type="text" maxLength={14} value={value} onChange={event=>change(event.target.value)} placeholder={placeholder}/></label>;
 const reset=()=>{setName('');setPrice('');setMaterials('');setExtras('');setMinutes('');setHourly('');};
 const metric=(label:string,value:number|null,percent=false)=><div className="lst-margin-metric"><small>{label}</small><strong>{value===null?'—':percent?pct.format(value)+' %':money.format(value)}</strong></div>;
 return <section className="crm-card lst-margin" aria-labelledby="crm-margin-title">
 <details><summary><h3 id="crm-margin-title" tabIndex={-1}>Simulador de margen por servicio y producto</h3></summary>
 <p className="crm-note">Cálculo privado de escenarios. Introduce importes sin IVA cuando corresponda, con el mismo criterio para venta y costes. No registra movimientos de Caja ni guarda datos.</p>
 <div className="lst-margin-fields">
 <label>Tipo<select value={mode} onChange={event=>{setMode(event.target.value==='product'?'product':'service');reset();}}><option value="service">Servicio</option><option value="product">Producto de venta</option></select></label>
 <label>Nombre (opcional)<input value={name} onChange={event=>setName(event.target.value)} maxLength={100} placeholder="Ej. Color y tratamiento"/></label>
 {field('Precio de venta sin IVA (€)',price,setPrice,'100,00')}
 {field(mode==='service'?'Coste de producto consumido (€)':'Coste de compra unitario (€)',materials,setMaterials,'Introduce el coste')}
 {field('Otros costes directos (€)',extras,setExtras,'0 si no existen')}
 {mode==='service'&&<>{field('Duración de la cita (min)',minutes,setMinutes,'90')}{field('Costes de tiempo y estructura por hora (€), opcional',hourly,setHourly,'Introduce una estimación')}</>}
 </div>
 <p className="crm-note">Coste de producto consumido = coste del envase × cantidad utilizada ÷ cantidad total. Suma todos los productos utilizados. No dupliques gastos directos en el coste por hora.</p>
 {result?<div className="lst-margin-results" aria-live="polite">{metric('Margen de contribución (€)',result.contribution)}{metric('Margen de contribución (%)',result.percentage,true)}{mode==='service'&&<>{metric('Contribución por hora de cita',result.perHour)}{metric('Resultado tras coste horario estimado',result.afterHourly)}</>}</div>:<p className="crm-note" role="status">Completa los importes válidos (escribe 0 si no hay coste directo) y, para servicios, la duración de 1 a 1440 minutos. El precio debe ser mayor que cero.</p>}
 <p className="crm-note">El resultado no es el beneficio contable ni sustituye los costes reales registrados. El margen porcentual se calcula sobre el precio de venta sin IVA, no sobre el coste.</p>
 <button className="crm-button" type="button" onClick={reset}>Limpiar simulación</button>
 </details></section>;
}
