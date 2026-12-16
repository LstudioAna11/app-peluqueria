// Motor de simulacion aislado. No genera registros fiscales reales.
export type Rate = 21|10|4;
export type Method = 'card'|'cash'|'bizum';
export type Line = {label:string; kind:'service'|'product'; qty:number; grossUnit:number; rate:Rate};
export type DocumentType = 'S'|'F'|'R';
export type TaxGroup = {rate:Rate; gross:number; base:number; tax:number};
export type DemoInvoice = {
  id:string; number:string; type:DocumentType; date:string; lines:Line[]; taxGroups:TaxGroup[];
  total:number;base:number;tax:number;advance:number;due:number; method:Method; source?:string;
};
const types=['S','F','R'] as const;
const rates=[21,10,4];
const methods=['card','cash','bizum'];
export function parseDemoMoney(input:string):number|null {
  const clean=input.trim().replace(',','.');
  if(!/^\d{1,5}(\.\d{1,2})?$/.test(clean))return null;
  const [whole,frac='']=clean.split('.');
  return Number(whole)*100+Number(frac.padEnd(2,'0'));
}
export function summarize(lines:Line[]) {
  if(!Array.isArray(lines)||lines.length<1||lines.length>30)throw Error('Añade entre 1 y 30 conceptos.');
  const grouped=new Map<Rate,number>();
  for(const l of lines){
    if(typeof l.label!=='string'||!l.label.trim()||l.label.length>120||!['service','product'].includes(l.kind)||!Number.isInteger(l.qty)||l.qty<1||l.qty>99||!Number.isSafeInteger(l.grossUnit)||l.grossUnit<1||l.grossUnit>9999999||!rates.includes(l.rate))throw Error('Revisa los conceptos, cantidades e importes.');
    grouped.set(l.rate,(grouped.get(l.rate)||0)+l.qty*l.grossUnit);
  }
  const taxGroups:TaxGroup[]=[...grouped].sort((a,b)=>b[0]-a[0]).map(([rate,gross])=>{const base=Math.round(gross*100/(100+rate));return {rate,gross,base,tax:gross-base};});
  const total=taxGroups.reduce((s,x)=>s+x.gross,0), base=taxGroups.reduce((s,x)=>s+x.base,0);
  if(total>9999999)throw Error('El importe supera el límite de la simulación.');
  return {taxGroups,total,base,tax:total-base};
}
function validDate(date:string) {
  return /^2027-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date+'T12:00:00Z').toISOString().slice(0,10)===date;
}
function nextNumber(history:DemoInvoice[],type:DocumentType,date:string) {
  const previous=history.filter(x=>x.type===type);
  if(previous.some(x=>x.date>date))throw Error('La fecha no puede ser anterior a otro documento de esta serie de prueba.');
  return 'DEMO-'+type+'-2027-'+String(previous.length+1).padStart(4,'0');
}
function validateNew(history:DemoInvoice[],id:string,date:string,method:Method){
  if(typeof id!=='string'||!id||history.some(x=>x.id===id))throw Error('Operación de prueba repetida.');
  if(!validDate(date)||!methods.includes(method))throw Error('Elige una fecha de 2027 y un método válido.');
}
export function issueDemo(history:DemoInvoice[],input:{id:string;type:'S'|'F';date:string;lines:Line[];advance:number;method:Method}):DemoInvoice {
  validateNew(history,input.id,input.date,input.method);
  if(input.type!=='S'&&input.type!=='F')throw Error('Tipo de factura no válido.');
  const totals=summarize(input.lines);
  if(!Number.isSafeInteger(input.advance)||input.advance<0||input.advance>totals.total)throw Error('El anticipo no puede superar el total.');
  if(input.type==='S'&&totals.total>400000)throw Error('Para esta simulación, elige factura completa en importes superiores a 4.000 €.');
  return {...input,lines:input.lines.map(l=>({...l,label:l.label.trim()})),...totals,number:nextNumber(history,input.type,input.date),due:totals.total-input.advance};
}
export function rectifyDemo(history:DemoInvoice[],sourceId:string,id:string,date:string):DemoInvoice {
  const original=history.find(x=>x.id===sourceId);
  if(!original||original.type==='R'||history.some(x=>x.source===sourceId))throw Error('La factura ya está rectificada o no existe.');
  validateNew(history,id,date,original.method);
  if(date<original.date)throw Error('La fecha de rectificación no puede ser anterior a la factura.');
  return {...original,id,type:'R',number:nextNumber(history,'R',date),date,source:original.id,
    lines:original.lines.map(l=>({...l})),taxGroups:original.taxGroups.map(t=>({...t,gross:-t.gross,base:-t.base,tax:-t.tax})),
    total:-original.total,base:-original.base,tax:-original.tax,advance:-original.advance,due:-original.due};
}
export const demoTypes:Record<DocumentType,string>={S:'Simplificada',F:'Completa',R:'Rectificativa total'};
export const demoMethods:Record<Method,string>={card:'Tarjeta (datáfono)',cash:'Efectivo',bizum:'Bizum'};
// Recuperacion defensiva de datos exclusivamente de demostracion. Reconstruye y valida cada documento.
export function readDemoHistory(raw:string|null):DemoInvoice[]{
  if(!raw)return [];
  const input:unknown=JSON.parse(raw);
  if(!Array.isArray(input)||input.length>1000)throw Error('Historial de prueba no válido.');
  const result:DemoInvoice[]=[];
  for(const x of input){
    if(!x||!types.includes(x.type))throw Error('Historial de prueba no válido.');
    const rebuilt=x.type==='R'?rectifyDemo(result,x.source,x.id,x.date):issueDemo(result,{id:x.id,type:x.type,date:x.date,lines:x.lines,advance:x.advance,method:x.method});
    if(rebuilt.number!==x.number||rebuilt.total!==x.total||rebuilt.base!==x.base||rebuilt.tax!==x.tax)throw Error('Historial de prueba inconsistente.');
    result.push(rebuilt);
  }
  return result;
}
