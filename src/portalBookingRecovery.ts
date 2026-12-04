// lst-portal-booking-recovery-v1: only opaque references and digests, in this browser tab.
export type PortalSendMarker={reference:string;fingerprint:string};
const prefix='lst_portal_send_v1:';
export async function bookingDigest(value:string):Promise<string>{
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
export async function portalSendKey(clientId:string):Promise<string>{return prefix+await bookingDigest(clientId);}
export function readPortalSend(key:string,storage:Storage=sessionStorage):PortalSendMarker|null{
 try{const raw=storage.getItem(key);if(!raw)return null;const p=JSON.parse(raw);return typeof p.reference==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(p.reference)&&typeof p.fingerprint==='string'&&/^[a-f0-9]{64}$/.test(p.fingerprint)?p:null;}catch{return null;}
}
export function writePortalSend(key:string,marker:PortalSendMarker,storage:Storage=sessionStorage):void{storage.setItem(key,JSON.stringify(marker));}
export function clearPortalSend(key:string,reference:string,storage:Storage=sessionStorage):void{
 try{if(readPortalSend(key,storage)?.reference===reference)storage.removeItem(key);}catch{/* Browser storage unavailable. */}
}
