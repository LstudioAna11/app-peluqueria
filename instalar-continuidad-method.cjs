// 360studio · Continuidad METHOD. Ejecutar desde la raíz de Bolt.
const fs=require('node:fs'),path=require('node:path');
const file=path.join('src','MethodPortal.tsx');
const original=fs.readFileSync(file,'utf8');
const marker='// METHOD_CONTINUITY_V1';
if(original.includes(marker)){
 if(!original.includes('<MethodContinuity program={draft}')||!original.includes('data-method-continuity-phase={i}'))throw Error('Instalación parcial. Revisa MethodPortal.tsx.');
 console.log('Continuidad METHOD ya instalada.');process.exit(0);
}
if(!original.includes('function methodAgendaCandidates(')||!original.includes('function methodEvolutionDate('))throw Error('Instala primero METHOD + Agenda y Evolución METHOD. No se modificó ningún archivo.');
function one(s,a,b){if(s.split(a).length!==2)throw Error('Versión no reconocida: '+a.slice(0,100)+'. No se modificó ningún archivo.');return s.replace(a,b);}
const component=String.raw`// METHOD_CONTINUITY_V1: local, manual review of the loaded plan and agenda.
function methodContinuity(program:Program,appointments:MethodAgendaAppointment[],clientId:string,today:string,nowTime:string){
 if(program.paused)return [];
 const candidates=methodAgendaCandidates(appointments,clientId,today,nowTime);
 const open=program.phases.map((phase,index)=>({phase,index})).filter(x=>x.phase.state==='pending'||x.phase.state==='reschedule');
 return open.map(({phase,index})=>{
  const date=methodEvolutionDate(phase.date),time=phase.time;
  const hasTime=/^([01]\d|2[0-3]):[0-5]\d$/.test(time||'');
  const matches=date&&hasTime?candidates.filter(a=>a.dateKey===date&&a.time===time):[];
  const shared=!!date&&hasTime&&open.some(x=>x.index!==index&&x.phase.state==='pending'&&x.phase.date===date&&x.phase.time===time);
  let rank:number,label:string;
  if(phase.state==='reschedule'){rank=0;label='Reprogramar';}
  else if(date&&(date<today||(date===today&&hasTime&&time<nowTime))){rank=1;label='Fecha u hora del plan pasada';}
  else if(!date||!hasTime){rank=2;label='Concretar fecha y hora';}
  else if(shared||matches.length>1){rank=3;label='Revisar coincidencias de horario';}
  else if(!matches.length){rank=4;label='Sin coincidencia en agenda cargada';}
  else{rank=5;label='Coincidencia de horario · verificar servicio';}
  return {index,phase,rank,label,date,hasTime};
 }).sort((a,b)=>a.rank-b.rank||(a.date||'9999').localeCompare(b.date||'9999')||a.index-b.index);
}
function MethodContinuity({program,appointments,clientId}:{program:Program;appointments:MethodAgendaAppointment[];clientId:string}){
 const now=new Date(),today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(now),nowTime=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
 const rows=methodContinuity(program,appointments,clientId,today,nowTime),review=rows.filter(x=>x.rank<5).length;
 return <details className="method-fold method-agenda-guide"><summary>Continuidad del tratamiento{!program.paused&&rows.length>0?' · '+review+' por revisar':''}</summary>
 <p className="method-note">Revisión manual de las fases y de la agenda cargada. Una coincidencia de horario no confirma que la cita corresponda al tratamiento. No se envían mensajes ni se modifican citas.</p>
 {program.paused?<p>Programa en pausa: no se sugieren seguimientos.</p>:rows.length===0?<p>{program.phases.length?'No hay fases pendientes en el plan.':'Todavía no hay fases registradas.'}</p>:<>
 <p className="method-note">{review} de {rows.length} fases necesitan revisar su planificación. Las demás tienen una coincidencia de horario que debes verificar.</p>
 {rows.map(x=><div className="method-agenda-option" key={x.index}><div><strong>Sesión {x.index+1} · {x.phase.title}</strong><p>{x.label}</p>{x.date&&<small>{fmt(x.date)}{x.hasTime?' · '+x.phase.time+' h':''}</small>}</div><button type="button" onClick={event=>{const target=event.currentTarget.closest('fieldset')?.querySelector<HTMLDetailsElement>('[data-method-continuity-phase="'+x.index+'"]');if(target){target.open=true;target.querySelector('summary')?.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'auto'});}}}>Revisar fase</button></div>)}
 </>}
 <p className="method-note">Este resumen revisa las fases del plan, no la recuperación capilar ni la asistencia real. Comprueba los datos antes de contactar con la clienta.</p></details>;
}
`;
let next=one(original,'function MethodAgendaGuide(',component+'function MethodAgendaGuide(');
next=one(next,'<MethodFollowup program={draft} admin/></div>','<MethodFollowup program={draft} admin/><MethodContinuity program={draft} appointments={agendaAppointments} clientId={clientId}/></div>');
next=one(next,'<details className="method-edit-stage" key={i}><summary>Sesión {i+1}', '<details className="method-edit-stage" key={i} data-method-continuity-phase={i}><summary>Sesión {i+1}');
const backup=path.join('respaldo-continuidad-method-'+Date.now(),file);
fs.mkdirSync(path.dirname(backup),{recursive:true});fs.writeFileSync(backup,original);
try{fs.writeFileSync(file,next);}catch(e){fs.writeFileSync(file,original);throw e;}
console.log('Continuidad METHOD instalada. Respaldo: '+backup+' · Ejecuta npm run build.');