import {useEffect,useRef,useState} from 'react';
import {CalendarDays,CheckCircle2,Clock,RefreshCw,Sparkles} from 'lucide-react';
import {currentToken} from './studioApi';
import {offlineConsultation} from './offlineSession';
import './method-portal.css';
type GiftInfo={title:string;description:string;unlocked:boolean};
type Phase={gift?:GiftInfo|null;title:string;services:string[];state:'done'|'reschedule'|'pending';date:string|null;dateType:'completed'|'planned'|'suggested';time:string};
type Program={id:string;title:string;start:string|null;paused:boolean;phases:Phase[];recovery:null|{title:string;total:number;frequency:number;state:string;start:string|null;end:string|null;sessions:{number:number;date:string|null;services:string[];gift?:GiftInfo|null}[]};routine:null|{products:string[];frequency:string;instructions:string[]}};

async function call<T>(action:string,body:Record<string,unknown>={},signal?:AbortSignal):Promise<T>{
 if(offlineConsultation())throw new Error('Conéctate a Internet para consultar METHOD.');
 const token=currentToken(),url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY;
 if(!token||!url||!key)throw new Error('Vuelve a iniciar sesión.');
 const res=await fetch(`${url}/functions/v1/studio-method-publish`,{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:`Bearer ${token}`},body:JSON.stringify({action,...body}),signal,cache:'no-store'});
 const data=await res.json();if(!res.ok)throw new Error(data.error||'No se pudo conectar con METHOD.');return data as T;
}
const fmt=(v:string|null)=>v?new Date(v+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'}):'';
const errText=(e:unknown)=>e instanceof Error?e.message:'No se pudo conectar con METHOD.';
function Progress({n,total}:{n:number;total:number}){const percent=total>0?Math.max(0,Math.min(100,Math.round(n/total*100))):0;return <div className="method-progress"><div><span>Tu progreso</span><strong>{n} de {total} · {percent}%</strong></div><progress max={100} value={percent} aria-label="Progreso del programa"/></div>}
/* METHOD_GIFT_SESSION_STATE_V1 */
function SessionGift({gift,completed=false}:{gift?:GiftInfo|null;completed?:boolean}){
 if(!gift?.title)return null;
 return <aside className="method-gift"><strong>🎁 Tu obsequio METHOD L´STUDIO</strong><p>{gift.title}</p>{gift.description&&<p>{gift.description}</p>}<small>{completed?'Sesión realizada':gift.unlocked?'Obsequio desbloqueado':'Beneficio por reserva anticipada · pendiente de confirmar'}</small></aside>;
}
// METHOD_FOLLOWUP_V1: derived from the published plan; never a booking confirmation.
function methodFollowup(program:Program,today:string){
 const pending=program.phases.filter(phase=>phase.state==='pending');
 const reschedule=program.phases.filter(phase=>phase.state==='reschedule');
 const overdue=pending.filter(phase=>phase.date&&/^\d{4}-\d{2}-\d{2}$/.test(phase.date)&&phase.date<today);
 const next=program.phases.find(phase=>phase.state==='pending'||phase.state==='reschedule');
 return {done:program.phases.filter(phase=>phase.state==='done').length,pending:pending.length,reschedule:reschedule.length,overdue:overdue.length,next};
}
const methodToday=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function MethodFollowup({program,admin=false}:{program:Program;admin?:boolean}){
 const status=methodFollowup(program,methodToday()),next=status.next;
 return <div className="method-followup">
 <div className="method-followup-counts"><span><strong>{status.done}</strong> Realizadas</span><span><strong>{status.pending}</strong> Pendientes</span><span><strong>{status.reschedule}</strong> Reprogramar</span></div>
 {program.paused?<p className="method-note">Programa en pausa. No hay una próxima fase activa.</p>:<>
 {status.overdue>0&&<p className="method-note">{status.overdue===1?'Hay una fecha del plan pendiente de revisar.':'Hay '+status.overdue+' fechas del plan pendientes de revisar.'} {admin?'Comprueba la agenda antes de actualizar el plan.':'Consulta con el Studio para actualizar tu planificación.'}</p>}
 {next?<div className="method-next"><CalendarDays size={18}/><div><small>{next.state==='reschedule'?'FASE POR REPROGRAMAR':'PRÓXIMA FASE DEL PLAN'}</small><strong>{next.title}</strong>{next.state==='reschedule'?<p>Fecha y hora pendientes de acordar.</p>:next.date?<p>{next.dateType==='planned'?'Fecha del plan: ':'Fecha orientativa: '}{fmt(next.date)}{typeof next.time==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(next.time)?' · '+next.time+' h'+(next.dateType==='suggested'?' (orientativa)':''):' · Hora por concretar'}</p>:<p>Fecha y hora por concretar.</p>}<p className="method-note">{admin?'Revisa la agenda para confirmar la cita.':'La reserva se confirma por separado en tu agenda.'}</p></div></div>:program.phases.length>0?<p className="method-note">Todas las fases del plan figuran como realizadas.</p>:<p className="method-note">Aún no hay fases en este plan.</p>}
 </>}
 </div>;
}
// METHOD_EVOLUTION_V1: read-only treatment history, not clinical outcomes.
type MethodVisit = {id?:string;date:string;service:string;notes:string};
function methodEvolutionDate(value:unknown):string|null {
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const parsed=new Date(value+'T12:00:00Z');
 return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===value?value:null;
}
function methodEvolution(program:Program){
 const phases=program.phases.filter(p=>p.state==='done').map(p=>({title:p.title,date:methodEvolutionDate(p.date),services:p.services}));
 const recovery=(program.recovery?.sessions||[]).map(s=>({title:'Sesión '+s.number,date:methodEvolutionDate(s.date),services:s.services}));
 const sort=(items:typeof phases)=>items.sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 return {phases:sort(phases),recovery:sort(recovery)};
}
function MethodEvolution({program,visits,admin=false}:{program:Program;visits?:MethodVisit[];admin?:boolean}){
 const history=methodEvolution(program);
 const sections=[{title:'Fases realizadas del programa',items:history.phases},{title:'Sesiones registradas de recuperación',items:history.recovery}];
 const matches=(date:string|null)=>admin&&date?(visits||[]).filter(v=>methodEvolutionDate(v.date)===date):[];
 return <details className="method-fold method-evolution"><summary>Evolución del tratamiento</summary>
 <p className="method-note">Historial de sesiones registradas. El progreso del plan no mide por sí solo la mejoría capilar.{admin?' Las visitas del pasaporte pueden incluir cambios aún sin guardar.':''}</p>
 {history.phases.length===0&&history.recovery.length===0?<p>Todavía no hay sesiones realizadas registradas.</p>:sections.filter(s=>s.items.length>0).map(section=><div key={section.title}><h4>{section.title} · {section.items.length}</h4>{section.items.map((item,i)=>{const related=matches(item.date);return <div className="method-evolution-item" key={i}><CheckCircle2 size={17}/><div><strong>{item.title}</strong><p>{item.date?fmt(item.date):'Fecha sin registrar'}</p>{item.services.length>0&&<p>{item.services.join(' · ')}</p>}{related.length>0&&<details className="method-evolution-visits"><summary>Visitas del mismo día ({related.length})</summary><p className="method-note">Coincidencia de fecha, no vinculación confirmada con METHOD.</p>{related.map((v,j)=><div key={v.id||j}><strong>{v.service||'Visita registrada'}</strong>{v.notes?.trim()&&<p>{v.notes}</p>}</div>)}</details>}</div></div>;})}</div>)}
 <p className="method-note">Las valoraciones y fotografías siguen en el pasaporte capilar. No se crean ni se comparten nuevas notas desde este resumen.</p></details>;
}
export function MethodPortal(){
 const [programs,setPrograms]=useState<Program[]|null>(null),[error,setError]=useState(''),[revision,setRevision]=useState(0);
 useEffect(()=>{const abort=new AbortController();setPrograms(null);setError('');call<{programs:Program[]}>('read',{},abort.signal).then(d=>{if(!abort.signal.aborted)setPrograms(d.programs);}).catch(e=>{if(!abort.signal.aborted)setError(errText(e));});return()=>abort.abort();},[revision]);
 return <section className="method-portal"><header className="method-heading"><Sparkles size={19}/><div><span style={{display:"block",fontSize:"10px",fontWeight:600,letterSpacing:"0.22em",lineHeight:1.3,marginBottom:"3px",color:"#e4c687"}}>PROGRAMA</span><h3>METHOD</h3><p>Tu programa capilar personalizado</p></div><button type="button" title="Actualizar" aria-label="Actualizar programa" onClick={()=>setRevision(v=>v+1)}><RefreshCw size={17}/></button></header>
 {error?<div role="alert" className="method-card"><p>{error}</p><button type="button" onClick={()=>setRevision(v=>v+1)}>Reintentar</button></div>:programs===null?<p role="status">Consultando tu programa…</p>:!programs.length?<div className="method-card"><h3>Tu próximo paso empieza aquí</h3><p>Todavía no tienes un programa METHOD compartido. Ana te indicará cuál es el adecuado para ti.</p></div>:programs.map(p=>{const applicable=p.phases,complete=applicable.filter(x=>x.state==='done').length;return <article className="method-card" key={p.id}><h3>{p.title}</h3>{p.start&&<p>Inicio · {fmt(p.start)}</p>}{p.paused&&<p className="method-note">Programa en pausa. Consulta con el salón para retomarlo.</p>}{applicable.length>0&&<Progress n={complete} total={applicable.length}/>}<MethodFollowup program={p}/>
 <MethodEvolution program={p}/>{p.phases.length>0&&<details className="method-fold" open><summary>Mi plan de tratamientos</summary>{p.phases.map((s,i)=><div className="method-stage" key={i}>{s.state==='done'?<CheckCircle2 color="#9acb98" size={18}/>:<Clock size={18}/>}<div><strong>{s.title}</strong><p>{s.state==='done'?'Realizada':s.state==='reschedule'?'Pendiente de reprogramar':'Pendiente'}{s.date?' · '+fmt(s.date):''}{/* METHOD_PHASE_HOURS_PORTAL_V1 */}{s.date && s.state !== 'reschedule' ? (typeof s.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time) ? ' · '+s.time+' h'+(s.state==='done'?' (hora prevista)':s.dateType==='suggested'?' (orientativa)':'') : s.state==='pending'?' · Hora por concretar':'') : ''}</p>{s.services.length>0&&<p>{s.services.join(' · ')}</p>}<SessionGift gift={s.gift} completed={s.state==='done'}/></div></div>)}</details>}
 {p.recovery&&<details className="method-fold" open><summary>Mi recuperación capilar</summary><p>{p.recovery.title} · {p.recovery.state==='finalizado'?'Finalizado':p.recovery.state==='mantenimiento'?'Mantenimiento':'En seguimiento'}</p><Progress n={p.recovery.sessions.length} total={p.recovery.total}/>{p.recovery.frequency>0&&<p>Frecuencia recomendada: cada {p.recovery.frequency} días.</p>}{p.recovery.sessions.map((s,i)=><div className="method-stage" key={i}><CheckCircle2 size={18}/><div><strong>Sesión {s.number}</strong><p>{fmt(s.date)}</p><p>{s.services.join(' · ')}</p><SessionGift gift={s.gift}/></div></div>)}</details>}
 {p.routine&&(p.routine.products.length>0||p.routine.instructions.length>0)&&<details className="method-fold"><summary>Mi rutina en casa</summary>{p.routine.products.map((s,i)=><p key={i}>• {s}</p>)}{p.routine.frequency&&<p>Mascarilla: {p.routine.frequency}</p>}{p.routine.instructions.map((s,i)=><p key={'i'+i}>{s}</p>)}</details>}</article>})}
 </section>;
}
export function MethodLinkAdmin({clientId,clientName,evolutionVisits=[]}:{clientId:string;clientName:string;evolutionVisits?:MethodVisit[]}){
 const [code,setCode]=useState(''),[status,setStatus]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[editorRev,setEditorRev]=useState(0);const lock=useRef(false);
 async function run(action:string){if(lock.current)return;lock.current=true;setBusy(true);setError('');try{if(action==='code'){if(!confirm('¿Generar código privado para '+clientName+'? El código anterior dejará de funcionar.'))return;const d=await call<{code:string}>('code',{clientId});setCode(d.code);setStatus('Código válido durante 90 días. Pégalo únicamente en el programa correcto de METHOD.');}else if(action==='unlink'){if(!confirm('¿Eliminar el programa publicado de '+clientName+'? Se retirará del portal y se invalidará su código privado. No se eliminará el original de METHOD.'))return;await call('unlink',{clientId});setCode('');setStatus('Programa retirado del portal.');setEditorRev(v=>v+1);}else{const d=await call<{linked:boolean;title:string;updatedAt:string|null}>('status',{clientId});setStatus(d.linked?d.title+' · Actualizado: '+new Date(d.updatedAt||'').toLocaleString('es-ES'):'Sin programa publicado.');}}catch(e){setError(errText(e));}finally{lock.current=false;setBusy(false);}}
 return <details className="method-admin"><summary>METHOD · Compartir programa capilar</summary><p>Genera un código privado para {clientName}. Pégalo en su programa de METHOD, revisa la información y publica.</p><button type="button" disabled={busy} onClick={()=>void run('status')}>Consultar estado</button> <button type="button" disabled={busy} onClick={()=>void run('code')}>Generar código privado</button> <button type="button" disabled={busy} onClick={()=>void run('unlink')}>Eliminar programa del portal</button>{code&&<label>Código privado<input readOnly value={code} onFocus={e=>e.target.select()}/><button type="button" onClick={()=>navigator.clipboard.writeText(code).then(()=>setStatus('Código copiado.')).catch(()=>setStatus('Selecciona y copia el código manualmente.'))}>Copiar código</button></label>}{status&&<p role="status">{status}</p>}{error&&<p role="alert">{error}</p>}<MethodPlanEditor key={clientId+':'+editorRev} clientId={clientId} evolutionVisits={evolutionVisits} onSaved={()=>{setCode('');setStatus('Programa actualizado. El código anterior de METHOD ha quedado invalidado.');}}/></details>;
}

