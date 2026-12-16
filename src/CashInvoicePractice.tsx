import { useState } from 'react';
import { Receipt, Download } from 'lucide-react';

type Sale = { ticket_number?: number | null; description: string; amount_cents: number; recorded_at: string; method: 'cash'|'card'|'bizum' };
type Vat = '21'|'10'|'4';
const format = (n: number) => new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n/100);
const date = (d: string) => new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'}).format(new Date(d));
const payments = {cash:'Efectivo',card:'Tarjeta (datáfono)',bizum:'Bizum'};
const htmlEntities: Record<string,string> = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const html = (s: string) => s.replace(/[&<>"']/g,c=>htmlEntities[c] || c);

export function calculateDemoInvoice(total: number, rate: Vat) {
  if (!Number.isSafeInteger(total) || total < 1 || !['21','10','4'].includes(rate)) throw Error('Importe o IVA de prueba no válido.');
  const base = Math.round(total*100/(100+Number(rate)));
  return {base,vat:total-base,total};
}

export default function CashInvoicePractice({sale,initialVat}:{sale:Sale;initialVat:Vat}) {
  const [open,setOpen]=useState(false);
  const [rate,setRate]=useState<Vat>(initialVat);
  const [type,setType]=useState<'simplified'|'complete'>('simplified');
  const valid=Number.isSafeInteger(sale.amount_cents)&&sale.amount_cents>0;
  if(!valid)return null;
  const amounts=calculateDemoInvoice(sale.amount_cents,rate);
  const number='DEMO-'+String(sale.ticket_number??0).padStart(4,'0');
  const title=type==='simplified'?'Factura simplificada de prueba':'Factura completa de prueba';
  function download(){
    const rows=[['Documento',number],['Fecha',date(sale.recorded_at)],['Emisor','L’Studio Ana · datos ficticios'],['Destinatario',type==='complete'?'Cliente de prueba · sin NIF válido':'Venta de prueba'],['Concepto',sale.description],['Pago simulado',payments[sale.method]],['Base de prueba',format(amounts.base)],['IVA de prueba ('+rate+' %)',format(amounts.vat)],['Total de prueba',format(amounts.total)]];
    const page='<!doctype html><html lang="es"><meta charset="utf-8"><title>'+html(title)+'</title><style>body{font:16px system-ui;max-width:660px;margin:40px auto;padding:20px;color:#29231f}h1{font-size:25px}aside{border:3px solid #9a5524;padding:12px;font-weight:bold;color:#9a5524}table{width:100%;border-collapse:collapse;margin:24px 0}td,th{padding:10px;border-bottom:1px solid #ddd;text-align:left}th{width:40%}@media print{aside{border:3px solid #000;color:#000}}</style><aside>SIMULACIÓN · SIN VALIDEZ FISCAL · NO ENVIADA A VERI*FACTU</aside><h1>'+html(title)+'</h1><table>'+rows.map(([k,v])=>'<tr><th>'+html(k)+'</th><td>'+html(v)+'</td></tr>').join('')+'</table><p>Documento ficticio. No certifica un cobro real. Sin QR fiscal, sin registro de facturación y sin envío a la AEAT.</p></html>';
    const url=URL.createObjectURL(new Blob([page],{type:'text/html;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=number+'-sin-validez-fiscal.html';document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <section style={{marginTop:8}}>
    <div className="cash-actions"><button type="button" aria-expanded={open} onClick={()=>setOpen(!open)}><Receipt size={15} aria-hidden="true"/>{open?'Cerrar factura de prueba':'Factura de prueba'}</button></div>
    {open&&<div className="cash-card" style={{marginTop:10,display:'grid',gap:10}}>
      <strong role="status" style={{color:'#E4C687'}}>SIMULACIÓN · SIN VALIDEZ FISCAL</strong>
      <label className="cash-field">Tipo de factura<select value={type} onChange={e=>setType(e.target.value==='complete'?'complete':'simplified')}><option value="simplified">Simplificada de prueba</option><option value="complete">Completa de prueba</option></select></label>
      <label className="cash-field">IVA de prueba<select value={rate} onChange={e=>setRate(e.target.value as Vat)}><option value="21">21 %</option><option value="10">10 %</option><option value="4">4 %</option></select></label>
      <h3>{title} · {number}</h3>
      <p>L’Studio Ana · emisor de ejemplo<br/> {date(sale.recorded_at)}</p>
      {type==='complete'&&<p>Cliente de prueba · sin NIF válido</p>}
      <p>{sale.description} · {payments[sale.method]}</p>
      <dl className="cash-summary"><div><dt>Base imponible de prueba</dt><dd>{format(amounts.base)}</dd></div><div><dt>IVA ({rate} %)</dt><dd>{format(amounts.vat)}</dd></div><div><dt>Total de prueba</dt><dd><strong>{format(amounts.total)}</strong></dd></div></dl>
      <button className="cash-primary" type="button" onClick={download}><Download size={15} aria-hidden="true"/> Descargar muestra</button>
      <small>VERI*FACTU pendiente de conexión. No modifica la caja real, no consume facturas del proveedor y no envía datos.</small>
    </div>}
  </section>;
}
