// lst-billing-portrait-v1
import { useRef, useState } from 'react';
import VerifactiTestConnection from './VerifactiTestConnection'; // lst-verifacti-test-v1
import BillingFiscalSetup from './BillingFiscalSetup'; // lst-billing-fiscal-setup-v1
import { downloadDemoInvoicePdf, printDemoInvoiceHtml, prepareDemoLogo } from './cashBillingPrint';
import type { DemoPrintLogo } from './cashBillingPrint'; // lst-billing-logo-compact-v1 // lst-billing-print-v1
import CashBillingCatalog from './CashBillingCatalog'; // lst-billing-compact-v1
import type { BillingCatalogItem } from './CashBillingCatalog';
import type { CashQuickService } from './cashQuickServices';
import './cash-billing-compact.css';
import './cash-billing-pos.css'; // lst-billing-pos-v1
import { cashQuickReferenceCents } from './cashQuickServices'; // lst-practice-reference-v1
import { ArrowLeft, Download, Plus, Minus, Pencil, Printer, Receipt, Trash2 } from 'lucide-react';
import { demoMethods, demoTypes, issueDemo, parseDemoMoney, readDemoHistory, rectifyDemo, summarize } from './cashBillingLab';
import type { DemoInvoice, Line, Method, Rate } from './cashBillingLab';

