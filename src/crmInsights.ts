// lst-crm-inteligente-v1 — deterministic suggestions from the administrative snapshot.
import type {Appointment,ClientRecord} from './App';
export const madridDay=(d:Date)=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
export function shiftDay(day:string,n:number){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
export function visitDay(value:unknown):string|null{
 if(typeof value!=='string')return null;
 const s=value.trim(),m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
 const key=m?`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`:s;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(key))return null;
 const t=new Date(key+'T12:00:00Z');return Number.isFinite(t.getTime())&&t.toISOString().slice(0,10)===key?key:null;
}
const email=(v:string|undefined)=>String(v||'').trim().toLowerCase();
const active=(a:Appointment)=>a.lifecycleStatus!=='cancelled'&&a.lifecycleStatus!=='no_show'&&a.saturdayApproval?.status!=='rejected';
export function clientOpportunities(clients:ClientRecord[],appointments:Appointment[],today:string,threshold:number|'habitual'){
 const counts=new Map<string,number>();for(const c of clients){const e=email(c.email);if(e)counts.set(e,(counts.get(e)||0)+1);}
 return clients.filter(c=>!c.archivedAt).flatMap(c=>{
  const e=email(c.email);const same=(a:Appointment)=>a.clientId?!!c.serverId&&a.clientId===c.serverId:!!e&&counts.get(e)===1&&email(a.email)===e;
  const future=appointments.some(a=>active(a)&&!a.completedAt&&a.dateKey>=today&&(same(a)||(!a.clientId&&!!e&&email(a.email)===e)));
  if(future)return [];
  const visits=[...(c.pastVisits||[]).map(v=>visitDay(v.date)),visitDay(c.ultimaVisita),...appointments.filter(a=>same(a)&&active(a)&&!!a.completedAt).map(a=>visitDay(a.dateKey))].filter((d):d is string=>!!d&&d<=today).sort();
  const last=visits[visits.length-1];const suggested=visitDay(c.proximaVisitaSugerida);
  if(!last)return [];
  const days=Math.round((Date.parse(today)-Date.parse(last))/86400000);
  const due=!!suggested&&suggested>=last&&suggested<=today;
  // lst-crm-ritmo-v1: a recorded recommendation takes precedence over an estimate.
  let rhythm:number|null=null, expected:string|null=null;
  if(threshold==='habitual'&&!due){
   if(suggested&&suggested>=last)return []; // Explicit future recommendation: do not advance it.
   const distinct=[...new Set(visits)].slice(-5);
   if(distinct.length<3)return [];
   const gaps=distinct.slice(1).map((d,i)=>Math.round((Date.parse(d)-Date.parse(distinct[i]))/86400000)).sort((a,b)=>a-b);
   const middle=Math.floor(gaps.length/2);
   rhythm=Math.round(gaps.length%2?gaps[middle]:(gaps[middle-1]+gaps[middle])/2);
   if(rhythm<7||rhythm>365)return []; // Very short or sparse histories are not reliable estimates.
   expected=shiftDay(last,rhythm);
   if(expected>today)return [];
  }else if(!due&&typeof threshold==='number'&&days<threshold)return [];
  return [{client:c,last,days,due,suggested:due?suggested:null,rhythm,expected}];
 }).sort((a,b)=>Number(b.due)-Number(a.due)||b.days-a.days);
}
type Block={dateKey:string;time:string;durationMinutes:number};
type Range={start:number;end:number};
function minute(value:string){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))return NaN;const [h,m]=value.split(':').map(Number);return h*60+m;}
export const clock=(n:number)=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;
export function agendaGaps(appointments:Appointment[],blocks:Block[],ranges:(date:Date)=>Range[],closed:(key:string)=>boolean,now:Date,minGap=45){
 const today=madridDay(now),parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now),current=minute(parts);
 const gaps:{date:string;start:number;end:number;minutes:number}[]=[];
 for(let i=0;i<7;i++){
  const key=shiftDay(today,i);if(closed(key))continue;
  const taken=[...appointments.filter(a=>a.dateKey===key&&active(a)&&!a.completedAt).map(a=>({time:a.time,durationMinutes:a.durationMinutes})),...blocks.filter(b=>b.dateKey===key)];
  const occupied=taken.map(t=>({start:minute(t.time),duration:t.durationMinutes}));
  if(occupied.some(t=>!Number.isFinite(t.start)||!Number.isFinite(t.duration)||Number(t.duration)<=0))continue; // Unknown duration: don't suggest this day.
  const free=new Uint8Array(1440);
  for(const r of ranges(new Date(key+'T12:00:00'))){if(!Number.isFinite(r.start)||!Number.isFinite(r.end))continue;for(let m=Math.max(0,Math.ceil(r.start),i===0?Math.ceil(current/15)*15:0);m<Math.min(1440,Math.floor(r.end));m++)free[m]=1;}
  for(const t of occupied)for(let m=Math.max(0,t.start);m<Math.min(1440,Math.ceil(t.start+Number(t.duration)));m++)free[m]=0;
  let start=-1;for(let m=0;m<=1440;m++){if(free[m]&&start<0)start=m;else if(!free[m]&&start>=0){const s=Math.ceil(start/15)*15,e=Math.floor(m/15)*15;if(e-s>=minGap)gaps.push({date:key,start:s,end:e,minutes:e-s});start=-1;}}
 }
 return gaps;
}
