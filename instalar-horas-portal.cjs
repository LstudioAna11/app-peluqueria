const fs = require('fs');
const path = require('path');
const file = 'src/MethodPortal.tsx';
try {
  let source = fs.readFileSync(file,'utf8');
  if(source.includes('METHOD_PHASE_HOURS_PORTAL_V1')) { console.log('HORAS DEL PORTAL YA INSTALADAS.'); process.exit(0); }
  function replaceOnce(a,b) {if(source.split(a).length!==2)throw Error('No coincide el listado de sesiones. No se ha modificado nada.');source=source.replace(a,b);}
  const marker = "{s.date?' · '+fmt(s.date):''}</p>";
  const replacement = `{s.date?' · '+fmt(s.date):''}{/* METHOD_PHASE_HOURS_PORTAL_V1 */}{s.date && s.state !== 'reschedule' ? (typeof s.time === 'string' && /^([01]\\d|2[0-3]):[0-5]\\d$/.test(s.time) ? ' · '+s.time+' h'+(s.state==='done'?' (hora prevista)':s.dateType==='suggested'?' (orientativa)':'') : s.state==='pending'?' · Hora por concretar':'') : ''}</p>`;
  replaceOnce(marker,replacement);
  const nextOld = '{fmt(next.date)} {next.time}</p>';
  const nextNew = `{fmt(next.date)}{typeof next.time==='string' && /^([01]\\d|2[0-3]):[0-5]\\d$/.test(next.time)?' · '+next.time+' h'+(next.dateType==='suggested'?' (orientativa)':''):' · Hora por concretar'}</p>`;
  if(source.split(nextOld).length===2)source=source.replace(nextOld,nextNew);
  const backup=path.join('respaldo-horas-portal-'+Date.now(),file);
  fs.mkdirSync(path.dirname(backup),{recursive:true});fs.copyFileSync(file,backup);fs.writeFileSync(file,source);
  console.log('HORAS DEL PORTAL INSTALADAS. Respaldo: '+backup);
} catch(e){console.error('NO INSTALADO: '+e.message);process.exitCode=1;}