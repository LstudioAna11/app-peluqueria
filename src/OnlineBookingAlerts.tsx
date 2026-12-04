// lst-online-agenda-events-v2
import React,{useEffect,useRef,useState} from 'react';
import type {Appointment} from './App';
import './online-booking-alerts.css';
import {currentToken,storedRole,onlineAgendaEvents} from './studioApi';
type AgendaEvent={id:string;appointment_id:string;kind:'created'|'changed'|'cancelled'|'restored';previous_start:string|null;starts_at:string;occurred_at:string;reviewed_at:string|null};
type AgendaFeed={events:AgendaEvent[];pendingCount:number};
const eventNames={created:'Nueva reserva',changed:'Cita modificada',cancelled:'Cita cancelada',restored:'Cita recuperada'};
const eventDateFormatter=new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',day:'2-digit',month:'2-digit',year:'numeric'});
const eventHourFormatter=new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function eventTime(value:string){const date=new Date(value);return Number.isFinite(date.getTime())?eventDateFormatter.format(date)+' · '+eventHourFormatter.format(date):'Fecha no disponible';}

const REVIEW_KEY='lst-online-reviewed-v1';
const SOUND_KEY='lst-online-sound-v1';
const key=(a:Appointment)=>a.serverId||a.id;
function readReviews():Set<string>{try{const v=JSON.parse(localStorage.getItem(REVIEW_KEY)||'[]');return new Set(Array.isArray(v)?v.filter(x=>typeof x==='string'):[]);}catch{return new Set();}}
function eligible(a:Appointment){return a.bookingChannel==='portal'&&!!a.serverId&&!a.completedAt&&a.lifecycleStatus!=='cancelled'&&a.lifecycleStatus!=='no_show'&&a.saturdayApproval?.status!=='rejected';}
function today(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
export function useOnlineBookingAlerts(appointments:Appointment[],enabled:boolean){
 const [reviewed,setReviewed]=useState(readReviews);
 const [feed,setFeed]=useState<AgendaFeed|null>(null);
 const [feedError,setFeedError]=useState('');
 // lst-agenda-alerts-reliable-v1: preserve explicit review requests during polling.
 const busy=useRef(false), generation=useRef(0);
 const reviews=useRef(new Map<string,string>());
 const lastAutomatic=useRef(0);
 const enabledRef=useRef(enabled);enabledRef.current=enabled;
 const load=async(eventId?:string):Promise<void>=>{
   const token=currentToken();
   if(!enabledRef.current||!token||storedRole()!=='admin')return;
   if(!navigator.onLine){if(eventId)setFeedError('Sin conexión. Vuelve a marcar el aviso cuando se recupere.');return;}
   if(busy.current){if(eventId)reviews.current.set(eventId,token);return;}
   busy.current=true;const g=generation.current;
   try{
     const result=await onlineAgendaEvents<AgendaFeed>(token,eventId);
     if(g===generation.current&&enabledRef.current&&currentToken()===token){setFeed(result);setFeedError('');}
   }catch{
     if(g===generation.current&&enabledRef.current&&currentToken()===token)setFeedError(eventId?'No se pudo confirmar la revisión. Actualiza los avisos antes de reintentar.':'No se pudieron sincronizar los avisos. Reintenta.');
   }finally{
     busy.current=false;
     // Requests from a previous login or disabled view must never be replayed.
     for(const [id,queuedToken] of reviews.current){
       reviews.current.delete(id);
       if(enabledRef.current&&queuedToken===currentToken()&&storedRole()==='admin'){void load(id);break;}
     }
   }
 };
 useEffect(()=>{
   generation.current++;reviews.current.clear();lastAutomatic.current=0;
   if(!enabled){setFeed(null);setFeedError('');return;}
   const refresh=()=>{
     if(document.hidden||!navigator.onLine||busy.current)return;
     const now=Date.now();if(now-lastAutomatic.current<1000)return;
     lastAutomatic.current=now;void load();
   };
   refresh();const t=window.setInterval(refresh,15000);
   window.addEventListener('focus',refresh);window.addEventListener('online',refresh);document.addEventListener('visibilitychange',refresh);
   return()=>{generation.current++;reviews.current.clear();window.clearInterval(t);window.removeEventListener('focus',refresh);window.removeEventListener('online',refresh);document.removeEventListener('visibilitychange',refresh);};
 },[enabled]);
 const eventFor=(a:Appointment)=>feed?.events.find(e=>e.appointment_id===a.serverId&&e.kind==='created');
 const isUnread=(a:Appointment)=>{const e=eventFor(a);return e?!e.reviewed_at:!reviewed.has(key(a));};
 const [sound,setSound]=useState(()=>{try{return localStorage.getItem(SOUND_KEY)==='1';}catch{return false;}});
 const [armed,setArmed]=useState(false);
 const [toast,setToast]=useState<string|null>(null);
 const context=useRef<AudioContext|null>(null);
 const seen=useRef(new Set<string>());
 const since=useRef(Date.now());
 const active=useRef(false);
 const online=enabled?appointments.filter(a=>a.bookingChannel==='portal'&&!!a.serverId&&a.dateKey>=today()).sort((a,b)=>(a.dateKey+a.time).localeCompare(b.dateKey+b.time)):[];
 const pending=online.filter(a=>eligible(a)&&isUnread(a));
 function play(){const c=context.current;if(!c||c.state!=='running')return;[660,880].forEach((freq,i)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.14;o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.23);});}
 async function toggleSound(){if(sound&&armed){setSound(false);setArmed(false);try{localStorage.setItem(SOUND_KEY,'0');}catch{}return;}
 try{const c=context.current||(context.current=new AudioContext());await c.resume();if(c.state!=='running')return;setSound(true);setArmed(true);localStorage.setItem(SOUND_KEY,'1');play();}catch{setArmed(false);}}
 function review(a:Appointment){const e=eventFor(a);if(e){void load(e.id);return;}const next=readReviews();reviewed.forEach(id=>next.add(id));next.add(key(a));try{localStorage.setItem(REVIEW_KEY,JSON.stringify([...next]));}catch{}setReviewed(next);if(toast===key(a))setToast(null);}
 useEffect(()=>{const onStorage=(e:StorageEvent)=>{if(e.key===REVIEW_KEY)setReviewed(readReviews());};window.addEventListener('storage',onStorage);return()=>window.removeEventListener('storage',onStorage);},[]);
 useEffect(()=>{if(!enabled){active.current=false;seen.current.clear();setToast(null);setArmed(false);return;}if(!active.current){active.current=true;since.current=Date.now();seen.current.clear();}
   const fresh=pending.filter(a=>!seen.current.has(key(a))&&Number.isFinite(Date.parse(a.bookingCreatedAt||''))&&Date.parse(a.bookingCreatedAt||'')>=since.current);
   online.forEach(a=>seen.current.add(key(a)));
   if(fresh.length){setToast(key(fresh[fresh.length-1]));if(sound&&armed)try{play();}catch{}}
 },[enabled,appointments,reviewed,sound,armed,feed]);
 useEffect(()=>{if(!toast)return;const t=window.setTimeout(()=>setToast(null),10000);return()=>window.clearTimeout(t);},[toast]);
 useEffect(()=>()=>{if(context.current)void context.current.close().catch(()=>{});},[]);
 return {online,pending,isNew:(a:Appointment)=>enabled&&eligible(a)&&a.dateKey>=today()&&isUnread(a),review,feed,feedError,refreshFeed:()=>void load(),reviewEvent:(id:string)=>void load(id),allAppointments:appointments,sound,armed,toggleSound,toast:pending.find(a=>key(a)===toast),dismiss:()=>setToast(null)};
}
export type OnlineAlerts=ReturnType<typeof useOnlineBookingAlerts>;
export function OnlineBookingBadge({appointment,alerts}:{appointment:Appointment;alerts:OnlineAlerts}){if(appointment.bookingChannel!=='portal')return null;const fresh=alerts.isNew(appointment);return <span className={'lst-online-badge'+(fresh?' lst-online-new':'')} title={fresh?'Reserva online pendiente de revisar':'Reserva realizada desde el portal'}>{fresh?'NUEVA · ONLINE':'ONLINE'}</span>;}
type PanelProps={alerts:OnlineAlerts;serviceNames:(a:Appointment)=>string;open:(a:Appointment)=>void};
export function OnlineBookingPanel({alerts,serviceNames,open}:PanelProps){const [expanded,setExpanded]=useState(false);const [filter,setFilter]=useState<'new'|'all'>('new');const items=(filter==='new'?alerts.pending:alerts.online).filter(a=>!alerts.feed?.events.some(e=>e.appointment_id===a.serverId&&e.kind==='created'));return <div className="lst-online-controls"><button type="button" className="lst-online-button" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>♢ Reservas online · {alerts.feed ? alerts.feed.pendingCount + alerts.pending.filter(a=>!alerts.feed?.events.some(e=>e.appointment_id===a.serverId&&e.kind==='created')).length : alerts.pending.length}</button><button type="button" className="lst-online-button" title={alerts.sound&&alerts.armed?'Desactivar sonido':'Activar sonido y probar'} onClick={()=>void alerts.toggleSound()}>{alerts.sound&&alerts.armed?'🔊 Sonido':'🔇 Activar sonido'}</button>{expanded&&<section className="lst-online-panel" aria-label="Reservas online"><header><strong>Reservas del portal</strong><button type="button" onClick={()=>setExpanded(false)} aria-label="Cerrar reservas online">×</button></header><div className="lst-online-actions"><button type="button" onClick={alerts.refreshFeed}>Actualizar avisos</button><small>{alerts.feedError||(!alerts.feed?'Conectando…':'Historial sincronizado')}</small></div>{alerts.feed&&<div><strong>Actividad del portal · {alerts.feed.pendingCount} sin revisar</strong>{alerts.feed.events.filter(e=>filter==='all'||!e.reviewed_at).map(e=>{const a=alerts.allAppointments.find(a=>a.serverId===e.appointment_id);return <article key={e.id}><span className={'lst-online-badge'+(!e.reviewed_at?' lst-online-new':'')}>{eventNames[e.kind]}</span><strong>{a?.clientName||'Cita del portal'}</strong><small>{eventTime(e.starts_at)}</small>{e.kind==='changed'&&e.previous_start&&e.previous_start!==e.starts_at&&<small>Antes: {eventTime(e.previous_start)}</small>}<div className="lst-online-actions">{a&&<button type="button" onClick={()=>{open(a);setExpanded(false);}}>Ver cita</button>}{!e.reviewed_at&&<button type="button" onClick={()=>alerts.reviewEvent(e.id)}>Marcar como visto</button>}</div></article>})}</div>}<div className="lst-online-actions"><button type="button" aria-pressed={filter==='new'} onClick={()=>setFilter('new')}>Sin revisar ({alerts.pending.length})</button><button type="button" aria-pressed={filter==='all'} onClick={()=>setFilter('all')}>Todas online</button></div>{items.length===0&&<p>No hay reservas en esta lista.</p>}{items.map(a=><article key={key(a)}><OnlineBookingBadge appointment={a} alerts={alerts}/><strong>{a.clientName||'Sin nombre'}</strong><small>{a.dateKey.split('-').reverse().join('/')} · {a.time}</small><small>{serviceNames(a)}</small><div className="lst-online-actions"><button type="button" onClick={()=>{open(a);setExpanded(false);}}>Ver cita</button>{alerts.isNew(a)&&<button type="button" onClick={()=>alerts.review(a)}>Marcar como vista</button>}</div></article>)}</section>}</div>;}
export function OnlineBookingToast({alerts,serviceNames,open}:PanelProps){const a=alerts.toast;if(!a)return null;return <aside className="lst-online-toast" role="status"><header><strong>¡Tienes una nueva cita online!</strong><button type="button" aria-label="Cerrar aviso" onClick={alerts.dismiss}>×</button></header><div>{a.clientName||'Sin nombre'} · {serviceNames(a)}</div><small>{a.dateKey.split('-').reverse().join('/')} · {a.time}</small><div className="lst-online-actions"><button type="button" onClick={()=>{open(a);alerts.dismiss();}}>Ver cita en agenda</button><button type="button" onClick={()=>alerts.review(a)}>Marcar como vista</button></div></aside>;}
