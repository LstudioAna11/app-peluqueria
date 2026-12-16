const fs=require('node:fs'),path=require('node:path');
const app='src/App.tsx',api='src/studioApi.ts',component='src/ClientFamilyEditor.tsx';
const mark='lst-edit-family-v1';
if(!fs.existsSync(app)||!fs.existsSync(api)||!fs.existsSync('package.json'))throw Error('Ejecuta desde la raiz del proyecto de citas.');
const source=fs.readFileSync(app,'utf8'), oldApi=fs.readFileSync(api,'utf8');
if(source.includes(mark)&&oldApi.includes(mark)&&fs.existsSync(component)){console.log('Ya instalado.');process.exit(0);}
if(source.includes(mark)||oldApi.includes(mark)||fs.existsSync(component))throw Error('Instalacion parcial o archivo existente. No se ha modificado nada.');
function replace(s,a,b,n=1){if(s.split(a).length!==n+1)throw Error('Version no reconocida. No se ha modificado nada.');return s.split(a).join(b);}
let next=replace(source,"import * as studioApi from './studioApi';","import * as studioApi from './studioApi';\nimport ClientFamilyEditor from './ClientFamilyEditor'; // "+mark);
next=replace(next,'  familyRelationship?: string | null;','  familyRelationship?: string | null;\n  relatedClientId?: string | null;\n  relatedRelationship?: string | null;');
next=replace(next,'        familyRelationship: c.family_relationship || null,','        familyRelationship: c.family_relationship || null,\n        relatedClientId: c.family_owner_id || c.email_holder_id || null,\n        relatedRelationship: c.family_relation || c.family_relationship || null,',2);
const emailCheck="    if (emailMatches.length && (!familyOwnerId || !emailMatches.some(client => client.serverId === familyOwnerId && !client.emailHolderId && !client.archivedAt)))";
next=replace(next,emailCheck,"    const originalIdentity=excludeId===undefined?undefined:listaClientes.find(c=>c.idNum===excludeId);\n    const existingOwnerGroup=!!originalIdentity?.serverId&&!originalIdentity.emailHolderId&&normalizeEmail(originalIdentity.email)===normalizedEmail&&emailMatches.every(c=>c.emailHolderId===originalIdentity.serverId);\n    if (emailMatches.length && !existingOwnerGroup && (!familyOwnerId || !emailMatches.some(client => client.serverId === familyOwnerId && !client.emailHolderId && !client.archivedAt)))");
next=replace(next,'    const error = validateClientIdentity(clientDetailsDraft.email, clientDetailsDraft.pinAcceso, original.idNum);',"    if(original.emailHolderId&&normalizeEmail(clientDetailsDraft.email)!==normalizeEmail(original.email)){alert('Modifica el correo compartido desde Parentesco y correo familiar.');return;}\n    const error = validateClientIdentity(clientDetailsDraft.email, clientDetailsDraft.pinAcceso, original.idNum, original.emailHolderId||undefined);");
next=replace(next,"    if (oldEmail && listaClientes.filter(client => normalizeEmail(client.email) === oldEmail).length > 1) {\n      alert('Varias fichas comparten el email actual. Revisa esa duplicidad antes de actualizar las citas.'); return;\n    }",'');
next=replace(next,"    if (oldEmail && listaClientes.filter(client => normalizeEmail(client.email) === oldEmail).length === 1) setAppointments(previous => previous.map(appointment => normalizeEmail(appointment.email) === oldEmail ? {","    if (original.serverId) setAppointments(previous => previous.map(appointment => appointment.clientId === original.serverId ? {");
const formAnchor="          <p style={{ color: '#D6CBB8', fontSize: '12px', lineHeight: 1.6 }}>Al cambiar el email, nombre o teléfono se actualizarán las citas vinculadas a esta ficha.</p>";
const panel=[
  "          {clientDetailsDraft.serverId && (()=>{",
  "            const savedClient=listaClientes.find(c=>c.serverId===clientDetailsDraft.serverId);",
  "            if(!savedClient)return null;",
  "            return <ClientFamilyEditor key={savedClient.serverId} client={savedClient} clients={listaClientes} onSaved={result=>{",
  "              const changes={email:result.email,emailHolderId:result.emailHolderId,familyRelationship:result.familyRelationship,relatedClientId:result.relatedClientId,relatedRelationship:result.relatedRelationship};",
  "              setListaClientes(prev=>prev.map(c=>c.serverId===result.id?{...c,...changes}:c));",
  "              setClientDetailsDraft(prev=>prev?.serverId===result.id?{...prev,...changes}:prev);",
  "              setAppointments(prev=>prev.map(a=>a.clientId===result.id&&!a.completedAt&&isActiveAppointment(a)&&normalizeEmail(a.email)===normalizeEmail(savedClient.email)?{...a,email:result.email}:a));",
  "              void syncFromServer().catch(()=>{});",
  "            }}/>;",
  "          })()}",
  "          <p style={{color:'#D6CBB8',fontSize:12,lineHeight:1.6}}>El botón Guardar parentesco conserva los demás datos del formulario. Guarda los datos de contacto por separado.</p>"
].join('\n');
next=replace(next,formAnchor,panel);
let nextApi=oldApi+"\n// "+mark+"\nexport const saveClientFamilyOnServer=(token:string,body:{id:string;relativeId:string|null;relation:string|null;shareEmail:boolean;email:string;expectedEmail:string;expectedHolderId:string|null;expectedRelativeId:string|null;expectedRelation:string|null})=>call<{ok:true;id:string;email:string;emailHolderId:string|null;familyRelationship:string|null;relatedClientId:string|null;relatedRelationship:string|null}>('client-family-edit',{method:'PUT',token,body});\n";
const componentSource="import { useState } from 'react';\nimport type { ClientRecord } from './App';\nimport { currentToken, storedRole, saveClientFamilyOnServer } from './studioApi';\n\nconst relations=['hijo/a','pareja','padre/madre','abuelo/a','hermano/a','nieto/a','otro familiar'];\nconst field={display:'block',width:'100%',boxSizing:'border-box' as const,padding:10,marginTop:5,background:'#29231F',color:'#FFF8EE',border:'1px solid #67543C',borderRadius:7,fontSize:15};\ntype Result={ok:true;id:string;email:string;emailHolderId:string|null;familyRelationship:string|null;relatedClientId:string|null;relatedRelationship:string|null};\nexport default function ClientFamilyEditor({client,clients,onSaved}:{client:ClientRecord;clients:ClientRecord[];onSaved:(result:Result)=>void}){\n  const [mode,setMode]=useState<'none'|'own'|'shared'>(client.emailHolderId?'shared':client.relatedClientId?'own':'none');\n  const [relativeId,setRelativeId]=useState(client.relatedClientId||client.emailHolderI
try{const ts=require('typescript');for(const [file,value] of [[app,next],[api,nextApi],[component,componentSource]]){const parsed=ts.createSourceFile(file,value,ts.ScriptTarget.Latest,true,file.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);if(parsed.parseDiagnostics.length)throw Error('Sintaxis no valida en '+file+'. No se ha modificado nada.');}}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;console.log('TypeScript no disponible; falta comprobar con npm run build.');}
const backup=fs.mkdtempSync('respaldo-editar-parentesco-');
for(const f of [app,api]){const to=path.join(backup,f);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(f,to);}
try{fs.writeFileSync(component,componentSource,{flag:'wx'});fs.writeFileSync(app,next);fs.writeFileSync(api,nextApi);}catch(e){fs.copyFileSync(path.join(backup,app),app);fs.copyFileSync(path.join(backup,api),api);if(fs.existsSync(component))fs.unlinkSync(component);throw e;}
console.log('Interfaz instalada. Respaldo: '+backup+'. Requiere el servidor de parentesco actualizado. Ejecuta npm run build.');