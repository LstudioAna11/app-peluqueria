import {useCallback,useEffect,useRef,useState} from 'react';
import type {ClientRecord} from './App';
import * as studioApi from './studioApi';
import './client-reservation-policy.css';
export type Row=studioApi.ClientReservationPolicyRow;
export function useReservationPolicies(enabled:boolean){
  const [rows,setRows]=useState<Row[]>([]);
  const [loading,setLoading]=useState(false),[error,setError]=useState(''),[ready,setReady]=useState(false);
  const requestId=useRef(0);
  const refresh=useCallback(async()=>{
    const token=studioApi.currentToken();
    if(!enabled||studioApi.storedRole()!=='admin'||!token)return;
    const seq=++requestId.current;
    setLoading(true);setError('');setReady(false);
    try{
      const data=await studioApi.listReservationPolicies(token);
      if(seq===requestId.current&&studioApi.currentToken()===token){setRows(data.rows);setReady(true);}
    }catch(e){if(seq===requestId.current)setError(e instanceof Error?e.message:'No se pudieron consultar las inasistencias.');}
    finally{if(seq===requestId.current)setLoading(false);}
  },[enabled]);
  useEffect(()=>{if(enabled)void refresh();else{requestId.current++;setRows([]);setReady(false);setLoading(false);}return()=>{requestId.current++;};},[enabled,refresh]);
  return {rows,loading,error,ready,refresh};
}
type State=ReturnType<typeof useReservationPolicies>;
const money=(value:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(value);
const day=(value:string|null)=>value?new Date(value).toLocaleDateString('es-ES',{timeZone:'Europe/Madrid'}):'—';
export function ReservationPolicyCard({client,state}:{client:ClientRecord;state:State}){
  const row=state.rows.find(item=>item.client_id===client.serverId);
  const [editing,setEditing]=useState(false),[amount,setAmount]=useState(''),[clear,setClear]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const lock=useRef(false);
  const start=()=>{setAmount(row?.amount!=null?String(row.amount).replace('.',','):'');setClear(row?.clear_after_visit??true);setError('');setEditing(true);};
  async function save(active:boolean){
    const token=studioApi.currentToken();
    if(!token||!client.serverId||!state.ready||lock.current)return;
    const value=amount.trim();
    const cents=/^\d{1,4}(?:[.,]\d{1,2})?$/.test(value)?Math.round(Number(value.replace(',','.'))*100):0;
    if(active&&(cents<1||cents>999999)){setError('Introduce un importe mayor que cero (máximo 9.999,99 €).');return;}
    if(!window.confirm(active?'¿Exigir esta reserva anticipada en las nuevas citas de esta ficha?':'¿Desactivar la condición para nuevas citas? Los anticipos ya solicitados no se modifican.'))return;
    lock.current=true;setBusy(true);setError('');
    try{await studioApi.saveReservationPolicy(token,{clientId:client.serverId,active,amountCents:cents,clearAfterVisit:clear});setEditing(false);await state.refresh();}
    catch(e){setError(e instanceof Error?e.message:'No se pudo guardar.');}
    finally{lock.current=false;setBusy(false);}
  }
  return <section className="lst-reservation-policy">
    <strong>Inasistencias y reserva anticipada</strong>
    {!client.serverId?<p>Guarda la ficha en el servidor antes de activar la condición.</p>:!state.ready?<p role="status">{state.error||'Comprobando historial…'}</p>:<>
      <div className="lst-reservation-policy-summary"><span>{row?.no_show_count??0} {Number(row?.no_show_count??0)===1?'inasistencia':'inasistencias'}</span><span>Última: {day(row?.last_no_show??null)}</span></div>
      <p className={row?.active?'lst-reservation-active':''}>{row?.active?'Reserva anticipada activa · '+money(Number(row.amount)): 'Sin condición especial'}</p>
      {row?.active&&<small>{row.clear_after_visit?'Se desactiva al completar una nueva cita.':'Se mantiene hasta que la desactives.'}</small>}
      <div className="lst-reservation-actions">
        <button type="button" disabled={busy||!!client.archivedAt} onClick={start}>{row?.active?'Editar condición':'Activar reserva anticipada'}</button>
        {row?.active&&<button type="button" disabled={busy} onClick={()=>void save(false)}>Desactivar</button>}
      </div>
      {editing&&<div className="lst-reservation-edit">
        <label>Importe mínimo (€)<input inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="Introduce el importe" disabled={busy}/></label>
        <label>Duración<select value={clear?'once':'manual'} onChange={e=>setClear(e.target.value==='once')} disabled={busy}><option value="once">Hasta completar una nueva cita</option><option value="manual">Hasta desactivar manualmente</option></select></label>
        <small>Solo afecta a nuevas reservas; no se suma al anticipo habitual.</small>
        <div className="lst-reservation-actions"><button type="button" disabled={busy} onClick={()=>void save(true)}>Guardar condición</button><button type="button" disabled={busy} onClick={()=>setEditing(false)}>Cancelar</button></div>
      </div>}
      {error&&<p role="alert">{error}</p>}
    </>}
  </section>;
}
export function ReservationPolicyDirectory({clients,state}:{clients:ClientRecord[];state:State}){
  const [open,setOpen]=useState(false),[search,setSearch]=useState(''),[onlyActive,setOnlyActive]=useState(false);
  const byId=new Map(clients.filter(c=>c.serverId).map(c=>[c.serverId!,c]));
  const matches=state.rows.filter(r=>Number(r.no_show_count)>0||r.active).filter(r=>!onlyActive||r.active).map(row=>({row,client:byId.get(row.client_id)})).filter(({client})=>client&&([client.nombre,client.apellidos,client.registroId].join(' ').toLowerCase().includes(search.trim().toLowerCase()))).sort((a,b)=>String(b.row.last_no_show??'').localeCompare(String(a.row.last_no_show??'')));
  return <section className="lst-reservation-policy">
    <div className="lst-reservation-actions"><button type="button" aria-expanded={open} onClick={()=>{setOpen(v=>!v);if(!open)void state.refresh();}}>Inasistencias {state.ready?'('+state.rows.filter(r=>Number(r.no_show_count)>0).length+')':''}</button><button type="button" disabled={state.loading} onClick={()=>void state.refresh()}>Actualizar</button></div>
    {state.error&&<p role="alert">{state.error}</p>}
    {open&&<><p>Solo cuentan las citas marcadas como «No se presentó». No se penaliza automáticamente.</p>
      <div className="lst-reservation-actions"><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por nombre o ficha"/><label><input type="checkbox" checked={onlyActive} onChange={e=>setOnlyActive(e.target.checked)}/> Solo condiciones activas</label></div>
      {!state.ready?<p>{state.loading?'Consultando…':'No se pudo verificar el historial.'}</p>:!matches.length?<p>No hay personas con estos criterios.</p>:<div className="lst-reservation-list">{matches.map(({row,client})=>client&&<article key={row.client_id}><strong>{client.nombre} {client.apellidos} · {client.registroId}</strong><ReservationPolicyCard client={client} state={state}/></article>)}</div>}
    </>}
  </section>;
}
