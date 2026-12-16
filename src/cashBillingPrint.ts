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
export type DemoPrintLogo={dataUrl:string;width:number;height:number};
type Op={kind:'image';x:number;y:number;w:number;h:number}|{kind:'text';x:number;y:number;s:string;size:number;bold:boolean}|{kind:'line';x:number;y:number;end:number}|{kind:'box';x:number;y:number;w:number;h:number};
type Page={ops:Op[];height:number};
export function buildDemoInvoicePdf(invoice:DemoInvoice,all:DemoInvoice[],logo?:DemoPrintLogo):Uint8Array {
  const original=all.find(x=>x.id===invoice.source);
  const a4=invoice.type==='F'||invoice.type==='R'&&original?.type==='F';
  const width=a4?595.28:226.77, margin=a4?42:8, right=width-margin, content=right-margin;
  const font=a4?11:9, lh=a4?15:10.5, sign=invoice.type==='R'?-1:1;
  const pages:Page[]=[];let ops:Op[]=[], y=margin;
  const qtyX=margin+content*(a4?0.57:0.50);
  const priceX=margin+content*0.76;
  const conceptW=qtyX-margin-(a4?26:14);
  function t(s:string,x:number,yy:number,size=font,bold=false,align:'left'|'right'|'center'='left'){
    const w=textWidth(s,size,bold);ops.push({kind:'text',x:align==='right'?x-w:align==='center'?x-w/2:x,y:yy,s,size,bold});
  }
  function line(){ops.push({kind:'line',x:margin,y,end:right});y+=a4?5:3;}
  function row(label:string,value:string,bold=false){
    t(label,margin,y,font,bold);t(value,right,y,font,bold,'right');y+=lh;
  }
  function labels(){
    t('Concepto',margin,y,font,true);t('Ud.',qtyX,y,font,true,'right');t('PVP',priceX,y,font,true,'right');t('Importe',right,y,font,true,'right');y+=3;line();y+=font;
  }
  function header(continued=false){
    const titleSize=a4?23:13;
    if(logo&&logo.width>0&&logo.height>0){
      const scale=Math.min((a4?150:96)/logo.width,(a4?48:30)/logo.height),w=logo.width*scale,h=logo.height*scale;
      ops.push({kind:'image',x:(width-w)/2,y,w,h});y+=h+(a4?8:4);
    }else{t('L’Studio Ana',width/2,y+titleSize,titleSize,true,'center');y+=titleSize+(a4?8:4);}
    const boxHeight=a4?20:14;
    ops.push({kind:'box',x:margin,y,w:content,h:boxHeight});
    t('PRUEBA · SIN VALIDEZ FISCAL',width/2,y+(a4?13:10),a4?11:8,true,'center');y+=boxHeight+font+2;
    t(types[invoice.type]+' · '+invoice.number,margin,y,font,true);y+=lh;
    t('Fecha simulada: '+fmtDate(invoice.date),margin,y);y+=lh;
    if(continued){t('Continuación',margin,y);y+=lh;}
    else {
      if(a4){t('Emisor ficticio · sin NIF válido',margin,y);y+=lh;}
      if(a4){t('Cliente ficticio · sin datos fiscales válidos',margin,y);y+=lh;}
      if(original){t('Rectifica: '+original.number,margin,y);y+=lh;}
    }
    y+=a4?5:1;labels();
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
    if(a4){line();y+=4;}else{y+=1;}
  }
  if(!a4){line();y+=font;}
  space((invoice.taxGroups.length*2+8)*lh+35);
  for(const g of invoice.taxGroups){row('Base '+g.rate+'%',euro(g.base));row('IVA '+g.rate+'%',euro(g.tax));}
  line();y+=font;row('TOTAL',euro(invoice.total),true);
  if(invoice.advance!==0){row('Anticipo simulado',euro(invoice.advance));row(invoice.type==='R'?'Reembolso del saldo':'Cobro del saldo',euro(invoice.due));}
  t((invoice.type==='R'?'Devolución: ':'Pago: ')+methods[invoice.method],margin,y);y+=lh;
  y+=2;for(const s of wrap('Simulación · sin cobro real ni envío a Hacienda.',content,font)){t(s,margin,y);y+=lh;}
  finish();
  const objects:string[]=['','<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
  let imageId=0;
  if(logo&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(logo.dataUrl)&&Number.isSafeInteger(logo.width)&&Number.isSafeInteger(logo.height)&&logo.width>0&&logo.height>0){
    const raw=atob(logo.dataUrl.split(',')[1]);const imageHex=Array.from(raw,c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('')+'>';
    imageId=objects.length;objects.push('<< /Type /XObject /Subtype /Image /Width '+logo.width+' /Height '+logo.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter [/ASCIIHexDecode /DCTDecode] /Length '+imageHex.length+' >>\nstream\n'+imageHex+'\nendstream');
  }
  const pageIds:number[]=[];
  for(const page of pages){
    const f=(n:number)=>n.toFixed(2);
    const cmds=page.ops.map(op=>{
      if(op.kind==='image')return imageId?'q '+f(op.w)+' 0 0 '+f(op.h)+' '+f(op.x)+' '+f(page.height-op.y-op.h)+' cm /Im1 Do Q':'';
      if(op.kind==='text')return 'BT /'+(op.bold?'F2':'F1')+' '+f(op.size)+' Tf 1 0 0 1 '+f(op.x)+' '+f(page.height-op.y)+' Tm <'+hex(op.s)+'> Tj ET';
      if(op.kind==='line')return '0.5 w '+f(op.x)+' '+f(page.height-op.y)+' m '+f(op.end)+' '+f(page.height-op.y)+' l S';
      return '1 w '+f(op.x)+' '+f(page.height-op.y-op.h)+' '+f(op.w)+' '+f(op.h)+' re S';
    }).join('\n')+'\n';
    const pageId=objects.length,streamId=pageId+1;pageIds.push(pageId);
    objects.push('<< /Type /Page /Parent 2 0 R /Rotate 0 /MediaBox [0 0 '+f(width)+' '+f(page.height)+'] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> '+(imageId?'/XObject << /Im1 '+imageId+' 0 R >> ':'')+'>> /Contents '+streamId+' 0 R >>');
    objects.push('<< /Length '+cmds.length+' >>\nstream\n'+cmds+'endstream');
  }
  objects[2]='<< /Type /Pages /Count '+pageIds.length+' /Kids ['+pageIds.map(id=>id+' 0 R').join(' ')+'] >>';
  let data='%PDF-1.4\n';const offsets=[0];
  for(let i=1;i<objects.length;i++){offsets.push(data.length);data+=i+' 0 obj\n'+objects[i]+'\nendobj\n';}
  const xref=data.length;data+='xref\n0 '+objects.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
  return new TextEncoder().encode(data);
}
export function downloadDemoInvoicePdf(invoice:DemoInvoice,all:DemoInvoice[],logo?:DemoPrintLogo){
  const bytes=buildDemoInvoicePdf(invoice,all,logo);
  const copy=new ArrayBuffer(bytes.length);new Uint8Array(copy).set(bytes);
  const url=URL.createObjectURL(new Blob([copy],{type:'application/pdf'}));
  const a=document.createElement('a');a.href=url;a.download=invoice.number+'-sin-validez-fiscal.pdf';document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export async function printDemoInvoiceHtml(html:string){
  const frame=document.createElement('iframe');
  frame.title='Imprimir factura de prueba';frame.setAttribute('aria-hidden','true');
  Object.assign(frame.style,{position:'fixed',width:'210mm',height:'1px',border:'0',left:'-10000px',top:'0'});
  document.body.appendChild(frame);
  try{
    const doc=frame.contentDocument,printer=frame.contentWindow;
    if(!doc||!printer)throw Error('No se pudo abrir la impresión.');
    doc.open();doc.write(html);doc.close();
    const img=doc.querySelector('img');
    if(img&&!img.complete)await Promise.race([new Promise<void>(resolve=>{img.addEventListener('load',()=>resolve(),{once:true});img.addEventListener('error',()=>resolve(),{once:true});}),new Promise<void>(resolve=>window.setTimeout(resolve,900))]);
    if(img&&!img.naturalWidth){const fallback=doc.createElement('h1');fallback.textContent='L’Studio Ana';img.replaceWith(fallback);}
    printer.addEventListener('afterprint',()=>frame.remove(),{once:true});
    const cleanup=window.setTimeout(()=>frame.remove(),300000);
    try{printer.focus();printer.print();}catch(e){window.clearTimeout(cleanup);throw e;}
  }catch(e){frame.remove();throw e;}
}

export async function prepareDemoLogo(configured:string):Promise<DemoPrintLogo|undefined>{
  const valid=typeof configured==='string'&&configured.length<=819232&&/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(configured);
  const sources=valid?[configured,'/lstudio-logo-v3-512.png']:['/lstudio-logo-v3-512.png'];
  for(const src of sources){
    try{
      const image=await new Promise<HTMLImageElement>((resolve,reject)=>{
        const i=new Image();const timer=window.setTimeout(()=>reject(Error('Logo no disponible.')),1500);
        i.onload=()=>{window.clearTimeout(timer);resolve(i);};
        i.onerror=()=>{window.clearTimeout(timer);reject(Error('Logo no disponible.'));};i.src=src;
      });
      if(!image.naturalWidth||!image.naturalHeight)continue;
      const scale=Math.min(1,420/Math.max(image.naturalWidth,image.naturalHeight));
      const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
      const ctx=canvas.getContext('2d');if(!ctx)continue;
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
      const {width:w,height:h}=canvas, data=ctx.getImageData(0,0,w,h), pixels=data.data;
      const luminance=(i:number)=>Math.round(pixels[i]*0.299+pixels[i+1]*0.587+pixels[i+2]*0.114);
      const corners=[0,(w-1)*4,(h-1)*w*4,(h*w-1)*4];
      const dark=corners.filter(i=>luminance(i)<65).length>=3;
      let minX=w,minY=h,maxX=-1,maxY=-1;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=(y*w+x)*4;let grey=luminance(i);
        if(dark)grey=255-grey;
        grey=grey>=242?255:Math.max(0,Math.round((grey-25)*0.82));
        pixels[i]=pixels[i+1]=pixels[i+2]=grey;pixels[i+3]=255;
        if(grey<225){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
      }
      if(maxX<minX||maxY<minY)continue;
      ctx.putImageData(data,0,0);
      minX=Math.max(0,minX-3);minY=Math.max(0,minY-3);maxX=Math.min(w-1,maxX+3);maxY=Math.min(h-1,maxY+3);
      const cropped=document.createElement('canvas');cropped.width=maxX-minX+1;cropped.height=maxY-minY+1;
      const target=cropped.getContext('2d');if(!target)continue;
      target.drawImage(canvas,minX,minY,cropped.width,cropped.height,0,0,cropped.width,cropped.height);
      return {dataUrl:cropped.toDataURL('image/jpeg',0.85),width:cropped.width,height:cropped.height};
    }catch{/* fallback to local logo, then text */}
  }
  return undefined;
}
