// Existing cash API accepts a single description of at most 200 characters.
// Keep a human-readable, lossless subset and never silently truncate a basket.
export type CashBasketLine = {key:string;label:string;amount:string;needsConfirmation:boolean};
const LIMIT=200;
const MAX_CENTS=99_999_999;
const PREFIX='Servicios: ';
const DELIMITER=' | ';
const format=(value:number)=>(value/100).toFixed(2).replace('.',',');
type BasketResult={totalCents:number|null;description:string|null;error:string};
export function buildCashBasket(lines:CashBasketLine[],parseCents:(value:string)=>number|null):BasketResult {
  const fail=(error:string,totalCents:number|null=null):BasketResult=>({totalCents,description:null,error});
  if(!lines.length)return fail('Añade al menos un servicio.');
  const items=lines.map(line=>({label:line.label.replace(/\|/g,'·').replace(/\s+/g,' ').trim(),cents:parseCents(line.amount)}));
  if(items.some(item=>!item.label||item.cents===null||!Number.isSafeInteger(item.cents)||item.cents<=0))return fail('Completa el nombre y el importe válido de cada concepto.');
  const total=items.reduce((sum,item)=>sum+item.cents!,0);
  if(!Number.isSafeInteger(total)||total>MAX_CENTS)return fail('El importe supera el límite de Caja.');
  const description=items.length===1?items[0].label:PREFIX+items.map(item=>item.label+' ('+format(item.cents!)+' €)').join(DELIMITER);
  if(description.length>LIMIT)return fail('El desglose es demasiado largo para Caja. Acorta los nombres de los conceptos sin perder su significado.',total);
  return {totalCents:total,description,error:''};
}
export function readCashBasketDescription(description:string,totalCents:number):{label:string;cents:number}[]|null {
  if(!description.startsWith(PREFIX))return null;
  const parts=description.slice(PREFIX.length).split(DELIMITER);
  if(parts.length<2)return null;
  const result:{label:string;cents:number}[]=[];
  for(const part of parts){
    const match=/^(.+) \((\d+),(\d{2}) €\)$/.exec(part);
    if(!match)return null;
    const cents=Number(match[2])*100+Number(match[3]);
    if(!Number.isSafeInteger(cents)||cents<1||cents>MAX_CENTS)return null;
    result.push({label:match[1],cents});
  }
  return result.reduce((sum,item)=>sum+item.cents,0)===totalCents?result:null;
}