// METHOD_STUDIO_EDITOR_V2
const rows=(s:string)=>s.split('\n');
function GiftEditor({gift,onChange}:{gift?:GiftInfo|null;onChange:(v:GiftInfo|null)=>void}){
 const g=gift||{title:'',description:'',unlocked:false};
 return <div className="method-gift-edit"><strong>🎁 Obsequio de la sesión</strong>
 <label>Nombre del obsequio<input value={g.title} maxLength={300} onChange={e=>onChange({...g,title:e.target.value})}/></label>
 <label>Descripción<textarea value={g.description} maxLength={1500} onChange={e=>onChange({...g,description:e.target.value})}/></label>
 <label className="method-check"><input type="checkbox" checked={g.unlocked} onChange={e=>onChange({...g,unlocked:e.target.checked})}/> Obsequio desbloqueado por el salón</label>
 <button type="button" onClick={()=>onChange(null)}>Quitar obsequio</button></div>;
}
function MethodPlanEditor({clientId,onSaved,evolutionVisits}:{clientId:string;onSaved:()=>void;evolutionVisits:MethodVisit[]}){
 const [draft,setDraft]=useState<Program|null>(null),[stamp,setStamp]=useState<string|null>(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[error,setError]=useState(''),[dirty,setDirty]=useState(false);const lock=useRef(false);
 function change(p:Program){setDraft(p);setDirty(true);setNotice('');}
 async function load(){if(lock.current)return;if(dirty&&!confirm('¿Descartar los cambios sin guardar?'))return;lock.current=true;setBusy(true);setError('');setNotice('');try{const d=await call<{program:Program|null;updatedAt:string|null}>('admin_read',{clientId});setDraft(d.program);setStamp(d.updatedAt);setDirty(false);if(!d.program)setNotice('Esta cliente aún no tiene un programa publicado.');}catch(e){setError(errText(e));}finally{lock.current=false;setBusy(false);}}
 async function save(){if(lock.current||!draft||!stamp||!dirty)return;if(!draft.title.trim()||draft.phases.some(p=>!p.title.trim())){setError('Introduce un nombre para el programa y cada fase.');return;}if(!confirm('¿Guardar y actualizar el programa visible para la persona? El código de publicación anterior de METHOD quedará invalidado para evitar sobrescribir tus cambios.'))return;lock.current=true;setBusy(true);setError('');setNotice('');try{const d=await call<{program:Program;updatedAt:string}>('admin_edit',{clientId,program:draft,updatedAt:stamp});setDraft(d.program);setStamp(d.updatedAt);setDirty(false);setNotice('Cambios guardados y visibles en el portal.');onSaved();}catch(e){setError(errText(e));}finally{lock.current=false;setBusy(false);}}
 const phase=(i:number,patch:Partial<Phase>)=>{if(draft)change({...draft,phases:draft.phases.map((p,j)=>j===i?{...p,...patch}:p)});};
 return <section className="method-editor"><h3>Gestionar plan METHOD</h3><p>Modifica el programa publicado desde L’Studio. No cambia el original de METHOD ni crea citas en la agenda.</p><button type="button" disabled={busy} onClick={()=>void load()}>{draft?'Volver a cargar programa':'Editar programa publicado'}</button>
 {draft&&<fieldset disabled={busy} className="method-edit-fields"><div><h4>Seguimiento del plan {dirty?'· borrador sin guardar':'publicado'}</h4><MethodFollowup program={draft} admin/></div><label>Nombre del programa<input maxLength={300} value={draft.title} onChange={e=>change({...draft,title:e.target.value})}/></label><label>Fecha de inicio<input type="date" value={draft.start||''} onChange={e=>change({...draft,start:e.target.value||null})}/></label><label className="method-check"><input type="checkbox" checked={draft.paused} onChange={e=>change({...draft,paused:e.target.checked})}/> Programa en pausa</label>
 <MethodEvolution program={draft} visits={evolutionVisits} admin/><h4>Sesiones y obsequios</h4>{draft.phases.map((p,i)=><details className="method-edit-stage" key={i}><summary>Sesión {i+1} · {p.title}</summary><label>Nombre de la sesión<input value={p.title} maxLength={300} onChange={e=>phase(i,{title:e.target.value})}/></label><label>Fecha<input type="date" value={p.date||''} onChange={e=>phase(i,{date:e.target.value||null,dateType:p.state==='done'?'completed':'planned'})}/></label><label>Hora<input type="time" value={p.time} onChange={e=>phase(i,{time:e.target.value})}/></label><label>Estado<select value={p.state} onChange={e=>{const state=e.target.value as Phase['state'];phase(i,{state,dateType:state==='done'?'completed':p.date?'planned':'suggested'});}}><option value="pending">Pendiente</option><option value="done">Realizada</option><option value="reschedule">Reprogramar</option></select></label><label>Servicios (uno por línea)<textarea rows={4} value={p.services.join('\n')} onChange={e=>phase(i,{services:rows(e.target.value)})}/></label><GiftEditor gift={p.gift} onChange={gift=>phase(i,{gift})}/><button type="button" onClick={()=>{if(confirm('¿Quitar esta sesión del programa publicado?'))change({...draft,phases:draft.phases.filter((_,j)=>j!==i)});}}>Quitar sesión</button></details>)}
 <button type="button" disabled={draft.phases.length>=60} onClick={()=>change({...draft,phases:[...draft.phases,{title:'Nueva sesión',services:[],state:'pending',date:null,dateType:'suggested',time:'',gift:null}]})}>+ Añadir sesión</button>
 {draft.recovery&&<details className="method-edit-stage"><summary>Recuperación capilar</summary>{draft.recovery.sessions.map((s,i)=><div key={i}><h4>Sesión {s.number}</h4><GiftEditor gift={s.gift} onChange={gift=>{if(draft.recovery)change({...draft,recovery:{...draft.recovery,sessions:draft.recovery.sessions.map((x,j)=>j===i?{...x,gift}:x)}});}}/></div>)}</details>}
 <details className="method-edit-stage"><summary>Rutina en casa</summary><label>Productos (uno por línea)<textarea value={(draft.routine?.products||[]).join('\n')} onChange={e=>change({...draft,routine:{frequency:'',instructions:[],...draft.routine,products:rows(e.target.value)}})}/></label><label>Frecuencia<input value={draft.routine?.frequency||''} onChange={e=>change({...draft,routine:{products:[],instructions:[],...draft.routine,frequency:e.target.value}})}/></label><label>Indicaciones (una por línea)<textarea value={(draft.routine?.instructions||[]).join('\n')} onChange={e=>change({...draft,routine:{products:[],frequency:'',...draft.routine,instructions:rows(e.target.value)}})}/></label></details>
 <button type="button" className="method-save" disabled={!dirty||busy} onClick={()=>void save()}>Guardar cambios en el portal</button>{dirty&&<p>Cambios pendientes de guardar.</p>}</fieldset>}{notice&&<p role="status">{notice}</p>}{error&&<p role="alert">{error}</p>}</section>;
}
