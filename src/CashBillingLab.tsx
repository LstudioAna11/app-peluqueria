import { useRef, useState } from 'react';
import { ArrowLeft, Download, Plus, Printer, Receipt, Trash2 } from 'lucide-react';
import { demoMethods, demoTypes, issueDemo, parseDemoMoney, readDemoHistory, rectifyDemo, summarize } from './cashBillingLab';
import type { DemoInvoice, Line, Method, Rate } from './cashBillingLab';

const key='lst.billing.demo.2027.v1';
const euro=(n:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n/100);
const fmtDate=(s:string)=>s.split('-').reverse().join('/');
const escapes:Record<string,string>={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const esc=(x:string)=>x.replace(/[&<>"']/g,c=>escapes[c]);
const methods=['card','cash','bizum'] as const;
type Draft = {id:string;label:string;kind:Line['kind'];qty:string;price:string;rate:Rate};
const newLine=():Draft=>({id:crypto.randomUUID(),label:'',kind:'service',qty:'1',price:'',rate:21});
const example:Omit<Draft,'id'>[]=[
  {label:'Servicio de color y mechas',kind:'service',qty:'1',price:'136,00',rate:21},
  {label:'Champú de prueba',kind:'product',qty:'1',price:'22,00',rate:21},
  {label:'Aceite capilar de prueba',kind:'product',qty:'1',price:'35,00',rate:21},
  {label:'Tratamiento capilar de prueba',kind:'product',qty:'1',price:'28,00',rate:21},
  {label:'Acondicionador de prueba',kind:'product',qty:'1',price:'26,90',rate:21},
];
function parseLines(draft:Draft[]):Line[]{
  return draft.map(l=>{const grossUnit=parseDemoMoney(l.price);if(grossUnit===null||!/^\d{1,2}$/.test(l.qty.trim()))throw Error('Revisa las cantidades y los precios.');return {label:l.label,kind:l.kind,qty:Number(l.qty),grossUnit,rate:l.rate};});
}
function documentHtml(inv:DemoInvoice,all:DemoInvoice[]){
  const original=all.find(x=>x.id===inv.source);
  const a4=inv.type==='F'||(inv.type==='R'&&original?.type==='F');
  const sign=inv.type==='R'?-1:1;
  const rows=inv.lines.map(l=>'<tr><td>'+esc(l.label)+'</td><td>'+l.qty+'</td><td>'+esc(euro(sign*l.grossUnit))+'</td><td>'+esc(euro(sign*l.grossUnit*l.qty))+'</td></tr>').join('');
  const totals=inv.taxGroups.map(t=>'<tr><td>Base '+t.rate+'%</td><td>'+esc(euro(t.base))+'</td></tr><tr><td>IVA '+t.rate+'%</td><td>'+esc(euro(t.tax))+'</td></tr>').join('');
  return '<!doctype html><html lang="es"><meta charset="utf-8"><title>'+esc(inv.number)+'</title><style>@page{size:'+(a4?'A4':'80mm auto')+';margin:5mm}body{font:'+ (a4?'15px':'12px')+' system-ui,sans-serif;color:#222;max-width:'+(a4?'180mm':'72mm')+';margin:0 auto;padding:2mm}h1{text-align:center;font:700 24px Georgia,serif}h2{font-size:14px}aside{font-weight:bold;border:2px solid #222;padding:5px;text-align:center}table{width:100%;border-collapse:collapse;table-layout:auto;margin:8px 0}th,td{text-align:right;border-bottom:1px solid #ccc;padding:4px 2px;overflow-wrap:anywhere}td:first-child,th:first-child{text-align:left}p{margin:5px 0}.total{font-weight:bold;font-size:15px}</style><h1>L’Studio Ana</h1><aside>PRUEBA · SIN VALIDEZ FISCAL</aside><h2>'+esc(demoTypes[inv.type])+' · '+esc(inv.number)+'</h2><p>Fecha simulada: '+esc(fmtDate(inv.date))+'</p><p>Emisor ficticio · sin NIF válido</p>'+(inv.type==='F'?'<p>Cliente ficticio · domicilio y NIF no válidos</p>':'')+(original?'<p>Rectifica: '+esc(original.number)+'</p>':'')+'<table><thead><tr><th>Concepto</th><th>Ud.</th><th>PVP</th><th>Importe</th></tr></thead><tbody>'+rows+'</tbody></table><table>'+totals+'<tr class="total"><td>Total</td><td>'+esc(euro(inv.total))+'</td></tr><tr><td>Anticipo simulado</td><td>'+esc(euro(inv.advance))+'</td></tr><tr><td>'+ (inv.type==='R'?'Reembolso simulado del saldo':'Cobro simulado del saldo')+'</td><td>'+esc(euro(inv.due))+'</td></tr></table><p>'+esc(demoMethods[inv.method])+'</p><p>Sin cobro real, sin QR fiscal y sin envío a Hacienda. No usar como factura ni justificante de pago.</p></html>';
}
function download(name:string,data:string,type:string){
  const u=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(u),1000);
}
function initialHistory(){try{return {docs:readDemoHistory(localStorage.getItem(key)),error:''};}catch{return {docs:[] as DemoInvoice[],error:'No se pudo recuperar el historial de prueba. Puedes reiniciarlo desde este apartado.'};}}
export default function CashBillingLab({onExit}:{onExit:()=>void}){
  const [initial]=useState(initialHistory);
  const [history,setHistory]=useState<DemoInvoice[]>(initial.docs);
  const [storageError,setStorageError]=useState(initial.error);
  const [lines,setLines]=useState<Draft[]>(()=>[newLine()]);
  const [type,setType]=useState<'S'|'F'>('S');
  const [date,setDate]=useState('2027-01-01');
  const [method,setMethod]=useState<Method>('card');
  const [advance,setAdvance]=useState('0');
  const [selected,setSelected]=useState<string>();
  const [message,setMessage]=useState('');
  const busy=useRef(false);
  const invoice=history.find(i=>i.id===selected);
  let total:ReturnType<typeof summarize>|undefined;
  try{total=summarize(parseLines(lines));}catch{/* draft incomplete */}
  const advanceCents=parseDemoMoney(advance);
  const valid=!!total&&advanceCents!==null&&advanceCents<=total.total;
  function patch(id:string,change:Partial<Draft>){setLines(prev=>prev.map(l=>l.id===id?{...l,...change}:l));setMessage('');}
  function currentHistory(){return readDemoHistory(localStorage.getItem(key));}
  function save(list:DemoInvoice[]){localStorage.setItem(key,JSON.stringify(list));setHistory(list);}
  function issue(){
    if(busy.current||storageError)return;busy.current=true;
    try{
      const latest=currentHistory();
      const doc=issueDemo(latest,{id:crypto.randomUUID(),type,date,lines:parseLines(lines),advance:advanceCents??-1,method});
      if(!window.confirm('Registrar solo esta factura de prueba por '+euro(doc.total)+'? No se realizará un cobro real.'))return;
      save([...latest,doc]);setSelected(doc.id);setLines([newLine()]);setAdvance('0');setMessage('Factura de prueba registrada. No se ha cobrado dinero.');
    }catch(e){setMessage(e instanceof Error?e.message:'No se pudo registrar la prueba.');}finally{busy.current=false;}
  }
  function rectify(doc:DemoInvoice){
    if(busy.current||storageError)return;busy.current=true;
    try{if(!window.confirm('Simular una rectificación total de '+doc.number+'? No se devolverá dinero.'))return;
      const latest=currentHistory(),r=rectifyDemo(latest,doc.id,crypto.randomUUID(),date>doc.date?date:doc.date);save([...latest,r]);setSelected(r.id);setMessage('Rectificación de prueba registrada. La factura original se conserva.');
    }catch(e){setMessage(e instanceof Error?e.message:'No se pudo rectificar.');}finally{busy.current=false;}
  }
  function reset(){
    if(!window.confirm('¿Borrar solo el historial ficticio de este navegador?'))return;
    try{localStorage.removeItem(key);setHistory([]);setSelected(undefined);setStorageError('');setMessage('Historial de pruebas reiniciado.');}catch{setMessage('No se pudo borrar el historial de prueba.');}
  }
  function print(doc:DemoInvoice){
    const w=window.open('','_blank');if(!w){setMessage('El navegador ha bloqueado la impresión. Descarga el documento y ábrelo.');return;}
    w.opener=null;w.document.open();w.document.write(documentHtml(doc,history));w.document.close();w.focus();w.print();
  }
  function csv(){
    const cell=(value:string)=>'"'+value.replace(/"/g,'""')+'"';
    const rows=[['SIMULACION','Número','Fecha','Tipo','Base','IVA','Total','Anticipo','Saldo','Pago','Rectifica'],...history.map(x=>['SIN VALIDEZ FISCAL',x.number,x.date,demoTypes[x.type],...( [x.base,x.tax,x.total,x.advance,x.due].map(n=>(n/100).toFixed(2).replace('.',','))),demoMethods[x.method],history.find(r=>r.id===x.source)?.number||''])];
    download('DEMO-facturas-2027.csv','\uFEFF'+rows.map(r=>r.map(cell).join(';')).join('\r\n'),'text/csv;charset=utf-8');
  }
  return <section className="cash-register" aria-label="Facturación de prueba 2027">
    <section className="cash-card cash-practice-banner"><div><h2>Facturación de prueba · 2027</h2><p>Simulación local. Caja real, Dunasoft y VERI*FACTU no se modifican.</p><small>No introduzcas DNI, nombres ni otros datos reales.</small></div><button type="button" onClick={onExit}><ArrowLeft size={16}/> Volver a Caja</button></section>
    <section className="cash-card" style={{display:'grid',gap:12}}>
      <div className="cash-actions"><button type="button" onClick={()=>{setLines(example.map(l=>({...l,id:crypto.randomUUID()})));setAdvance('0');setType('S');setMethod('card');setMessage('Ejemplo de 247,90 € cargado.');}}>Cargar ejemplo</button></div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:10}}>
        <label className="cash-field">Tipo<select value={type} onChange={e=>setType(e.target.value==='F'?'F':'S')}><option value="S">Simplificada (ticket)</option><option value="F">Completa (datos ficticios)</option></select></label>
        <label className="cash-field">Fecha de prueba<input type="date" min="2027-01-01" max="2027-12-31" value={date} onChange={e=>setDate(e.target.value)}/></label>
      </div>
      <h3>Servicios y productos</h3>
      {lines.map((l,i)=><div key={l.id} style={{border:'1px solid #67543C',padding:10,borderRadius:8,display:'grid',gap:7}}>
        <div style={{display:'flex',gap:8,alignItems:'end'}}><label className="cash-field" style={{flex:1}}>Concepto {i+1}<input maxLength={120} value={l.label} placeholder="Servicio o producto ficticio" onChange={e=>patch(l.id,{label:e.target.value})}/></label><button type="button" disabled={lines.length===1} title="Quitar concepto" aria-label={'Quitar concepto '+(i+1)} onClick={()=>setLines(p=>p.filter(x=>x.id!==l.id))}><Trash2 size={16}/></button></div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(100px,1fr))',gap:8}}>
          <label className="cash-field">Categoría<select value={l.kind} onChange={e=>patch(l.id,{kind:e.target.value==='product'?'product':'service'})}><option value="service">Servicio</option><option value="product">Producto</option></select></label>
          <label className="cash-field">Unidades<input type="number" inputMode="numeric" min="1" max="99" value={l.qty} onChange={e=>patch(l.id,{qty:e.target.value})}/></label>
          <label className="cash-field">PVP (€)<input inputMode="decimal" value={l.price} onChange={e=>patch(l.id,{price:e.target.value})}/></label>
          <label className="cash-field">IVA de prueba<select value={l.rate} onChange={e=>patch(l.id,{rate:Number(e.target.value) as Rate})}><option>21</option><option>10</option><option>4</option></select></label>
        </div>
      </div>)}
      <div className="cash-actions"><button type="button" disabled={lines.length>=30} onClick={()=>setLines(l=>[...l,newLine()])}><Plus size={16}/> Añadir concepto</button></div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:8}}>
        <label className="cash-field">Anticipo ya cobrado (simulado €)<input inputMode="decimal" value={advance} onChange={e=>setAdvance(e.target.value)}/></label>
        <label className="cash-field">Método del saldo<select value={method} onChange={e=>setMethod(e.target.value as Method)}>{methods.map(m=><option key={m} value={m}>{demoMethods[m]}</option>)}</select></label>
      </div>
      <small>El anticipo de prueba solo reduce el saldo a cobrar; el tratamiento fiscal y las facturas de anticipo se validarán antes de activar la facturación real.</small>
      {total&&<dl className="cash-summary">{total.taxGroups.map(t=><div key={t.rate}><dt>Base {t.rate}% · IVA {euro(t.tax)}</dt><dd>{euro(t.base)}</dd></div>)}<div><dt>Total</dt><dd>{euro(total.total)}</dd></div>{advanceCents!==null&&advanceCents<=total.total&&<div><dt>Saldo a cobrar ahora</dt><dd><strong>{euro(total.total-advanceCents)}</strong></dd></div>}</dl>}
      <button className="cash-primary" type="button" disabled={!valid||!!storageError} onClick={issue}><Receipt size={17}/> Registrar cobro y factura de prueba</button>
      {storageError&&<p role="alert">{storageError}</p>}{message&&<p role="status">{message}</p>}
    </section>
    <section className="cash-card">
      <div className="cash-section-heading"><h3>Historial de facturas de prueba</h3><span>{history.length}</span></div>
      <p className="cash-pos-note">Solo en este navegador: series DEMO-S, DEMO-F y DEMO-R. No hay numeración fiscal real.</p>
      <div className="cash-actions"><button type="button" disabled={!history.length} onClick={csv}><Download size={15}/> Exportar CSV</button><button type="button" disabled={!history.length&&!storageError} onClick={reset}>Reiniciar pruebas</button></div>
      {history.length===0&&<p>Sin facturas de prueba.</p>}
      <ul className="cash-movements">{[...history].reverse().map(doc=><li key={doc.id}><div className="cash-movement-line"><div className="cash-movement-info"><strong>{doc.number}</strong><small>{demoTypes[doc.type]} · {fmtDate(doc.date)}{history.some(x=>x.source===doc.id)?' · Rectificada':''}</small></div><strong>{euro(doc.total)}</strong></div><div className="cash-actions"><button type="button" onClick={()=>{setSelected(doc.id);setMessage('');}}>Ver documento</button>{doc.type!=='R'&&!history.some(x=>x.source===doc.id)&&<button type="button" onClick={()=>rectify(doc)}>Simular devolución total</button>}</div></li>)}</ul>
      {invoice&&<div className="cash-card" style={{marginTop:12}}><strong style={{color:'#E4C687'}}>PRUEBA · SIN VALIDEZ FISCAL</strong><h3>{invoice.number}</h3><p>{demoTypes[invoice.type]} · {fmtDate(invoice.date)}</p>{invoice.lines.map((l,i)=><p key={i}>{l.qty} × {l.label} — {euro(l.qty*l.grossUnit*(invoice.type==='R'?-1:1))}</p>)}<dl className="cash-summary"><div><dt>Base</dt><dd>{euro(invoice.base)}</dd></div><div><dt>IVA</dt><dd>{euro(invoice.tax)}</dd></div><div><dt>Total</dt><dd>{euro(invoice.total)}</dd></div><div><dt>Anticipo simulado</dt><dd>{euro(invoice.advance)}</dd></div><div><dt>{invoice.type==='R'?'Reembolso del saldo':'Cobro del saldo'}</dt><dd>{euro(invoice.due)}</dd></div></dl><div className="cash-actions"><button type="button" onClick={()=>print(invoice)}><Printer size={15}/> Imprimir / guardar PDF</button><button type="button" onClick={()=>download(invoice.number+'-sin-validez-fiscal.html',documentHtml(invoice,history),'text/html;charset=utf-8')}><Download size={15}/> Descargar muestra</button><button type="button" onClick={()=>setSelected(undefined)}>Cerrar</button></div></div>}
    </section>
  </section>;
}
