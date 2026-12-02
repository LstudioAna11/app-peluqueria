import React,{useEffect,useRef,useState} from 'react';
import type {Appointment} from './App';
import './online-booking-alerts.css';
const REVIEW_KEY='lst-online-reviewed-v1';
const SOUND_KEY='lst-online-sound-v1';
const key=(a:Appointment)=>a.serverId||a.id;
function readReviews():Set<string>{try{const v=JSON.parse(localStorage.getItem(REVIEW_KEY)||'[]');return new Set(Array.isArray(v)?v.filter(x=>typeof x==='string'):[]);}catch{return new Set();}}
function eligible(a:Appointment){return a.bookingChannel==='portal'&&!!a.serverId&&!a.completedAt&&a.lifecycleStatus!=='cancelled'&&a.lifecycleStatus!=='no_show'&&a.saturdayApproval?.status!=='rejected';}
function today(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
export function useOnlineBookingAlerts(appointments:Appointment[],enabled:boolean){
 const [reviewed,setReviewed]=useState(readReviews);
 const [sound,setSound]=useState(()=>{try{return localStorage.getItem(SOUND_KEY)==='1';}catch{return false;}});
 const [armed,setArmed]=useState(false);
 const [toast,setToast]=useState<string|null>(null);
 const context=useRef<AudioContext|null>(null);
 const seen=useRef(new Set<string>());
 const since=useRef(Date.now());
 const active=useRef(false);
 const online=enabled?appointments.filter(a=>a.bookingChannel==='portal'&&!!a.serverId&&a.dateKey>=today()).sort((a,b)=>(a.dateKey+a.time).localeCompare(b.dateKey+b.time)):[];
 const pending=online.filter(a=>eligible(a)&&!reviewed.has(key(a)));
 function play(){const c=context.current;if(!c||c.state!=='running')return;[660,880].forEach((freq,i)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.14;o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.23);});}
 async function toggleSound(){if(sound&&armed){setSound(false);setArmed(false);try{localStorage.setItem(SOUND_KEY,'0');}catch{}return;}
 try{const c=context.current||(context.current=new AudioContext());await c.resume();if(c.state!=='running')return;setSound(true);setArmed(true);localStorage.setItem(SOUND_KEY,'1');play();}catch{setArmed(false);}}
 function review(a:Appointment){const next=readReviews();reviewed.forEach(id=>next.add(id));next.add(key(a));try{localStorage.setItem(REVIEW_KEY,JSON.stringify([...next]));}catch{}setReviewed(next);if(toast===key(a))setToast(null);}
 useEffect(()=>{const onStorage=(e:StorageEvent)=>{if(e.key===REVIEW_KEY)setReviewed(readReviews());};window.addEventListener('storage',onStorage);return()=>window.removeEventListener('storage',onStorage);},[]);
 useEffect(()=>{if(!enabled){active.current=false;seen.current.clear();setToast(null);setArmed(false);return;}if(!active.current){active.current=true;since.current=Date.now();seen.current.clear();}
   const fresh=pending.filter(a=>!seen.current.has(key(a))&&Number.isFinite(Date.parse(a.bookingCreatedAt||''))&&Date.parse(a.bookingCreatedAt||'')>=since.current);
   online.forEach(a=>seen.current.add(key(a)));
   if(fresh.length){setToast(key(fresh[fresh.length-1]));if(sound&&armed)try{play();}catch{}}
 },[enabled,appointments,reviewed,sound,armed]);
 useEffect(()=>{if(!toast)return;const t=window.setTimeout(()=>setToast(null),10000);return()=>window.clearTimeout(t);},[toast]);
 useEffect(()=>()=>{if(context.current)void context.current.close().catch(()=>{});},[]);
 return {online,pending,isNew:(a:Appointment)=>enabled&&eligible(a)&&a.dateKey>=today()&&!reviewed.has(key(a)),review,sound,armed,toggleSound,toast:pending.find(a=>key(a)===toast),dismiss:()=>setToast(null)};
}
export type OnlineAlerts=ReturnType<typeof useOnlineBookingAlerts>;
export function OnlineBookingBadge({appointment,alerts}:{appointment:Appointment;alerts:OnlineAlerts}){if(appointment.bookingChannel!=='portal')return null;const fresh=alerts.isNew(appointment);return <span className={'lst-online-badge'+(fresh?' lst-online-new':'')} title={fresh?'Reserva online pendiente de revisar':'Reserva realizada desde el portal'}>{fresh?'NUEVA · ONLINE':'ONLINE'}</span>;}
type PanelProps={alerts:OnlineAlerts;serviceNames:(a:Appointment)=>string;open:(a:Appointment)=>void};
export function OnlineBookingPanel({alerts,serviceNames,open}:PanelProps){const [expanded,setExpanded]=useState(false);const [filter,setFilter]=useState<'new'|'all'>('new');const items=filter==='new'?alerts.pending:alerts.online;return <div className="lst-online-controls"><button type="button" className="lst-online-button" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>♢ Nuevas reservas · {alerts.pending.length}</button><button type="button" className="lst-online-button" title={alerts.sound&&alerts.armed?'Desactivar sonido':'Activar sonido y probar'} onClick={()=>void alerts.toggleSound()}>{alerts.sound&&alerts.armed?'🔊 Sonido':'🔇 Activar sonido'}</button>{expanded&&<section className="lst-online-panel" aria-label="Reservas online"><header><strong>Reservas del portal</strong><button type="button" onClick={()=>setExpanded(false)} aria-label="Cerrar reservas online">×</button></header><div className="lst-online-actions"><button type="button" aria-pressed={filter==='new'} onClick={()=>setFilter('new')}>Sin revisar ({alerts.pending.length})</button><button type="button" aria-pressed={filter==='all'} onClick={()=>setFilter('all')}>Todas online</button></div>{items.length===0&&<p>No hay reservas en esta lista.</p>}{items.map(a=><article key={key(a)}><OnlineBookingBadge appointment={a} alerts={alerts}/><strong>{a.clientName||'Sin nombre'}</strong><small>{a.dateKey.split('-').reverse().join('/')} · {a.time}</small><small>{serviceNames(a)}</small><div className="lst-online-actions"><button type="button" onClick={()=>{open(a);setExpanded(false);}}>Ver cita</button>{alerts.isNew(a)&&<button type="button" onClick={()=>alerts.review(a)}>Marcar como vista</button>}</div></article>)}</section>}</div>;}
export function OnlineBookingToast({alerts,serviceNames,open}:PanelProps){const a=alerts.toast;if(!a)return null;return <aside className="lst-online-toast" role="status"><header><strong>¡Tienes una nueva cita online!</strong><button type="button" aria-label="Cerrar aviso" onClick={alerts.dismiss}>×</button></header><div>{a.clientName||'Sin nombre'} · {serviceNames(a)}</div><small>{a.dateKey.split('-').reverse().join('/')} · {a.time}</small><div className="lst-online-actions"><button type="button" onClick={()=>{open(a);alerts.dismiss();}}>Ver cita en agenda</button><button type="button" onClick={()=>alerts.review(a)}>Marcar como vista</button></div></aside>;}
