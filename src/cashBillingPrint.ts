import type { DemoInvoice } from './cashBillingLab';

const euro=(n:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n/100).replace(/[\u00a0\u202f]/g,' ');
const fmtDate=(s:string)=>s.split('-').reverse().join('/');
const types={S:'Simplificada',F:'Completa',R:'Rectificativa total'};
const methods={card:'Tarjeta (datáfono)',cash:'Efectivo',bizum:'Bizum'};
const special:Record<string,number>={'€':128,'’':146,'‘':145,'“':147,'”':148,'–':150,'—':151,'…':133,'•':149,'Œ':140,'œ':156,'Š':138,'š':154,'Ÿ':159,'Ž':142,'ž':158};
function winAnsi(s:string){
  return Array.from(s.normalize('NFC').replace(/[\t\r\n]/g,' ')).map(c=>{
    const n=c.charCodeAt(0);
    if(n>=32&&n<=126||n>=160&&n<=255)return n;
    return special[c]??63;
  });
}
function hex(s:string){return winAnsi(s).map(n=>n.toString(16).padStart(2,'0')).join('');}
// Helvetica widths, conservative for unsupported glyphs. Digits and currency remain aligned.
function textWidth(s:string,size:number,bold=false){
  return Array.from(s).reduce((sum,c)=>{
    if(c===' '||c==='.'||c===','||c===':'||c===';')return sum+(bold?0.31:0.28);
    if('ilI!|'.includes(c))return sum+0.28;
    if('mwMW@'.includes(c))return sum+0.88;
    if(/[0-9€]/.test(c))return sum+0.56;
    if(/[A-ZÁÉÍÓÚÑ]/.test(c))return sum+0.70;
    return sum+(bold?0.58:0.55);
  },0)*size;
}
function wrap(s:string,width:number,size:number){
  const words=s.trim().split(/\s+/);const rows:string[]=[];let line='';
  for(const word of words){
    const candidate=line?line+' '+word:word;
    if(textWidth(candidate,size)<=width){line=candidate;continue;}
    if(line){rows.push(line);line='';}
    for(const char of word){if(line&&textWidth(line+char,size)>width){rows.push(line);line='';}line+=char;}
  }
  if(line)rows.push(line);
  return rows.length?rows:[''];
}
type Op={kind:'text';x:number;y:number;s:string;size:number;bold:boolean}|{kind:'line';x:number;y:number;end:number}|{kind:'box';x:number;y:number;w:number;h:number};
type Page={ops:Op[];height:number};
export function buildDemoInvoicePdf(invoice:DemoInvoice,all:DemoInvoice[]):Uint8Array {
  const original=all.find(x=>x.id===invoice.source);
  const a4=invoice.type==='F'||invoice.type==='R'&&original?.type==='F';
  const width=a4?595.28:226.77, margin=a4?42:11, right=width-margin, content=right-margin;
  const font=a4?11:9, lh=a4?15:12, sign=invoice.type==='R'?-1:1;
  const pages:Page[]=[];let ops:Op[]=[], y=margin;
  const qtyX=margin+content*(a4?0.57:0.50);
  const priceX=margin+content*0.76;
  const conceptW=qtyX-margin-(a4?26:14);
  function t(s:string,x:number,yy:number,size=font,bold=false,align:'left'|'right'|'center'='left'){
    const w=textWidth(s,size,bold);ops.push({kind:'text',x:align==='right'?x-w:align==='center'?x-w/2:x,y:yy,s,size,bold});
  }
  function line(){ops.push({kind:'line',x:margin,y,end:right});y+=5;}
  function row(label:string,value:string,bold=false){
    t(label,margin,y,font,bold);t(value,right,y,font,bold,'right');y+=lh;
  }
  function labels(){
    t('Concepto',margin,y,font,true);t('Ud.',qtyX,y,font,true,'right');t('PVP',priceX,y,font,true,'right');t('Importe',right,y,font,true,'right');y+=4;line();y+=font;
  }
  function header(continued=false){
    const titleSize=a4?23:16;
    t('L’Studio Ana',width/2,y+titleSize,titleSize,true,'center');y+=titleSize+8;
    ops.push({kind:'box',x:margin,y,w:content,h:20});
    t('PRUEBA · SIN VALIDEZ FISCAL',width/2,y+13,a4?11:9,true,'center');y+=32;
    t(types[invoice.type]+' · '+invoice.number,margin,y,font,true);y+=lh;
    t('Fecha simulada: '+fmtDate(invoice.date),margin,y);y+=lh;
    if(continued){t('Continuación',margin,y);y+=lh;}
    else {
      t('Emisor ficticio · sin NIF válido',margin,y);y+=lh;
      if(a4){t('Cliente ficticio · sin datos fiscales válidos',margin,y);y+=lh;}
      if(original){t('Rectifica: '+original.number,margin,y);y+=lh;}
    }
    y+=5;labels();
  }
  function finish(){pages.push({ops,height:a4?841.89:Math.max(240,y+margin)});ops=[];y=margin;}
  function space(needed:number){if(a4&&y+needed>790){finish();header(true);}}
  header();
  for(const item of invoice.lines){
    const rows=wrap(item.label,conceptW,font);
    space(rows.length*lh+8);
    rows.forEach((s,i)=>t(s,margin,y+i*lh));
    t(String(item.qty),qtyX,y,font,false,'right');
    t(euro(sign*item.grossUnit),priceX,y,font,false,'right');
    t(euro(sign*item.grossUnit*item.qty),right,y,font,false,'right');
    y+=rows.length*lh;
    line();y+=4;
  }
  space((invoice.taxGroups.length*2+8)*lh+35);
  for(const g of invoice.taxGroups){row('Base '+g.rate+'%',euro(g.base));row('IVA '+g.rate+'%',euro(g.tax));}
  line();y+=font;row('TOTAL',euro(invoice.total),true);
  row('Anticipo simulado',euro(invoice.advance));
  row(invoice.type==='R'?'Reembolso del saldo':'Cobro del saldo',euro(invoice.due));
  t(methods[invoice.method],margin,y);y+=lh;
  y+=4;for(const s of wrap('Sin cobro real, sin QR fiscal y sin envío a Hacienda. No usar como factura ni justificante de pago.',content,font)){t(s,margin,y);y+=lh;}
  finish();
  const objects:string[]=['','<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
  const pageIds:number[]=[];
  for(const page of pages){
    const f=(n:number)=>n.toFixed(2);
    const cmds=page.ops.map(op=>{
      if(op.kind==='text')return 'BT /'+(op.bold?'F2':'F1')+' '+f(op.size)+' Tf 1 0 0 1 '+f(op.x)+' '+f(page.height-op.y)+' Tm <'+hex(op.s)+'> Tj ET';
      if(op.kind==='line')return '0.5 w '+f(op.x)+' '+f(page.height-op.y)+' m '+f(op.end)+' '+f(page.height-op.y)+' l S';
      return '1 w '+f(op.x)+' '+f(page.height-op.y-op.h)+' '+f(op.w)+' '+f(op.h)+' re S';
    }).join('\n')+'\n';
    const pageId=objects.length,streamId=pageId+1;pageIds.push(pageId);
    objects.push('<< /Type /Page /Parent 2 0 R /Rotate 0 /MediaBox [0 0 '+f(width)+' '+f(page.height)+'] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+streamId+' 0 R >>');
    objects.push('<< /Length '+cmds.length+' >>\nstream\n'+cmds+'endstream');
  }
  objects[2]='<< /Type /Pages /Count '+pageIds.length+' /Kids ['+pageIds.map(id=>id+' 0 R').join(' ')+'] >>';
  let data='%PDF-1.4\n';const offsets=[0];
  for(let i=1;i<objects.length;i++){offsets.push(data.length);data+=i+' 0 obj\n'+objects[i]+'\nendobj\n';}
  const xref=data.length;data+='xref\n0 '+objects.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
  return new TextEncoder().encode(data);
}
export function downloadDemoInvoicePdf(invoice:DemoInvoice,all:DemoInvoice[]){
  const bytes=buildDemoInvoicePdf(invoice,all);
  const copy=new ArrayBuffer(bytes.length);new Uint8Array(copy).set(bytes);
  const url=URL.createObjectURL(new Blob([copy],{type:'application/pdf'}));
  const a=document.createElement('a');a.href=url;a.download=invoice.number+'-sin-validez-fiscal.pdf';document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export function printDemoInvoiceHtml(html:string){
  const frame=document.createElement('iframe');
  frame.title='Imprimir factura de prueba';frame.setAttribute('aria-hidden','true');
  Object.assign(frame.style,{position:'fixed',width:'1px',height:'1px',border:'0',left:'-10000px',top:'0'});
  document.body.appendChild(frame);
  try{
    const doc=frame.contentDocument,printer=frame.contentWindow;
    if(!doc||!printer)throw Error('No se pudo abrir la impresión.');
    doc.open();doc.write(html);doc.close();
    printer.addEventListener('afterprint',()=>frame.remove(),{once:true});
    const cleanup=window.setTimeout(()=>frame.remove(),300000);
    try{printer.focus();printer.print();}catch(e){window.clearTimeout(cleanup);throw e;}
  }catch(e){frame.remove();throw e;}
}
