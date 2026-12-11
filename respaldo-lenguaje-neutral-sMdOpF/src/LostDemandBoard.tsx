// lst-prefijos-internacionales-v1
import { phoneDigits } from './PhoneField';
import React,{useEffect,useRef,useState} from 'react';
import {demandCall,type DemandList,type DemandRow,type DemandDetail,type DemandService} from './demandApi';
import { SlotAlertList } from './SlotAlerts';
import './lostDemand.css';
const reasons:Record<string,string>={none:'Sin bloqueo registrado',available:'Había horas disponibles',closed_weekly:'Cerrado según horario',closed_vacation:'Cerrado por vacaciones',closed_holiday:'Cerrado por festivo oficial',closed_manual:'Cierre marcado en agenda',outside_window:'Fuera del plazo de reserva',no_slots:'Sin hueco suficiente para el servicio',blocked:'Agenda bloqueada',query_error:'No se pudieron consultar los horarios',slot_taken:'El hueco se ocupó al confirmar',request_error:'No se confirmó el envío de la reserva',unclassified:'Motivo no determinado'};
const steps:Record<string,string>={entry:'Entró a reservar',services:'Cambió la selección de servicios',agenda_open:'Abrió la agenda',calendar:'Consultó una fecha',time:'Eligió una hora',submit:'Intentó confirmar',booking_error:'El envío no se confirmó',saved:'Cita guardada',left:'Salió del proceso dentro del portal'};
const statuses:Record<string,string>={all:'Todos los intentos',blocked:'Con bloqueo',unfinished:'Sin terminar',recovered:'Con cita guardada',error:'Con error',in_progress:'Recientes · en curso',closed:'Cerrados sin reserva',cancelled:'Cita cancelada / rechazada / no asistida'};
const actions:Record<string,string>={contact:'Marcada como contactada',close:'Seguimiento cerrado sin reserva',reopen:'Seguimiento reabierto',note:'Nota interna actualizada',link:'Cita vinculada por Ana',unlink:'Vínculo de cita retirado'};
const names=(items:DemandService[]=[])=>items.map(s=>s.name||'Servicio').join(' + ')||'Sin servicios elegidos';
const day=(value:string|null|undefined)=>value?value.slice(0,10).split('-').reverse().join('/'):'—';
const stamp=(value:string)=>new Date(value).toLocaleString('es-ES',{timeZone:'Europe/Madrid',dateStyle:'short',timeStyle:'short'});
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const ago=(n:number)=>{const d=new Date(today()+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-n);return d.toISOString().slice(0,10);};
type Write={id:string;requestId:string;action:string;note:string;appointmentId:string|null};
const demandFilters = [
 { id: 'blocked', label: 'Bloqueos de disponibilidad' },
 { id: 'error', label: 'Errores de reserva' },
] as const;
type DemandFilter = (typeof demandFilters)[number]['id'];

