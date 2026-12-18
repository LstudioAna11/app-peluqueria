import { currentToken, storedRole } from './studioApi';
export type ShopSettings = { mode: 'preparing'|'maintenance'; visibleProductIds: string[]; bestSellerIds: string[]; revision: number; updatedAt: string };
const url = String(import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY) as string;
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
async function request(token:string,body:unknown):Promise<ShopSettings> {
  if(!url||!key||!token||currentToken()!==token||storedRole()!=='admin')throw Error('Accede a la intranet para guardar la tienda.');
  const controller=new AbortController(),timer=window.setTimeout(()=>controller.abort(),15000);
  try{
    const response=await fetch(url+'/functions/v1/studio-shop-settings',{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+token},body:JSON.stringify(body),cache:'no-store',signal:controller.signal});
    const result=await response.json().catch(()=>null);
    if(currentToken()!==token||storedRole()!=='admin')throw Error('La sesión ha cambiado.');
    if(!response.ok)throw Error(result?.error||'No se pudo consultar la configuración de tienda.');
    if(!result||!['preparing','maintenance'].includes(result.mode)||!Number.isSafeInteger(result.revision)||result.revision<0||!Array.isArray(result.visibleProductIds)||!result.visibleProductIds.every((id:unknown)=>typeof id==='string'&&uuid.test(id)))throw Error('Configuración recibida no válida.');
    if(!Array.isArray(result.bestSellerIds)||result.bestSellerIds.length>12||!result.bestSellerIds.every((id:unknown)=>typeof id==="string"&&uuid.test(id)&&result.visibleProductIds.includes(id)))throw Error("La configuracion Best Sellers no esta disponible. Actualiza el catalogo.");
    return result;
  }finally{window.clearTimeout(timer);}
}
export const readShopSettings=(token:string)=>request(token,{operation:'read'});
export const saveShopSettings=(token:string,expectedRevision:number,visibleProductIds:string[],bestSellerIds:string[])=>request(token,{operation:'save',expectedRevision,visibleProductIds,bestSellerIds});

// lst-shop-best-sellers-v1
