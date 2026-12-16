import { useState } from 'react';
import type { ClientRecord } from './App';
import { currentToken, storedRole, saveClientFamilyOnServer } from './studioApi';

const relations=['hijo/a','pareja','padre/madre','abuelo/a','hermano/a','nieto/a','otro familiar'];
const field={display:'block',width:'100%',boxSizing:'border-box' as const,padding:10,marginTop:5,background:'#29231F',color:'#FFF8EE',border:'1px solid #67543C',borderRadius:7,fontSize:15};
type Result={ok:true;id:string;email:string;emailHolderId:string|null;familyRelationship:string|null;relatedClientId:string|null;relatedRelationship:string|null};
export default function ClientFamilyEditor({client,clients,onSaved}:{client:ClientRecord;clients:ClientRecord[];onSaved:(result:Result)=>void}){
  const [mode,setMode]=useState<'none'|'own'|'shared'>(client.emailHolderId?'shared':client.relatedClientId?'own':'none');
  const [relativeId,setRelativeId]=useState(client.relatedClientId||client.emailHolderId||'');
  const [relation,setRelation]=useState(client.relatedRelationship||client.familyRelationship||'');
  const [email,setEmail]=useState(client.emailHolderId?'':client.email);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const relative=clients.find(c=>c.serverId===relativeId);
  const options=clients.filter(c=>c.serverId&&c.serverId!==client.serverId&&!c.archivedAt&&(mode!=='shared'||(!c.emailHolderId&&!!c.email&&!c.email.endsWith('@lstudio.local'))));
  async function save(){
    if(busy||!client.serverId)return;
    const token=currentToken();
    if(!token||storedRole()!=='admin'){setMessage('Inicia sesión en administración.');return;}
    if(mode!=='none'&&(!relative||!options.some(c=>c.serverId===relativeId)||!relations.includes(relation))){setMessage('Selecciona el familiar y el parentesco.');return;}
    const nextEmail=mode==='shared'?relative?.email||'':client.emailHolderId?email.trim():client.email;
    if(client.emailHolderId&&mode!=='shared'&&(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)||nextEmail.toLowerCase()===client.email.toLowerCase())){setMessage('Introduce un correo propio distinto al correo familiar.');return;}
    if(mode==='shared'&&(relativeId!==client.emailHolderId||nextEmail!==client.email)&&!window.confirm('Esta ficha conservará su PIN, citas e historial. Los avisos futuros podrán llegar al correo del familiar seleccionado. La recuperación automática de PIN no estará disponible para un correo compartido. ¿Confirmas?'))return;
    if(client.emailHolderId&&mode!=='shared'&&!window.confirm('Se separará el correo de esta ficha. Sus citas y PIN se conservarán. ¿Confirmas?'))return;
    setBusy(true);setMessage('');
    try{
      const data=await saveClientFamilyOnServer(token,{id:client.serverId,relativeId:mode==='none'?null:relativeId,relation:mode==='none'?null:relation,shareEmail:mode==='shared',email:nextEmail,expectedEmail:client.email,expectedHolderId:client.emailHolderId||null,expectedRelativeId:client.relatedClientId||client.emailHolderId||null,expectedRelation:client.relatedRelationship||client.familyRelationship||null});
      if(!data.ok||data.id!==client.serverId)throw Error('No se confirmó la ficha.');
      onSaved(data);
      setMessage('Parentesco guardado. Se conserva la ficha, sus citas y su PIN.');
    }catch(error){setMessage(error instanceof Error?error.message:'No se pudo guardar el parentesco.');}
    finally{setBusy(false);}
  }
  return <section style={{padding:12,border:'1px solid #C5A059',borderRadius:8,display:'grid',gap:10,color:'#FFF8EE'}}>
    <strong style={{color:'#E4C687'}}>Parentesco y correo familiar</strong>
    <label>Tipo de vínculo<select style={field} value={mode} disabled={busy} onChange={e=>{setMode(e.target.value as typeof mode);setMessage('')}}>
      <option value="none">Sin vínculo familiar</option><option value="own">Familiar con correo propio</option><option value="shared">Compartir el correo de un familiar</option>
    </select></label>
    {mode!=='none'&&<><label>Ficha del familiar<select style={field} value={relativeId} disabled={busy} onChange={e=>setRelativeId(e.target.value)}><option value="">Selecciona un familiar</option>{options.map(c=><option key={c.serverId} value={c.serverId}>{c.nombre} {c.apellidos} · {c.registroId}</option>)}</select></label>
    <label>Parentesco<select style={field} value={relation} disabled={busy} onChange={e=>setRelation(e.target.value)}><option value="">Selecciona el parentesco</option>{relations.map(v=><option key={v} value={v}>{v}</option>)}</select></label></>}
    {mode==='shared'&&relative&&<small>Correo compartido: {relative.email}. Cada persona conserva su ficha y PIN.</small>}
    {client.emailHolderId&&mode!=='shared'&&<label>Nuevo correo propio<input type="email" style={field} value={email} onChange={e=>setEmail(e.target.value)} disabled={busy}/></label>}
    <button type="button" disabled={busy} onClick={()=>void save()} style={{minHeight:44,border:0,borderRadius:6,background:'#C99E52',color:'#29231F',fontWeight:700}}>{busy?'Guardando…':'Guardar parentesco'}</button>
    {message&&<small role="status" style={{lineHeight:1.5}}>{message}</small>}
  </section>;
}
