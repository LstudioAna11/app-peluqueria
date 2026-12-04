import React,{useEffect,useState} from 'react';
import type {Appointment,ClientRecord} from './App';
import {clientOpportunities,agendaGaps,madridDay,shiftDay,clock} from './crmInsights';
import {demandCall,type DemandList} from './demandApi';
import {offlineConsultation,OFFLINE_EVENT} from './offlineSession';
interface Props{appointments:Appointment[];clients:ClientRecord[];timeBlocks:{dateKey:string;time:string;durationMinutes:number}[];workingRanges:(d:Date)=>{start:number;end:number}[];isDateBlockedByHoliday:(key:string)=>boolean;onClient:(c:ClientRecord)=>void;onAgenda:(day:string)=>void;onDemand:()=>void;}
const date=(s:string)=>s.split('-').reverse().join('/');
export default function StudioCrmOpportunities(p:Props){
 const [threshold,setThreshold]=useState<number|'habitual'>(60),[now,setNow]=useState(()=>new Date()),[reload,setReload]=useState(0),[expanded,setExpanded]=useState(false);
 const [offline,setOffline]=useState(()=>offlineConsultation());const [demand,setDemand]=useState<{total?:number;error?:string}>({});
 const today=madridDay(now);
 useEffect(()=>{const update=()=>{setNow(new Date());setOffline(offlineConsultation());};const timer=window.setInterval(update,60000);window.addEventListener('focus',update);window.addEventListener(OFFLINE_EVENT,update);window.addEventListener('online',update);return()=>{clearInterval(timer);window.removeEventListener('focus',update);window.removeEventListener(OFFLINE_EVENT,update);window.removeEventListener('online',update);};},[]);
 useEffect(()=>{let alive=true;setDemand({});if(offline)return;demandCall<DemandList>('list',{from:shiftDay(today,-29),to:today,filter:'blocked',search:'',page:1}).then(v=>{if(alive)setDemand(Number.isSafeInteger(v.total)&&v.total>=0?{total:v.total}:{error:'Respuesta no válida'});}).catch(()=>{if(alive)setDemand({error:'No se pudo consultar'});});return()=>{alive=false;};},[today,reload,offline]);
 const candidates=clientOpportunities(p.clients,p.appointments,today,threshold),gaps=agendaGaps(p.appointments,p.timeBlocks,p.workingRanges,p.isDateBlockedByHoliday,now);
 return <section className="crm-card crm-smart" aria-label="Oportunidades del Studio" style={{borderColor:'#967653',display:'grid',gap:15}}>
  <div className="crm-section-title"><div><small style={{letterSpacing:'.1em',color:'#E5BFAB'}}>360studio · CRM INTELIGENTE</small><h3 style={{marginTop:4}}>Oportunidades del Studio</h3></div><button type="button" className="crm-button" onClick={()=>{setNow(new Date());setOffline(offlineConsultation());setReload(x=>x+1);}}>Actualizar análisis</button></div>
  <small>Seguimiento de hoy, independiente de las fechas del informe. Sugerencias para revisar, no mensajes automáticos.</small>
  {offline?<p role="status" className="crm-note">Consulta sin conexión. Conecta y sincroniza la agenda antes de calcular oportunidades.</p>:<>
   <div className="crm-grid crm-three">
    <article className="crm-card crm-metric"><span className="crm-label">Clientas a revisar</span><strong style={{color:'#E5BFAB'}}>{candidates.length}</strong><small>Sin cita futura y con visita previa registrada.</small></article>
    <article className="crm-card crm-metric"><span className="crm-label">Huecos de 45 min o más</span><strong style={{color:'#E5BFAB'}}>{gaps.length}</strong><small>Próximos 7 días, según agenda cargada.</small></article>
    <article className="crm-card crm-metric"><span className="crm-label">Intentos con bloqueo</span><strong style={{color:'#E5BFAB'}}>{demand.total??'—'}</strong><small>{demand.error|| (demand.total===undefined?'Consultando…':'Últimos 30 días · servidor')}</small><button type="button" className="crm-button" style={{marginTop:9}} onClick={p.onDemand}>Revisar demanda perdida →</button></article>
   </div>
   <div className="crm-grid crm-two">
    <div><div className="crm-section-title"><h4>Seguimiento de clientas</h4><label style={{fontSize:12}}>Criterio <select aria-label="Criterio de seguimiento" value={threshold} onChange={e=>{setThreshold(e.target.value==='habitual'?'habitual':Number(e.target.value));setExpanded(false);}} style={{background:'#29231F',color:'#FFF8EE',border:'1px solid #806340',padding:7,borderRadius:6}}>{[30,45,60,90,120].map(n=><option key={n} value={n}>{n} días</option>)}<option value="habitual">Ritmo habitual</option></select></label></div>
     <small>{threshold==='habitual'?'Estima el ritmo personal con al menos tres fechas distintas de visita. Las fechas indicadas por Ana tienen prioridad. Es una sugerencia, no una pauta técnica.':'Incluye próximas visitas sugeridas vencidas si hay fecha válida. No presupone la frecuencia ideal de cada servicio.'}</small>
     {candidates.slice(0,expanded?candidates.length:6).map(({client,last,days,due,suggested,rhythm,expected})=><div key={client.serverId||client.registroId||client.idNum} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:9,padding:'12px 0',borderBottom:'1px solid #554535'}}><div><strong>{client.nombre} {client.apellidos}</strong><small>{days} días · última visita {date(last)}{due&&suggested?' · revisión sugerida '+date(suggested):''}{rhythm&&expected?' · ritmo habitual aprox. '+rhythm+' días · estimada '+date(expected):''}</small></div><button type="button" className="crm-button" onClick={()=>p.onClient(client)}>Ver ficha</button></div>)}
     {!candidates.length&&<p className="crm-empty">No hay clientas que cumplan estos criterios con los datos actuales.</p>}{candidates.length>6&&<button type="button" className="crm-button" style={{marginTop:10}} onClick={()=>setExpanded(v=>!v)}>{expanded?'Ver menos':'Ver todas ('+candidates.length+')'}</button>}
    </div>
    <div><h4>Huecos para aprovechar</h4><small>Descuenta citas pendientes, confirmadas y bloqueos. Confirma la disponibilidad en Agenda antes de ofrecer una hora.</small>
     {gaps.slice(0,6).map(g=><div key={g.date+g.start} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,padding:'12px 0',borderBottom:'1px solid #554535'}}><div><strong>{date(g.date)} · {clock(g.start)}–{clock(g.end)}</strong><small>{g.minutes} min continuos</small></div><button type="button" className="crm-button" onClick={()=>p.onAgenda(g.date)}>Ver día</button></div>)}
     {!gaps.length&&<p className="crm-empty">No se han detectado huecos fiables de 45 minutos.</p>}{gaps.length>6&&<small style={{marginTop:8}}>Se muestran los seis primeros de {gaps.length} huecos.</small>}
    </div>
   </div><small>Revisa las preferencias y permisos de contacto de cada clienta antes de escribirle. Los cálculos de visitas y huecos utilizan los datos cargados de la intranet y no son una confirmación del servidor.</small>
  </>}
 </section>;
}
