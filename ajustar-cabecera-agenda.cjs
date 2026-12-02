// L'Studio Ana - cabecera alta compacta. Conserva agenda normal cada 15 min.
const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const files=['src/AdminPanelView.tsx','src/App.tsx','src/OfflineIntranet.tsx'];
const original=files.map(f=>fs.readFileSync(f,'utf8'));
let [admin,app,offline]=original;
const marker='lst-header-compact-v5';
if(original.every(s=>s.includes(marker))){console.log('La cabecera compacta ya está instalada.');process.exit(0);}
if(original.some(s=>s.includes(marker))||!admin.includes('lst-agenda-brand-center-v4')||!app.includes('lst-agenda-normal-15-v1')||!admin.includes('lst-agenda-normal-15-v1'))throw Error('Versión no reconocida. No se ha modificado nada. Instala primero la marca centrada y la agenda de 15 minutos.');
function one(s,a,b){if(s.split(a).length!==2)throw Error('Bloque no reconocido. Sin cambios: '+a.slice(0,100));return s.replace(a,()=>b);}
// Mantener la consulta sin conexión disponible únicamente en una sesión privada activa.
// El botón original sigue disponible en móvil y en las demás pantallas.
offline=one(offline,'export function OfflineIntranet(',`// ${marker}: acceso a la consulta local desde la cabecera de agenda.
const OfflineHeaderContext=React.createContext(false);
export function OfflineHeaderButton(){
  const available=React.useContext(OfflineHeaderContext);
  return available?<button className="lst-header-offline-button" type="button" style={button} onClick={enterOfflineConsultation}>Consulta sin conexión</button>:null;
}
export function OfflineIntranet(`);
offline=one(offline,`{!offline && <div style={{background:'#29231F',color:'#E4C687',padding:'8px 16px',textAlign:'right'}}>`,`{!offline && <div className="lst-offline-toolbar" style={{background:'#29231F',color:'#E4C687',padding:'8px 16px',textAlign:'right'}}> `);
offline=one(offline,`<div hidden={offline} style={{display:offline?'none':undefined}}>{children}</div>`,`<div className="lst-offline-content" hidden={offline} style={{display:offline?'none':undefined}}><OfflineHeaderContext.Provider value={!offline}>{children}</OfflineHeaderContext.Provider></div>`);
// Reutilizar exactamente el indicador de conexión y su aviso, sin cambiar sus acciones.
const start=`      {currentScreen === 'adminPanel' && <div className="studio-live-status"`;
const end=`      {currentScreen === 'adminPanel' && <React.Suspense fallback={<div role="status" style={{padding:32,color:'#E4C687',textAlign:'center'}}>Cargando la intranet…</div>}>`;
if(app.split(start).length!==2||app.split(end).length!==2)throw Error('No se reconoce el indicador de conexión. Sin cambios.');
const a=app.indexOf(start),b=app.indexOf(end,a);
if(b<a)throw Error('Bloque de conexión no reconocido. Sin cambios.');
const block=app.slice(a,b).trim();
const prefix=`{currentScreen === 'adminPanel' && `;
if(!block.startsWith(prefix)||!block.endsWith('</div>}'))throw Error('Formato del indicador no reconocido. Sin cambios.');
const status=block.slice(prefix.length,-1);
app=one(app,app.slice(a,b),`      {currentScreen === 'adminPanel' && liveHeaderStatus}\n`);
app=one(app,`  return (\n    <MaintenancePortal adminAccess=`,`  // ${marker}: el mismo indicador se reutiliza en la cabecera de escritorio.\n  const liveHeaderStatus = (${status});\n  return (\n    <MaintenancePortal adminAccess=`);
app=one(app,`<LazyAdminPanelView onlineBookingAlerts=`,`<LazyAdminPanelView liveHeaderStatus={liveHeaderStatus} onlineBookingAlerts=`);
admin=one(admin,`import {captureOfflineSnapshot} from './OfflineIntranet';`,`import {captureOfflineSnapshot,OfflineHeaderButton} from './OfflineIntranet';`);
admin=one(admin,`interface Props {\n  onlineBookingAlerts:`,`interface Props {\n  liveHeaderStatus: React.ReactNode;\n  onlineBookingAlerts:`);
admin=one(admin,`            <div className="lst-agenda-brand-center-v4"`,`            {!promotionsOpen && adminTab==='agenda' && <div className="lst-header-live-slot">{props.liveHeaderStatus}</div>}\n            <div className="lst-agenda-brand-center-v4"`);
admin=one(admin,`            <div className="lst-agenda-header-actions">\n`,`            <div className="lst-agenda-header-actions">\n            {!promotionsOpen && adminTab==='agenda' && <OfflineHeaderButton/>}\n`);
const css=`
/* ${marker}: una fila de marca y acciones, otra para la semana. Solo escritorio. */
.lst-header-live-slot,.lst-header-offline-button {display:none;}
@media screen and (min-width:1100px) {
  .lst-offline-toolbar:has(+ .lst-offline-content .lst-agenda-fixed-v3 .lst-header-offline-button) {display:none!important;}
  div:has(> .lst-agenda-fixed-v3) > .studio-live-status {display:none!important;}
  .lst-agenda-fixed-v3 .studio-admin-header {grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)!important;grid-template-rows:auto auto;column-gap:8px!important;row-gap:9px!important;padding:0 0 4px!important;align-items:center;}
  .lst-agenda-fixed-v3 .lst-header-live-slot {display:block;grid-column:1;grid-row:1;min-width:0;align-self:center;}
  .lst-agenda-fixed-v3 .lst-header-live-slot .studio-live-status {padding:0!important;gap:6px!important;font-size:12px!important;max-width:100%;overflow-wrap:anywhere;}
  .lst-agenda-fixed-v3 .lst-header-live-slot .studio-live-status button {min-height:28px!important;padding:4px 8px!important;font-size:11px!important;}
  .lst-agenda-fixed-v3 .lst-agenda-brand-center-v4 {grid-column:2;grid-row:1;gap:12px!important;max-width:100%;}
  .lst-agenda-fixed-v3 .lst-agenda-brand-center-v4 .studio-admin-brand {width:clamp(170px,19vw,228px)!important;height:42px!important;}
  .lst-agenda-fixed-v3 .lst-agenda-header-actions {grid-column:3;grid-row:1;justify-self:stretch;justify-content:flex-end;gap:6px!important;flex-wrap:wrap;}
  .lst-agenda-fixed-v3 .lst-header-offline-button {display:inline-flex!important;align-items:center;justify-content:center;min-height:29px!important;padding:4px 9px!important;font-size:11px!important;white-space:nowrap;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center {grid-column:1/-1;grid-row:2;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center .studio-agenda-date-navigation {gap:9px!important;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center h3 {font-size:clamp(14px,1.3vw,16px)!important;font-weight:600!important;line-height:1.2!important;margin:0!important;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center button {min-height:23px!important;min-width:24px!important;flex-basis:24px;font-size:18px!important;}
}
`;
admin=one(admin,'          `}</style>\n          <OnlineBookingToast',css+'          `}</style>\n          <OnlineBookingToast');
const next=[admin,app,offline];
for(let i=0;i<files.length;i++){const source=ts.createSourceFile(files[i],next[i],ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);if(source.parseDiagnostics.length)throw Error('Sintaxis no válida. Sin cambios: '+files[i]+' '+source.parseDiagnostics.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' ')).join('; '));}
const backup='respaldo-cabecera-agenda-'+Date.now();
for(let i=0;i<files.length;i++){const dest=path.join(backup,files[i]);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,original[i],{flag:'wx'});}
try{for(let i=0;i<files.length;i++)fs.writeFileSync(files[i],next[i]);}catch(error){for(let i=0;i<files.length;i++)fs.writeFileSync(files[i],original[i]);throw error;}
console.log('CABECERA ACTUALIZADA. Agenda de 15 minutos intacta. Copia de seguridad: '+backup);
console.log('Ejecuta npm run build y revisa Preview antes de publicar.');