// L'Studio Ana - recuperar la agenda desplazable con franjas visibles de 15 minutos.
// Conserva las herramientas laterales, la marca, las alertas online y los datos.
const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const files=['src/AdminPanelView.tsx','src/App.tsx'];
const originals=files.map(f=>fs.readFileSync(f,'utf8'));
let [admin,app]=originals;
const marker='lst-agenda-normal-15-v1';
if(app.includes(marker)&&admin.includes(marker)){console.log('La agenda normal de 15 minutos ya está instalada.');process.exit(0);}
if(!originals.every(s=>s.includes('lst-agenda-fija-lateral-v2'))||originals.some(s=>s.includes(marker)))throw Error('Versión no reconocida. No se ha modificado nada.');
function one(s,a,b){if(s.split(a).length!==2)throw Error('Bloque no reconocido. No se ha modificado nada: '+a.slice(0,100));return s.replace(a,()=>b);}
const oldKey=app.includes('lst-agenda-density-v3')?'lst-agenda-density-v3':'lst-agenda-density-v2';
const oldInit=`  const [agendaDensity,setAgendaDensity]=useState<'fit'|'compact'|'normal'|'large'>(()=>{try{const v=localStorage.getItem('${oldKey}');return v==='compact'||v==='large'||v==='normal'||v==='fit'?v:'fit';}catch{return 'fit';}});`;
app=one(app,oldInit,`  // ${marker}: nueva preferencia, normal por defecto; no recuperar el modo fijo anterior.
  const [agendaDensity,setAgendaDensity]=useState<'fit'|'compact'|'normal'|'large'>(()=>{try{const v=localStorage.getItem('${marker}');return v==='compact'||v==='large'||v==='normal'?v:'normal';}catch{return 'normal';}});`);
app=one(app,`localStorage.setItem('${oldKey}',agendaDensity)`,`localStorage.setItem('${marker}',agendaDensity==='fit'?'normal':agendaDensity)`);
app=one(app,`const agendaRowHeight = compactAgenda ? 44 : agendaDensity==='fit' ? agendaFitRow : agendaDensity==='compact' ? 23 : agendaDensity==='large' ? 40 : 30;`,`const agendaRowHeight = compactAgenda ? 44 : agendaDensity==='compact' ? 23 : agendaDensity==='large' ? 40 : 30;`);
// Conservar el estado de medida por compatibilidad con el componente existente, pero no usarlo como escala.
app=one(app,"const [agendaFitRow,setAgendaFitRow]=useState(12);","const [,setAgendaFitRow]=useState(12);");
// Eliminar la clase que podía esconder etiquetas de :15 y :45, y recuperar las columnas originales.
app=one(app,`className={"studio-agenda-grid"+(!compactAgenda&&agendaDensity==='fit'&&agendaRowHeight<12?" lst-fit-dense":"")}`,`className="studio-agenda-grid"`);
app=one(app,`gridTemplateColumns: !compactAgenda&&agendaDensity==='fit' ? '44px repeat(' + days.length + ', minmax(0, 1fr))' : '52px repeat(' + days.length + ', minmax(105px, 1fr))',`,`gridTemplateColumns: '52px repeat(' + days.length + ', minmax(105px, 1fr))',`);
app=one(app,`className={"lst-fit-hour"+(time.endsWith(':00')||time.endsWith(':30')?"":" lst-fit-hour-minor")}`,`className="lst-fit-hour"`);
admin=one(admin,`<option value="fit">Ajustar a pantalla</option>`,`{/* ${marker}: solo tamaños desplazables */}`);
admin=one(admin,`e.target.value as 'fit'|'compact'|'normal'|'large'`,`e.target.value as 'compact'|'normal'|'large'`);
// Desactivar las reglas de altura fija y bloqueo de desplazamiento de las versiones anteriores.
admin=one(admin," ${!promotionsOpen&&adminTab==='agenda'&&props.agendaDensity==='fit'?'lst-agenda-fit-mode':''}","");
const next=[admin,app];
for(let i=0;i<files.length;i++){const source=ts.createSourceFile(files[i],next[i],ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);if(source.parseDiagnostics.length)throw Error('Sintaxis no válida. Sin cambios: '+files[i]+' '+source.parseDiagnostics.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' ')).join('; '));}
const backup='respaldo-agenda-15-minutos-'+Date.now();
for(let i=0;i<files.length;i++){const dest=path.join(backup,files[i]);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,originals[i],{flag:'wx'});}
try{for(let i=0;i<files.length;i++)fs.writeFileSync(files[i],next[i]);}catch(error){for(let i=0;i<files.length;i++)fs.writeFileSync(files[i],originals[i]);throw error;}
console.log('AGENDA NORMAL RECUPERADA. Franjas visibles cada 15 minutos. Copia de seguridad: '+backup);
console.log('Ejecuta npm run build y verifica Preview antes de publicar.');