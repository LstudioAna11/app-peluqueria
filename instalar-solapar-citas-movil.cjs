const fs = require('node:fs');
const path = require('node:path');
const file = 'src/App.tsx';
const mark = 'lst-mobile-overlap-v1';
if (!fs.existsSync(file) || !fs.existsSync('package.json')) throw Error('Ejecuta desde la raiz del proyecto de citas.');
const original = fs.readFileSync(file, 'utf8');
if (original.includes(mark)) {
  console.log('La mejora ya esta instalada.');
  process.exit(0);
}
function once(source, anchor, replacement) {
  if (source.split(anchor).length !== 2) throw Error('Version no reconocida. No se ha modificado nada.');
  return source.replace(anchor, replacement);
}
if (!original.includes('const [enableDoubleBooking, setEnableDoubleBooking]') ||
    !original.includes('const staffCanManageAppointments=') ||
    !original.includes('if (!enableDoubleBooking && getRescheduleConflict(')) {
  throw Error('No se encuentra el control de solapes original. No se ha modificado nada.');
}
const button = [
  '<button type="button" aria-pressed={enableDoubleBooking}',
  '  onClick={()=>setEnableDoubleBooking(value=>!value)}',
  '  style={{minHeight:44,padding:"6px 12px",border:"1px solid #C5A059",borderRadius:8,background:enableDoubleBooking?"#E4C687":"#322A25",color:enableDoubleBooking?"#29231F":"#E4C687",fontSize:12,fontWeight:700,cursor:"pointer"}}>',
  '  {enableDoubleBooking?"Solapes activos (desactivar)":"+ Solapar citas"}',
  '</button>'
].join('\n');
const mobile = [
  '{staffCanManageAppointments && <div className="' + mark + '">',
  '  <style>{".' + mark + '{display:none}@media(max-width:1024px){.' + mark + '{display:flex;align-items:center;gap:6px;flex-wrap:wrap}}"} </style>',
  button,
  '</div>}'
].join('\n');
let next = original;
const agendaAnchor = 'return <><AgendaStateLegend/>';
if (next.includes('lst-mobile-out-of-hours-v1')) {
  const hourAnchor = "        {enableOutOfHours&&<span style={{fontSize:11,color:'#D6CBB8'}}>08:00";
  next = once(next, hourAnchor, '        ' + mobile + '\n' + hourAnchor);
} else {
  next = once(next, agendaAnchor, agendaAnchor + mobile);
}
const formAnchor = '  </label><h4 style={{ color: \'#FFF8EE\', fontSize: \'16px\', margin: \'8px 0\' }}>1. Datos de la persona</h4>';
next = once(next, formAnchor, '  </label>\n              ' + mobile + '\n              <h4 style={{ color: \'#FFF8EE\', fontSize: \'16px\', margin: \'8px 0\' }}>1. Datos de la persona</h4>');
try {
  const ts = require('typescript');
  const parsed = ts.createSourceFile(file,next,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  if (parsed.parseDiagnostics.length) throw Error('Error de sintaxis TSX. No se ha modificado nada.');
} catch (error) {
  if (error.code !== 'MODULE_NOT_FOUND') throw error;
  console.log('TypeScript no disponible aqui; comprueba con npm run build.');
}
const backup = fs.mkdtempSync('respaldo-solapar-citas-movil-');
const dest = path.join(backup,file);
fs.mkdirSync(path.dirname(dest),{recursive:true});
fs.copyFileSync(file,dest);
const temp = file + '.lst-overlap.tmp';
try {
  fs.writeFileSync(temp,next,{encoding:'utf8',flag:'wx'});
  fs.renameSync(temp,file);
} catch(error) {
  if(fs.existsSync(temp)) fs.unlinkSync(temp);
  throw error;
}
console.log('Instalado. Respaldo: ' + backup);
console.log('Ejecuta npm run build. No se ha modificado Supabase.');