export default function LostDemandBoard(){
 const [alertsOpen, setAlertsOpen] = useState(false);
 const [from,setFrom]=useState(()=>ago(6)),[to,setTo]=useState(today),[filter,setFilter]=useState<DemandFilter>('blocked'),[search,setSearch]=useState(''),[page,setPage]=useState(1),[refresh,setRefresh]=useState(0);
 const [data,setData]=useState<DemandList|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(false),[selected,setSelected]=useState<DemandRow|null>(null),[detail,setDetail]=useState<DemandDetail|null>(null),[detailError,setDetailError]=useState(''),[note,setNote]=useState(''),[appointment,setAppointment]=useState(''),[busy,setBusy]=useState(false),[pending,setPending]=useState<Write|null>(null),[notice,setNotice]=useState('');
 const alive=useRef(true),writeLock=useRef(false),detailGeneration=useRef(0);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;detailGeneration.current++;};},[]);
 useEffect(()=>{
  let active=true;setLoading(true);setError('');setData(null);
  const timer=setTimeout(()=>{
   if(!from||!to||to<from||Date.parse(to)-Date.parse(from)>365*86400000){setError('Elige un periodo de hasta 366 días.');setLoading(false);return;}
   void demandCall<DemandList>('list',{from,to,filter,search:search.trim(),page}).then(result=>{if(active)setData(result);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});
  },200);
  return()=>{active=false;clearTimeout(timer);};
 },[from,to,filter,search,page,refresh]);
 const loadDetail=async(id:string)=>{
  const generation=++detailGeneration.current;setDetailError('');
  try{const result=await demandCall<DemandDetail>('detail',{id});if(alive.current&&generation===detailGeneration.current){setDetail(result);setNote(result.note);setAppointment(result.appointmentId||'');}}
  catch(e){if(alive.current&&generation===detailGeneration.current)setDetailError((e as Error).message);}
 };
 const open=(row:DemandRow)=>{if(pending||busy)return;setSelected(row);setDetail(null);setNotice('');void loadDetail(row.id);};
 const write=async(body:Write)=>{
  if(writeLock.current)return;writeLock.current=true;setBusy(true);setDetailError('');setNotice('');setPending(body);
  try{await demandCall('followup',body);if(alive.current){setPending(null);setNotice('Seguimiento guardado.');setRefresh(n=>n+1);await loadDetail(body.id);}}
  catch(e){if(alive.current)setDetailError((e as Error).message+' Reintenta la operación pendiente para comprobar su resultado.');}
  finally{writeLock.current=false;if(alive.current)setBusy(false);}
 };
 const act=(action:string)=>{if(!selected||pending||busy)return;void write({id:selected.id,requestId:crypto.randomUUID(),action,note,appointmentId:action==='link'?appointment:null});};
 const period=(n:number)=>{setFrom(ago(n-1));setTo(today());setPage(1);};
 const chooseFilter=(value:DemandFilter)=>{setFilter(value);setPage(1);};
 const visible = data?.items.filter(row => !row.appointmentId && row.status === filter) ?? [];
 return <section className="ld-board" aria-label="Demanda perdida"><header className="ld-heading"><div><small>L’STUDIO ANA · MOVIMIENTO DE RESERVAS</small><h2>Demanda perdida</h2><p>Intentos desde el portal que quedaron sin reserva por falta de disponibilidad o por un error.</p></div><button type="button" onClick={()=>setRefresh(n=>n+1)} disabled={loading}>Actualizar</button></header>
 <details className="ld-toolbar" onToggle={event => setAlertsOpen(event.currentTarget.open)}>
  <summary>Solicitudes de aviso</summary>
  {alertsOpen && <SlotAlertList refresh={refresh} />}
 </details>
 <div className="ld-toolbar"><div className="ld-inline">{[1,7,30].map(n=><button key={n} type="button" onClick={()=>period(n)}>{n===1?'Hoy':`Últimos ${n} días`}</button>)}</div><div className="ld-inline"><label>Desde<input type="date" value={from} onChange={e=>{setFrom(e.target.value);setPage(1);}}/></label><label>Hasta<input type="date" value={to} onChange={e=>{setTo(e.target.value);setPage(1);}}/></label></div></div>
 <div className="ld-inline ld-filters" role="group" aria-label="Tipo de incidencia">
  {demandFilters.map(option => <button key={option.id} type="button" aria-pressed={filter === option.id}
    onClick={() => chooseFilter(option.id)}>{option.label}</button>)}
 </div>
 <div className="ld-toolbar"><label className="ld-search">Buscar clienta o servicio<input type="search" maxLength={100} value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} placeholder="Nombre o servicio…"/></label></div>
 {error&&<p role="alert" className="ld-error">{error}</p>}{loading&&<p role="status">Consultando la demanda…</p>}
 {data&&<><p className="ld-muted">{visible.length} {visible.length === 1 ? 'incidencia' : 'incidencias'} en esta página</p><div className="ld-list">{visible.map(row=><button type="button" className="ld-row" key={row.id} onClick={()=>open(row)} disabled={!!pending||busy}><span><strong>{row.clientName}</strong><span>{names(row.services)}</span><small>{row.date?(row.dateExplicit?'Fecha elegida: ':'Fecha mostrada, sin elegir: ')+day(row.date)+(row.time?' · '+row.time:''):'Sin fecha elegida'}</small></span><span className="ld-result"><b>{statuses[row.status]||row.status}</b><span>{reasons[row.reason]||'Motivo no determinado'}</span><small>{stamp(row.updatedAt)}{row.contactedAt?' · Contactada':''} →</small></span></button>)}{!visible.length&&<div className="ld-empty">No hay incidencias en esta página.</div>}</div><div className="ld-pagination"><button type="button" disabled={page<=1||loading} onClick={()=>setPage(n=>n-1)}>Anterior</button><span>Página {page} de {Math.max(1,Math.ceil(data.total/20))}</span><button type="button" disabled={page*20>=data.total||loading} onClick={()=>setPage(n=>n+1)}>Siguiente</button></div></>}
 {selected&&<section className="ld-detail" aria-label="Detalle del intento"><header className="ld-heading"><div><h3>{selected.clientName}</h3><p>Intento iniciado el {stamp(selected.openedAt)}</p></div><button type="button" disabled={busy||!!pending} onClick={()=>{detailGeneration.current++;setSelected(null);setDetail(null);}}>Cerrar detalle</button></header>
 {detailError&&<p role="alert" className="ld-error">{detailError}</p>}{notice&&<p role="status">{notice}</p>}{pending&&<div className="ld-warning"><p>Operación pendiente de confirmar: {actions[pending.action]}.</p><button type="button" disabled={busy} onClick={()=>void write(pending)}>Comprobar / reintentar</button></div>}
 {!detail&&!detailError&&<p role="status">Cargando movimientos…</p>}{!detail&&detailError&&<button type="button" onClick={()=>void loadDetail(selected.id)}>Reintentar detalle</button>}
 {detail&&<><div className="ld-inline"><span>{detail.client.phone||'Sin teléfono'}</span><span>{detail.client.email}</span>{phoneDigits(detail.client.phone)&&<a className="ld-link" target="_blank" rel="noopener noreferrer" href={'https://wa.me/'+phoneDigits(detail.client.phone)+'?text='+encodeURIComponent(`Hola ${detail.client.name}, soy Ana de L’Studio Ana. Si necesitas ayuda para reservar tu cita, estoy a tu disposición.`)}>Preparar WhatsApp ↗</a>}</div>
 <h4>Movimientos registrados</h4><ol className="ld-timeline">{detail.events.map(event=><li key={event.id}><time>{stamp(event.at)}</time><div><strong>{event.actor==='admin'?actions[event.data.action||'']||'Seguimiento interno':steps[event.data.step||'']||'Paso de reserva'}</strong>{event.actor==='client'&&<><span>{names(event.data.services)}</span>{event.data.date&&<span>{event.data.dateExplicit?'Eligió ':'Calendario mostrado: '}{day(event.data.date)}{event.data.time?' · '+event.data.time:''}</span>}{event.data.reason&&event.data.reason!=='none'&&<span>{reasons[event.data.reason]||'Sin clasificar'}{event.data.source==='server'?' · Comprobado en servidor':event.data.source==='portal'?' · Observado en el portal':''}</span>}</>}{event.data.note&&<span>{event.data.note}</span>}</div></li>)}</ol>{detail.truncated&&<p className="ld-muted">Se conservan los primeros 100 pasos y el último estado del intento.</p>}
 <fieldset disabled={busy||!!pending}><legend>Seguimiento</legend><label>Nota interna<textarea maxLength={1000} rows={2} value={note} onChange={e=>setNote(e.target.value)}/></label><div className="ld-inline"><button type="button" onClick={()=>act('note')}>Guardar nota</button><button type="button" onClick={()=>act('contact')}>{detail.contactedAt?'Contactada ✓':'Marcar contactada'}</button><button type="button" onClick={()=>act(detail.closedAt?'reopen':'close')}>{detail.closedAt?'Reabrir seguimiento':'Cerrar sin reserva'}</button></div>
 <details><summary>Vincular una cita real de esta clienta</summary><p className="ld-muted">Para reservas realizadas después por otra vía. No crea citas.</p><label>Cita guardada<select value={appointment} onChange={e=>setAppointment(e.target.value)}><option value="">Seleccionar cita…</option>{detail.appointments.map(a=><option key={a.id} value={a.id}>{day(a.startsAt)} · {a.startsAt.slice(11,16)} · {a.services||'Cita'} · {a.status}{a.approval==='rejected'?' · Rechazada':''}</option>)}</select></label><div className="ld-inline"><button type="button" disabled={!appointment} onClick={()=>act('link')}>Vincular cita</button>{detail.appointmentId&&<button type="button" onClick={()=>act('unlink')}>Retirar vínculo</button>}</div></details></fieldset>
 </>}
 </section>}
 <details className="ld-help"><summary>Qué aparece en Demanda perdida</summary>
  <p>Aquí se muestran los bloqueos y errores registrados en el portal. Las citas guardadas y las búsquedas abandonadas sin una incidencia registrada quedan fuera de esta vista.</p>
  <p>El periodo se aplica a la primera entrada al intento. Los pasos de cada incidencia se pueden consultar en su detalle.</p>
 </details>
 </section>;
}
