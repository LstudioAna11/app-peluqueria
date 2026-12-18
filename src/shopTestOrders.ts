export type TestState='pending'|'preparing'|'ready'|'collected'|'cancelled'|'expired';
export type TestPayment='card'|'cash'|'bizum';
export type TestLine={id:string;name:string;brand:string;unitCents:number;qty:number};
export type TestOrder={id:string;code:string;createdAt:number;updatedAt:number;state:TestState;lines:TestLine[];readyAt?:number;expiresAt?:number;payment?:TestPayment;simulatedExpiry?:boolean;origin?:'studio'|'online'};
export const TEST_WINDOW_MS=48*60*60*1000;
const KEY='lst.shop.test-orders.v1';
export const TEST_EVENT='lst-shop-test-orders-change';
const states:TestState[]=['pending','preparing','ready','collected','cancelled','expired'];
const isLine=(x:any):x is TestLine=>!!x&&typeof x.id==='string'&&typeof x.name==='string'&&typeof x.brand==='string'&&Number.isSafeInteger(x.unitCents)&&x.unitCents>0&&Number.isSafeInteger(x.qty)&&x.qty>0&&x.qty<=999999;
const isOrder=(x:any):x is TestOrder=>!!x&&typeof x.id==='string'&&typeof x.code==='string'&&states.includes(x.state)&&Number.isFinite(x.createdAt)&&Number.isFinite(x.updatedAt)&&Array.isArray(x.lines)&&x.lines.length>0&&x.lines.every(isLine)&&(x.state!=='ready'||Number.isFinite(x.readyAt)&&Number.isFinite(x.expiresAt)&&x.expiresAt===x.readyAt+TEST_WINDOW_MS);
export const effectiveTestState=(order:TestOrder,now=Date.now()):TestState=>order.state==='ready'&&typeof order.expiresAt==='number'&&now>=order.expiresAt?'expired':order.state;
export const testTotal=(order:TestOrder)=>order.lines.reduce((sum,line)=>sum+line.unitCents*line.qty,0);
export function createTestOrder(lines:TestLine[],now=Date.now(),id=crypto.randomUUID()):TestOrder {
 if(!lines.length||!lines.every(isLine)||new Set(lines.map(x=>x.id)).size!==lines.length||!Number.isSafeInteger(lines.reduce((sum,x)=>sum+x.unitCents*x.qty,0)))throw Error('Revisa el carrito de prueba.');
 return {id,code:'DEMO-'+id.replace(/-/g,'').slice(0,8).toUpperCase(),createdAt:now,updatedAt:now,state:'pending',lines:lines.map(line=>({...line}))};
}
export function transitionTestOrder(order:TestOrder,action:'prepare'|'ready'|'collect'|'cancel'|'expireDemo',now=Date.now(),payment?:TestPayment):TestOrder {
 const state=effectiveTestState(order,now);
 if(action==='prepare'&&state==='pending')return {...order,state:'preparing',updatedAt:now};
 if(action==='ready'&&state==='preparing')return {...order,state:'ready',updatedAt:now,readyAt:now,expiresAt:now+TEST_WINDOW_MS};
 if(action==='collect'&&state==='ready'&&payment&&['card','cash','bizum'].includes(payment))return {...order,state:'collected',payment,updatedAt:now};
 if(action==='cancel'&&['pending','preparing','ready'].includes(state))return {...order,state:'cancelled',updatedAt:now};
 if(action==='expireDemo'&&state==='ready')return {...order,state:'expired',updatedAt:now,simulatedExpiry:true};
 throw Error('Esta acción no está disponible en el estado actual.');
}
export function readTestOrders():TestOrder[]{
 const raw=localStorage.getItem(KEY);
 if(!raw)return [];
 const parsed=JSON.parse(raw);
 if(!Array.isArray(parsed)||!parsed.every(isOrder))throw Error('Los pedidos de prueba no se han podido leer.');
 return parsed;
}
export function writeTestOrders(orders:TestOrder[]){
 if(!Array.isArray(orders)||orders.length>100||!orders.every(isOrder))throw Error('Máximo de 100 pedidos de prueba. Borra los anteriores desde el panel.');
 localStorage.setItem(KEY,JSON.stringify(orders));
 window.dispatchEvent(new Event(TEST_EVENT));
}
export function testStock(productId:string,physical:number,orders:TestOrder[],now=Date.now()){
 let reserved=0,sold=0;
 for(const order of orders){
  const state=effectiveTestState(order,now);
  const qty=order.lines.filter(line=>line.id===productId).reduce((sum,line)=>sum+line.qty,0);
  if(['pending','preparing','ready'].includes(state))reserved+=qty;
  if(state==='collected')sold+=qty;
 }
 const real=Number.isSafeInteger(physical)&&physical>=0?physical:0;
 return {physical:real,reserved,sold,remaining:Math.max(0,real-reserved-sold)};
}
export function addTestOrder(lines:TestLine[],physical:Record<string,number>,origin:'online'|'studio'='online',payment:TestPayment='card'):TestOrder {
 const orders=readTestOrders(),now=Date.now();
 let order=createTestOrder(lines,now);
 for(const line of order.lines){
  const stock=testStock(line.id,physical[line.id],orders,now);
  if(line.qty>stock.remaining)throw Error('Existencias insuficientes en la simulación: '+line.name+'.');
 }
 if(origin==='studio'){if(!['card','cash','bizum'].includes(payment))throw Error('Forma de pago no válida.');order={...order,origin:'studio',state:'collected',payment};}
 else order={...order,origin:'online'};
 writeTestOrders([order,...orders]);
 return order;
}
export function updateTestOrder(id:string,action:Parameters<typeof transitionTestOrder>[1],payment?:TestPayment){
 const orders=readTestOrders(),index=orders.findIndex(order=>order.id===id);
 if(index<0)throw Error('Este pedido de prueba ya no existe.');
 const next=orders.slice();next[index]=transitionTestOrder(orders[index],action,Date.now(),payment);
 writeTestOrders(next);
 return next[index];
}

// lst-shop-cash-practice-v1