const key='lst.billing.demo.2027.v1';
const euro=(n:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n/100);
const fmtDate=(s:string)=>s.split('-').reverse().join('/');
const escapes:Record<string,string>={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const esc=(x:string)=>x.replace(/[&<>"']/g,c=>escapes[c]);
const methods=['card','cash','bizum'] as const;
type Draft = {id:string;catalogId?:string;label:string;kind:Line['kind'];qty:string;price:string;rate:Rate};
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
function documentHtml(inv:DemoInvoice,all:DemoInvoice[],logo?:DemoPrintLogo){
  const original=all.find(x=>x.id===inv.source);
  const a4=inv.type==='F'||(inv.type==='R'&&original?.type==='F');
  const sign=inv.type==='R'?-1:1;
  const rows=inv.lines.map(l=>'<tr><td>'+esc(l.label)+'</td><td>'+l.qty+'</td><td>'+esc(euro(sign*l.grossUnit))+'</td><td>'+esc(euro(sign*l.grossUnit*l.qty))+'</td></tr>').join('');
  const totals=inv.taxGroups.map(t=>'<tr><td>Base '+t.rate+'%</td><td>'+esc(euro(t.base))+'</td></tr><tr><td>IVA '+t.rate+'%</td><td>'+esc(euro(t.tax))+'</td></tr>').join('');
  return '<!doctype html><html lang="es"><meta charset="utf-8"><title>'+esc(inv.number)+'</title><style>@page{size:'+(a4?'A4 portrait':'portrait')+';margin:3mm}body{font:'+ (a4?'15px':'12px')+' system-ui,sans-serif;color:#222;max-width:'+(a4?'180mm':'72mm')+';margin:0 auto;padding:0}h1{text-align:center;font:700 18px Georgia,serif;margin:0 0 3px}.lst-ticket-logo{text-align:center;margin:0 0 3px}.lst-ticket-logo img{max-width:36mm;max-height:12mm;object-fit:contain}h2{font-size:13px;margin:4px 0}aside{font-size:10px;font-weight:bold;border:1px solid #222;padding:2px;text-align:center}table{width:100%;border-collapse:collapse;table-layout:auto;margin:4px 0}th,td{text-align:right;border-bottom:1px solid #ccc;padding:2px 2px;overflow-wrap:anywhere}td:first-child,th:first-child{text-align:left}.lst-ticket-lines{table-layout:fixed}.lst-ticket-lines th:nth-child(1){width:43%}.lst-ticket-lines th:nth-child(2){width:9%}.lst-ticket-lines th:nth-child(3),.lst-ticket-lines th:nth-child(4){width:24%}.lst-ticket-lines th:not(:first-child),.lst-ticket-lines td:not(:first-child){white-space:nowrap;overflow-wrap:normal;word-break:normal;font-size:0.92em}p{margin:2px 0}.total{font-weight:bold;font-size:15px}</style>'+(logo?'<div class="lst-ticket-logo"><img src="'+esc(logo.dataUrl)+'" alt="L’Studio Ana"></div>':'<h1>L’Studio Ana</h1>')+'<aside>PRUEBA · SIN VALIDEZ FISCAL</aside><h2>'+esc(demoTypes[inv.type])+' · '+esc(inv.number)+'</h2><p>Fecha simulada: '+esc(fmtDate(inv.date))+'</p>'+(a4?'<p>Emisor ficticio · sin NIF válido</p>':'')+(inv.type==='F'?'<p>Cliente ficticio · domicilio y NIF no válidos</p>':'')+(original?'<p>Rectifica: '+esc(original.number)+'</p>':'')+'<table class="lst-ticket-lines"><thead><tr><th>Concepto</th><th>Ud.</th><th>PVP</th><th>Importe</th></tr></thead><tbody>'+rows+'</tbody></table><table>'+totals+'<tr class="total"><td>Total</td><td>'+esc(euro(inv.total))+'</td></tr>'+(inv.advance!==0?'<tr><td>Anticipo simulado</td><td>'+esc(euro(inv.advance))+'</td></tr><tr><td>'+ (inv.type==='R'?'Reembolso del saldo':'Cobro del saldo')+'</td><td>'+esc(euro(inv.due))+'</td></tr>':'')+'</table><p>'+ (inv.type==='R'?'Devolución: ':'Pago: ')+esc(demoMethods[inv.method])+'</p><p>Simulación · sin cobro real ni envío a Hacienda.</p></html>';
}
function download(name:string,data:string,type:string){
  const u=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(u),1000);
}
function initialHistory(){try{return {docs:readDemoHistory(localStorage.getItem(key)),error:''};}catch{return {docs:[] as DemoInvoice[],error:'No se pudo recuperar el historial de prueba. Puedes reiniciarlo desde este apartado.'};}}
export default function CashBillingLab({onExit,services=[],receiptLogo=""}:{onExit:()=>void;services?:CashQuickService[];receiptLogo?:string}){
  const [initial]=useState(initialHistory);
  const [history,setHistory]=useState<DemoInvoice[]>(initial.docs);
  const [storageError,setStorageError]=useState(initial.error);
  const [lines,setLines]=useState<Draft[]>([]);
  const [editing,setEditing]=useState<string>();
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
  function addCatalog(item:BillingCatalogItem){
    const price=item.priceCents===null?'':(item.priceCents/100).toFixed(2).replace('.',',');
    const id=crypto.randomUUID();
    setLines(prev=>{
      const existing=price?prev.find(l=>l.catalogId===item.id&&l.kind===item.kind&&l.price===price&&l.label===item.label&&l.rate===21&&Number(l.qty)<99):undefined;
      if(existing)return prev.map(l=>l.id===existing.id?{...l,qty:String(Number(l.qty)+1)}:l);
      if(prev.length>=30)return prev;
      return [...prev,{id,catalogId:item.id,label:item.label,kind:item.kind,qty:'1',price,rate:21}];
    });
    if(!price)setEditing(id);
    setMessage(item.priceCents===null?'Confirma el precio acordado.':'');
  }
  function manual(){if(lines.length>=30)return;const l=newLine();setLines(p=>[...p,l]);setEditing(l.id);}
  function changeQty(id:string,delta:number){setLines(prev=>prev.map(l=>l.id===id?{...l,qty:String(Math.min(99,Math.max(1,(Number(l.qty)||1)+delta)))}:l));}
  function currentHistory(){return readDemoHistory(localStorage.getItem(key));}
  function save(list:DemoInvoice[]){localStorage.setItem(key,JSON.stringify(list));setHistory(list);}
  function issue(){
    if(busy.current||storageError)return;busy.current=true;
    try{
      const latest=currentHistory();
      const doc=issueDemo(latest,{id:crypto.randomUUID(),type,date,lines:parseLines(lines),advance:advanceCents??-1,method});
      if(!window.confirm('Registrar solo esta factura de prueba por '+euro(doc.total)+'? No se realizará un cobro real.'))return;
      save([...latest,doc]);setSelected(doc.id);setLines([]);setEditing(undefined);setAdvance('0');setMessage('Factura de prueba registrada. No se ha cobrado dinero.');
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
  async function print(doc:DemoInvoice){
    try{const logo=await prepareDemoLogo(receiptLogo);await printDemoInvoiceHtml(documentHtml(doc,history,logo));setMessage('Si el diálogo de impresión no aparece, utiliza Descargar PDF y abre el archivo para imprimirlo.');}
    catch{setMessage('El navegador bloqueó la impresión. Utiliza Descargar PDF y abre el archivo para imprimirlo.');}
  }
  async function downloadPdf(doc:DemoInvoice){
    try{const logo=await prepareDemoLogo(receiptLogo);downloadDemoInvoicePdf(doc,history,logo);}
    catch{setMessage('No se pudo descargar el PDF. Revisa los permisos de descarga del navegador.');}
  }
  function csv(){
    const cell=(value:string)=>'"'+value.replace(/"/g,'""')+'"';
    const rows=[['SIMULACION','Número','Fecha','Tipo','Base','IVA','Total','Anticipo','Saldo','Pago','Rectifica'],...history.map(x=>['SIN VALIDEZ FISCAL',x.number,x.date,demoTypes[x.type],...( [x.base,x.tax,x.total,x.advance,x.due].map(n=>(n/100).toFixed(2).replace('.',','))),demoMethods[x.method],history.find(r=>r.id===x.source)?.number||''])];
    download('DEMO-facturas-2027.csv','\uFEFF'+rows.map(r=>r.map(cell).join(';')).join('\r\n'),'text/csv;charset=utf-8');
  }
  return <section className="cash-register" aria-label="Facturación de prueba 2027">
    <section className="cash-card cash-practice-banner"><div><h2>Facturación de prueba · 2027</h2><p>Simulación local. Caja real, Dunasoft y VERI*FACTU no se modifican.</p><small>No introduzcas DNI, nombres ni otros datos reales.</small></div><button type="button" onClick={onExit}><ArrowLeft size={16}/> Volver a Caja</button></section>
    <VerifactiTestConnection/>
    <BillingFiscalSetup/>
    <section className="cash-card lst-pos-layout">
      <div className="lst-pos-mobile-total" aria-live="polite"><strong>{total?euro(total.total):lines.length?'Precio pendiente':'0,00 €'}</strong><span>{lines.length} conceptos</span><button type="button" onClick={()=>document.getElementById('lst-pos-ticket-live')?.scrollIntoView({behavior:'smooth',block:'start'})}>Ver ticket</button></div>
      <div className="lst-pos-catalog"><CashBillingCatalog services={services.map(service=>({...service,priceCents:cashQuickReferenceCents(service),variants:service.variants.map(variant=>({...variant,priceCents:cashQuickReferenceCents(variant)}))}))} disabled={lines.length>=30} onAdd={addCatalog}/></div>
      <div className="lst-pos-ticket" id="lst-pos-ticket-live" aria-label="Ticket en curso">
      <div className="cash-section-heading"><h3>Ticket de prueba</h3><span>{lines.length} conceptos</span></div>
      {!lines.length&&<p className="cash-pos-note">Toca un servicio o producto para añadirlo.</p>}
      <ul className="lst-bill-cart">
      {lines.map(l=>{const price=parseDemoMoney(l.price);return <li key={l.id}>
        <div className="lst-bill-cart-row">
          <div className="lst-bill-cart-name"><strong>{l.label||'Concepto manual'}</strong><small>{price===null?'Precio pendiente':euro(price)+' / ud.'}</small></div>
          <div className="lst-bill-cart-actions">
            <button type="button" aria-label={'Reducir unidades de '+l.label} disabled={Number(l.qty)<=1} onClick={()=>changeQty(l.id,-1)}><Minus size={14}/></button><span>{l.qty}</span><button type="button" aria-label={'Aumentar unidades de '+l.label} disabled={Number(l.qty)>=99} onClick={()=>changeQty(l.id,1)}><Plus size={14}/></button>
            <button type="button" title="Editar" aria-label={'Editar '+l.label} onClick={()=>setEditing(editing===l.id?undefined:l.id)}><Pencil size={14}/></button>
            <button type="button" title="Quitar" aria-label={'Quitar '+l.label} onClick={()=>{setLines(p=>p.filter(x=>x.id!==l.id));if(editing===l.id)setEditing(undefined);}}><Trash2 size={14}/></button>
          </div>
          <span className="lst-bill-cart-total">{price===null?'—':euro(price*(Number(l.qty)||0))}</span>
        </div>
        {editing===l.id&&<div className="lst-bill-edit">
          <label className="cash-field">Concepto<input maxLength={240} value={l.label} onChange={e=>patch(l.id,{label:e.target.value})}/></label>
          <label className="cash-field">Tipo<select value={l.kind} onChange={e=>patch(l.id,{kind:e.target.value==='product'?'product':'service'})}><option value="service">Servicio</option><option value="product">Producto</option></select></label>
          <label className="cash-field">PVP (€)<input inputMode="decimal" value={l.price} onChange={e=>patch(l.id,{price:e.target.value})}/></label>
          <label className="cash-field">IVA<select value={l.rate} onChange={e=>patch(l.id,{rate:Number(e.target.value) as Rate})}><option>21</option><option>10</option><option>4</option></select></label>
          <button type="button" onClick={()=>setEditing(undefined)}>Listo</button>
        </div>}
      </li>})}
      </ul>
      <div className="cash-actions"><button type="button" disabled={lines.length>=30} onClick={manual}><Plus size={15}/> Manual</button>{!!lines.length&&<button type="button" onClick={()=>{if(window.confirm('¿Vaciar solo el ticket de prueba?')){setLines([]);setEditing(undefined);setAdvance('0');}}}>Vaciar ticket</button>}</div>
      <details className="lst-bill-options"><summary>Opciones de factura y anticipo</summary>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:8}}>
          <label className="cash-field">Tipo<select value={type} onChange={e=>setType(e.target.value==='F'?'F':'S')}><option value="S">Simplificada</option><option value="F">Completa de prueba</option></select></label>
          <label className="cash-field">Fecha de prueba<input type="date" min="2027-01-01" max="2027-12-31" value={date} onChange={e=>setDate(e.target.value)}/></label>
          <label className="cash-field">Anticipo simulado (€)<input inputMode="decimal" value={advance} onChange={e=>setAdvance(e.target.value)}/></label>
          <button type="button" onClick={()=>{if(lines.length&&!window.confirm('¿Sustituir el ticket de prueba por el ejemplo?'))return;setLines(example.map(l=>({...l,id:crypto.randomUUID()})));setEditing(undefined);setAdvance('0');setType('S');setMethod('card');}}>Cargar ejemplo</button>
        </div>
      </details>
      <div className="lst-bill-tabs" aria-label="Método de pago simulado">{methods.map(m=><button key={m} type="button" aria-pressed={method===m} onClick={()=>setMethod(m)}>{m==='card'?'Tarjeta':demoMethods[m]}</button>)}</div>
      {advanceCents!==null&&advanceCents>0&&<small>Anticipo simulado: solo reduce el saldo. Su tratamiento fiscal se validará antes de activar facturas reales.</small>}
      {total&&<dl className="cash-summary">{total.taxGroups.map(t=><div key={t.rate}><dt>Base {t.rate}% · IVA {euro(t.tax)}</dt><dd>{euro(t.base)}</dd></div>)}<div><dt>Total</dt><dd>{euro(total.total)}</dd></div>{advanceCents!==null&&advanceCents<=total.total&&<div><dt>Saldo a cobrar ahora</dt><dd><strong>{euro(total.total-advanceCents)}</strong></dd></div>}</dl>}
      <button className="cash-primary" type="button" disabled={!valid||!!storageError} onClick={issue}><Receipt size={17}/> Cobrar de prueba</button>
      {!total&&<dl className="cash-summary"><div><dt>Total de prueba</dt><dd>{lines.length?'Pendiente':'0,00 €'}</dd></div></dl>}
      {storageError&&<p role="alert">{storageError}</p>}{message&&<p role="status">{message}</p>}
      {invoice&&<div className="lst-pos-last"><small>Documento de prueba · {invoice.number}</small><div className="cash-actions"><button type="button" onClick={()=>print(invoice)}><Printer size={15}/> Imprimir</button><button type="button" onClick={()=>downloadPdf(invoice)}><Download size={15}/> PDF</button></div></div>}
      </div>
    </section>
    <section className="cash-card">
      <div className="cash-section-heading"><h3>Historial de facturas de prueba</h3><span>{history.length}</span></div>
      <p className="cash-pos-note">Solo en este navegador: series DEMO-S, DEMO-F y DEMO-R. No hay numeración fiscal real.</p>
      <div className="cash-actions"><button type="button" disabled={!history.length} onClick={csv}><Download size={15}/> Exportar CSV</button><button type="button" disabled={!history.length&&!storageError} onClick={reset}>Reiniciar pruebas</button></div>
      {history.length===0&&<p>Sin facturas de prueba.</p>}
      <ul className="cash-movements">{[...history].reverse().map(doc=><li key={doc.id}><div className="cash-movement-line"><div className="cash-movement-info"><strong>{doc.number}</strong><small>{demoTypes[doc.type]} · {fmtDate(doc.date)}{history.some(x=>x.source===doc.id)?' · Rectificada':''}</small></div><strong>{euro(doc.total)}</strong></div><div className="cash-actions"><button type="button" onClick={()=>{setSelected(doc.id);setMessage('');}}>Ver documento</button>{doc.type!=='R'&&!history.some(x=>x.source===doc.id)&&<button type="button" onClick={()=>rectify(doc)}>Simular devolución total</button>}</div></li>)}</ul>
      {invoice&&<div className="cash-card" style={{marginTop:12}}><strong style={{color:'#E4C687'}}>PRUEBA · SIN VALIDEZ FISCAL</strong><h3>{invoice.number}</h3><p>{demoTypes[invoice.type]} · {fmtDate(invoice.date)}</p>{invoice.lines.map((l,i)=><p key={i}>{l.qty} × {l.label} — {euro(l.qty*l.grossUnit*(invoice.type==='R'?-1:1))}</p>)}<dl className="cash-summary"><div><dt>Base</dt><dd>{euro(invoice.base)}</dd></div><div><dt>IVA</dt><dd>{euro(invoice.tax)}</dd></div><div><dt>Total</dt><dd>{euro(invoice.total)}</dd></div><div><dt>Anticipo simulado</dt><dd>{euro(invoice.advance)}</dd></div><div><dt>{invoice.type==='R'?'Reembolso del saldo':'Cobro del saldo'}</dt><dd>{euro(invoice.due)}</dd></div></dl><div className="cash-actions"><button type="button" onClick={()=>print(invoice)}><Printer size={15}/> Imprimir</button><button type="button" onClick={()=>downloadPdf(invoice)}><Download size={15}/> Descargar PDF</button><button type="button" onClick={()=>setSelected(undefined)}>Cerrar</button></div>{message&&<p role="status" className="cash-pos-note">{message}</p>}<small>Si el navegador no abre la impresión, descarga el PDF, ábrelo e imprime desde el lector.</small></div>}
    </section>
  </section>;
}
