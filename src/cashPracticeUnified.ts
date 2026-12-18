export type PracticeCashLine={key:string;identity:string|null;label:string;unit:string;quantity:number};
const MAX_CENTS=99_999_999;
const MAX_LINES=30;
const fields=['priceCents','unitCents','unitPriceCents','pvpCents','amountCents','price_cents','unit_cents','cents'] as const;
export function practiceCashCatalogLine(input:unknown,key:string,decimal:(cents:number)=>string):PracticeCashLine|null{
  if(!input||typeof input!=='object')return null;
  const item=input as Record<string,unknown>;
  if(typeof item.label!=='string'||!item.label.trim())return null;
  const label=item.label.trim().slice(0,180);
  const values=fields.map(field=>item[field]).filter(value=>typeof value==='number'&&Number.isSafeInteger(value)&&value>0&&value<=MAX_CENTS) as number[];
  const amount=values.length&&values.every(value=>value===values[0])?values[0]:null;
  const rawId=item.key??item.id;
  const identity=typeof rawId==='string'||typeof rawId==='number'?JSON.stringify([item.kind,rawId,item.variantId??null,label]):null;
  return {key,identity,label,unit:amount===null?'':decimal(amount),quantity:1};
}
export function practiceCashAdd(lines:PracticeCashLine[],line:PracticeCashLine):PracticeCashLine[]{
  if(line.identity&&line.unit){
    const match=lines.find(item=>item.identity===line.identity&&item.unit===line.unit&&item.label===line.label&&item.quantity<99);
    if(match)return lines.map(item=>item.key===match.key?{...item,quantity:item.quantity+1}:item);
  }
  return lines.length<MAX_LINES?[...lines,line]:lines;
}
export function practiceCashTotals(lines:PracticeCashLine[],parse:(value:string)=>number|null){
  type Item={label:string;total:number};
  const fail=(error:string)=>({total:null,items:null,error});
  if(!lines.length)return fail('Añade un servicio o producto.');
  if(lines.length>MAX_LINES)return fail('Máximo de 30 líneas.');
  const items:Item[]=[];
  for(const line of lines){
    const unit=parse(line.unit);
    if(!line.label.trim()||unit===null||!Number.isSafeInteger(unit)||unit<1||!Number.isInteger(line.quantity)||line.quantity<1||line.quantity>99)return fail('Completa el nombre y el importe de cada concepto.');
    items.push({label:(line.quantity>1?line.quantity+' × ':'')+line.label.trim(),total:unit*line.quantity});
  }
  const total=items.reduce((sum,item)=>sum+item.total,0);
  return !Number.isSafeInteger(total)||total>MAX_CENTS?fail('El importe supera el límite de Caja.'):{total,items,error:''};
}
