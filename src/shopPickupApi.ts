import {currentToken, storedRole, StudioApiError} from './studioApi';

export type PickupMethod='card'|'cash'|'bizum';
export type PickupLine={id:string;name:string;brand:string;unitCents:number;quantity:number};
export type PickupOrder={id:string;status:'ready';clientName:string;totalCents:number;createdAt:string;expiresAt:string;lines:PickupLine[]};
export type PickupCommand={orderId:string;shiftId:string;method:PickupMethod;amountCents:number};
export type PickupList={mode:'preparing'|'maintenance'|'open';actionsEnabled:boolean;cashShiftId:string|null;orders:PickupOrder[];total:number;pageSize:number;page:number};
const url=String(import.meta.env.VITE_SUPABASE_URL||'').replace(/\/+$/,'');
const key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||'');
const uid=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const isId=(v:unknown):v is string=>typeof v==='string'&&uid.test(v);
const validCents=(v:unknown):v is number=>Number.isSafeInteger(v)&&Number(v)>0&&Number(v)<=99999999;
const validMethod=(v:unknown):v is PickupMethod=>v==='card'||v==='cash'||v==='bizum';
async function request(body:unknown,signal:AbortSignal){
 const token=currentToken();
 if(!token||storedRole()!=='admin'||!url||!key)throw Error('Accede a la intranet.');
 const response=await fetch(url+'/functions/v1/studio-shop-admin',{method:'POST',headers:{Authorization:'Bearer '+token,apikey:key,'Content-Type':'application/json'},body:JSON.stringify(body),signal,cache:'no-store'});
 const data=await response.json().catch(()=>null);
 if(token!==currentToken()||storedRole()!=='admin')throw Error('La sesión ha cambiado. Comprueba el pedido antes de repetir.');
 if(!response.ok)throw new StudioApiError(typeof data?.error==='string'?data.error:'No se pudo confirmar la operación.',response.status);
 return data;
}
function validOrder(o:any):o is PickupOrder{
 return !!o&&isId(o.id)&&o.status==='ready'&&typeof o.clientName==='string'&&validCents(o.totalCents)&&Number.isFinite(Date.parse(o.expiresAt))&&Number.isFinite(Date.parse(o.createdAt))&&Array.isArray(o.lines)&&o.lines.length>0&&o.lines.length<=30&&o.lines.every((l:any)=>l&&isId(l.id)&&typeof l.name==='string'&&typeof l.brand==='string'&&validCents(l.unitCents)&&Number.isSafeInteger(l.quantity)&&l.quantity>=1&&l.quantity<=99)&&o.lines.reduce((a:number,l:PickupLine)=>a+l.quantity*l.unitCents,0)===o.totalCents;
}
export async function listPickups(page:number,signal:AbortSignal):Promise<PickupList>{
 const data=await request({operation:'list',page,filter:'ready'},signal);
 if(!data||!['preparing','maintenance','open'].includes(data.mode)||typeof data.actionsEnabled!=='boolean'||(data.cashShiftId!==null&&!isId(data.cashShiftId))||!Number.isSafeInteger(data.total)||data.total<0||!Number.isSafeInteger(data.pageSize)||data.pageSize<1||data.pageSize>100||data.page!==page||!Array.isArray(data.orders)||!data.orders.every(validOrder))throw Error('No se pudo verificar la lista de recogidas.');
 return data;
}
export async function loadAllPickups(signal:AbortSignal):Promise<PickupList>{
 const first=await listPickups(0,signal),orders=[...first.orders],pages=Math.ceil(first.total/first.pageSize);
 if(pages>100)throw Error('Hay demasiados pedidos para esta vista. Consulta Gestión de pedidos.');
 for(let page=1;page<pages;page++){
  const result=await listPickups(page,signal);
  if(result.total!==first.total||result.mode!==first.mode||result.actionsEnabled!==first.actionsEnabled||result.cashShiftId!==first.cashShiftId||result.pageSize!==first.pageSize)throw Error('Los pedidos o el turno han cambiado. Actualiza la lista.');
  orders.push(...result.orders);
 }
 if(orders.length!==first.total||new Set(orders.map(o=>o.id)).size!==orders.length)throw Error('Los pedidos han cambiado. Actualiza la lista.');
 return {...first,orders};
}
export function pickupCommand(value:Record<string,unknown>):PickupCommand{
 if(!isId(value.orderId)||!isId(value.shiftId)||!validCents(value.amountCents)||!validMethod(value.method))throw Error('Comprueba la referencia, el importe, la forma de pago y el turno de Caja.');
 return {orderId:value.orderId,shiftId:value.shiftId,amountCents:value.amountCents,method:value.method};
}
export async function registerShopPickup(payload:Record<string,unknown>):Promise<{ok:true;ticketNumber:number}>{
 const command=pickupCommand(payload),controller=new AbortController(),timer=window.setTimeout(()=>controller.abort(),25000);
 try{
  const result=await request({operation:'collect',...command,confirmed:true},controller.signal);
  if(result?.ok!==true||result.status!=='collected'||!Number.isSafeInteger(result.ticketNumber)||result.ticketNumber<1)throw Error('No se pudo verificar el ticket de recogida. No vuelvas a cobrar.');
  return {ok:true,ticketNumber:result.ticketNumber};
 }finally{window.clearTimeout(timer);}
}
