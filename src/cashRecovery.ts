// lst-cash-recovery-v1 — pending financial commands stay in the existing encrypted admin vault.
import {privateStorage,flushPrivateCache} from './PrivateSessionGate';
import {storedRole,currentToken} from './studioApi';
const key='lst_cash_pending_v1';
export const cashRecoveryEvent='lst-cash-recovery-changed';
export const cashRecoveryStorageKey=()=>privateStorage.prefix+key;
let fingerprint:string|null|undefined;
let running=false;
const operations=new Set(['open','close','record','record-discount','record-courtesy','record-named','record-extras','shop-collect']);
type Pending={operation:string;id?:string;[key:string]:unknown};
function disk(){return localStorage.getItem(cashRecoveryStorageKey());}
function access(){if(storedRole()!=='admin'||!currentToken()||!privateStorage.ready)throw new Error('Abre una sesión privada de administración para operar en Caja.');}
function announce(){fingerprint=disk();window.dispatchEvent(new Event(cashRecoveryEvent));}
export function readCashPending<T extends Pending>():T|undefined{
 access();const actual=disk();
 if(fingerprint===undefined)fingerprint=actual;
 if(actual!==fingerprint)throw new Error('Otra pestaña ha cambiado la recuperación de Caja. Recarga esta página antes de registrar un movimiento.');
 const raw=privateStorage.getItem(key);
 if(!raw){if(actual!==null)throw new Error('Recarga Caja para leer la operación pendiente protegida.');return undefined;}
 const p=JSON.parse(raw) as T;
 if(!p||!operations.has(p.operation)||typeof p.id!=='string'||! /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(p.id))throw new Error('No se pudo leer la operación pendiente de Caja. No borres los datos locales.');
 return p;
}
export async function saveCashPending<T extends Pending>(p:T){
 access();const old=readCashPending<T>();if(old&&old.id!==p.id)throw new Error('Resuelve primero la operación pendiente.');
 const raw=JSON.stringify(old||p);privateStorage.setItem(key,raw);
 try{await flushPrivateCache();if(!disk()||privateStorage.getItem(key)!==raw)throw new Error('No se pudo verificar el guardado protegido. No se ha enviado el movimiento.');}
 finally{announce();}
}
export async function clearCashPending<T extends Pending>(p:T){
 const old=readCashPending<T>();if(!old||old.id!==p.id)throw new Error('La operación pendiente ha cambiado.');
 privateStorage.removeItem(key);
 try{await flushPrivateCache();if(disk()!==null)throw new Error('No se pudo confirmar la retirada de la operación pendiente.');}
 catch(e){privateStorage.setItem(key,JSON.stringify(old));try{await flushPrivateCache();}catch{/* Keep the in-memory copy; never create a new command. */}throw e;}
 finally{announce();}
}
export async function withCashRecoveryLock(work:()=>Promise<void>){
 if(running)throw new Error('Ya hay una operación de Caja en curso.');running=true;
 try{
  if(navigator.locks){await navigator.locks.request('lst-cash-recovery:'+privateStorage.prefix,{ifAvailable:true},async lock=>{if(!lock)throw new Error('Caja está guardando una operación en otra pestaña.');await work();});}
  else{await work();}
 }finally{running=false;}
}
