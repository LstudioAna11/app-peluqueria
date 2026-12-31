import { useEffect, useRef, useState } from 'react';
import { Building2, RefreshCw, Save } from 'lucide-react';
import { currentToken, storedRole } from './studioApi';

type Issuer = {name:string;nif:string;address:string;postalCode:string;city:string};
type SeriesRow = {name:string;nextReference:string};
type Setup = {series:SeriesRow[];startDate:string;issuer:Issuer};
const emptyIssuer:Issuer = {name:'',nif:'',address:'',postalCode:'',city:''};

function pick(...values:unknown[]):string{
  for(const value of values){if(typeof value==='string')return value.trim();}
  return '';
}
function parseSetup(result:any):Setup{
  const setup = result?.setup&&typeof result.setup==='object'?result.setup:(result&&typeof result==='object'?result:{});
  const rawIssuer = setup.issuer&&typeof setup.issuer==='object'?setup.issuer:{};
  const rawSeries = Array.isArray(setup.series)?setup.series:Array.isArray(setup.billing_series)?setup.billing_series:[];
  return {
    series: rawSeries.map((row:any)=>({
      name: pick(row?.name,row?.serie,row?.code,row?.label)||'Serie',
      nextReference: pick(row?.nextReference,row?.next_reference,row?.next),
    })),
    startDate: pick(setup.startDate,setup.start_date,setup.plannedStart,setup.planned_start),
    issuer: {
      name: pick(rawIssuer.name),
      nif: pick(rawIssuer.nif),
      address: pick(rawIssuer.address),
      postalCode: pick(rawIssuer.postalCode,rawIssuer.postal_code),
      city: pick(rawIssuer.city),
    },
  };
}
async function callSetup(action:'get'|'save',issuer?:Issuer){
  const url=String(import.meta.env.VITE_SUPABASE_URL||'');
  const key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||'');
  const token=currentToken();
  if(!token||storedRole()!=='admin')throw Error('Accede como administradora.');
  if(!url||!key)throw Error('La conexión con Supabase no está configurada.');
  const response=await fetch(url.replace(/\/$/,'')+'/functions/v1/studio-billing-setup',{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+token},body:JSON.stringify(action==='save'?{action,issuer}:{action}),signal:AbortSignal.timeout(25000),cache:'no-store'});
  const result=await response.json().catch(()=>null);
  if(!response.ok||result?.ok!==true)throw Error(typeof result?.error==='string'&&result.error?result.error:'No se pudo completar la operación.');
  return result;
}

export default function BillingFiscalSetup(){
  const [setup,setSetup]=useState<Setup|null>(null);
  const [draft,setDraft]=useState<Issuer>(emptyIssuer);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [saved,setSaved]=useState(false);
  const [error,setError]=useState('');
  const lock=useRef(false);
  useEffect(()=>{
    if(!lock.current){
      lock.current=true;
      callSetup('get').then(result=>{
        const parsed=parseSetup(result);
        setSetup(parsed);
        setDraft(parsed.issuer);
      }).catch(reason=>setError(reason instanceof Error?reason.message:'No se pudo leer la configuración fiscal.'))
      .finally(()=>{lock.current=false;setLoading(false);});
    }
  },[]);
  function edit(key:keyof Issuer,value:string){setDraft(current=>({...current,[key]:value}));setSaved(false);}
  async function save(event:React.FormEvent){
    event.preventDefault();
    if(saving)return;
    if(!draft.name.trim()||!draft.nif.trim()){setError('Completa al menos el nombre fiscal y el NIF.');return;}
    setSaving(true);setError('');
    try{
      const result=await callSetup('save',{name:draft.name.trim(),nif:draft.nif.trim(),address:draft.address.trim(),postalCode:draft.postalCode.trim(),city:draft.city.trim()});
      const parsed=parseSetup(result);
      setSetup(current=>({series:parsed.series.length?parsed.series:current?.series??[],startDate:parsed.startDate||current?.startDate||'',issuer:parsed.issuer.name||parsed.issuer.nif?parsed.issuer:draft}));
      setSaved(true);
    }catch(reason){setError(reason instanceof Error?reason.message:'No se pudo guardar la configuración fiscal.');}
    finally{setSaving(false);}
  }
  return <section className="cash-card" aria-label="Configuración fiscal" style={{display:'grid',gap:12}}>
    <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',justifyContent:'space-between'}}>
      <h3 style={{display:'flex',alignItems:'center',gap:8,margin:0}}><Building2 size={20}/>Configuración fiscal</h3>
      <span style={{color:'#E4C687',fontWeight:600,fontSize:'.8rem'}}>En preparación · Envíos a Verifacti desactivados</span>
    </div>
    {loading&&<p role="status" className="cash-pos-note">Consultando configuración fiscal…</p>}
    {!loading&&setup&&<>
      {setup.series.length>0&&<div style={{display:'grid',gap:8}}>
        <strong style={{fontSize:'.9rem',color:'#E4C687'}}>Series de facturación</strong>
        {setup.series.map(row=><div key={row.name} style={{display:'flex',flexWrap:'wrap',gap:10,alignItems:'center',justifyContent:'space-between',padding:'8px 11px',border:'1px solid #66503a',borderRadius:8,background:'#282019'}}>
          <strong>{row.name}</strong>
          <span style={{color:'#E4C687',fontVariantNumeric:'tabular-nums'}}>Próxima referencia: {row.nextReference||'—'}</span>
        </div>)}
        {setup.startDate&&<small style={{color:'#ac9882'}}>Fecha de inicio prevista: {setup.startDate}</small>}
      </div>}
      <form style={{display:'grid',gap:10}} onSubmit={save} aria-busy={saving}>
        <strong style={{fontSize:'.9rem',color:'#E4C687'}}>Datos fiscales del emisor</strong>
        {([['name','Nombre fiscal'],['nif','NIF'],['address','Domicilio fiscal'],['postalCode','Código postal'],['city','Localidad']] as const).map(([key,label])=>
          <label className="cash-field" key={key}>{label}
            <input type="text" autoComplete="off" maxLength={key==='name'?120:key==='nif'?20:key==='address'?180:10} value={draft[key]} disabled={saving}
              onChange={event=>edit(key,event.target.value)}/>
          </label>)}
        <button type="submit" className="cash-primary" disabled={saving}><Save size={16}/> {saving?'Guardando…':'Guardar configuración fiscal'}</button>
      </form>
      {saved&&<p role="status" className="cash-message cash-success" style={{margin:0}}>Configuración fiscal guardada.</p>}
      <button type="button" className="cash-quiet" style={{justifySelf:'start'}} disabled={loading} onClick={()=>{lock.current=false;setLoading(true);setSaved(false);setError('');callSetup('get').then(result=>{const parsed=parseSetup(result);setSetup(parsed);setDraft(parsed.issuer);}).catch(reason=>setError(reason instanceof Error?reason.message:'No se pudo actualizar la configuración.')).finally(()=>{lock.current=false;setLoading(false);});}}><RefreshCw size={14}/> Actualizar</button>
    </>}
    {error&&<p role="alert" className="cash-message cash-error" style={{margin:0}}>{error}</p>}
    <small>La emisión real de facturas sigue desactivada. Guardar aquí no modifica Caja, los contadores de tickets ni las facturas existentes.</small>
  </section>;
}
