const fs = require('node:fs');
const path = require('node:path');
const candidates = ['src/App.tsx','App.tsx'].filter(p=>fs.existsSync(p));
if(candidates.length!==1) throw Error('No se encuentra un único App.tsx. Ejecuta desde la raíz de L’Studio Ana.');
const file=candidates[0], source=fs.readFileSync(file,'utf8');
const marker='lst-mobile-out-of-hours-v1';
if(source.includes(marker)){console.log('La mejora ya está instalada.');process.exit(0);}
const anchor='return <><AgendaStateLegend/><div className="studio-agenda-grid"';
if(source.split(anchor).length!==2 || !source.includes('const [enableOutOfHours, setEnableOutOfHours]') || !source.includes('const staffCanManageAppointments=') || !source.includes('const renderDurationAgenda =')) throw Error('La versión de la agenda no coincide. No se ha modificado nada.');
const addition=`return <><AgendaStateLegend/>{staffCanManageAppointments && <div className="lst-mobile-out-of-hours-v1">
        <style>{'.lst-mobile-out-of-hours-v1{display:none}@media(max-width:1024px){.lst-mobile-out-of-hours-v1{display:flex;position:sticky;left:0;align-items:center;gap:7px;flex-wrap:wrap;width:fit-content;max-width:min(100%, 90vw);padding:4px 0 8px;box-sizing:border-box}}'}</style>
        <button type="button" aria-pressed={enableOutOfHours} onClick={()=>setEnableOutOfHours(value=>!value)}
          style={{minHeight:40,padding:'6px 12px',border:'1px solid #C5A059',borderRadius:8,background:enableOutOfHours?'#E4C687':'#322A25',color:enableOutOfHours?'#29231F':'#E4C687',fontSize:12,fontWeight:700,cursor:'pointer'}}>
          {enableOutOfHours?'✓ Horario ampliado · Desactivar':'+ Ampliar horario'}
        </button>
        {enableOutOfHours&&<span style={{fontSize:11,color:'#D6CBB8'}}>08:00–22:00 · Solo administración</span>}
      </div>}<div className="studio-agenda-grid"`;
const next=source.replace(anchor,addition);
try {
  const ts=require('typescript');
  const parsed=ts.createSourceFile(file,next,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  if(parsed.parseDiagnostics.length)throw Error(parsed.parseDiagnostics.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' ')).join('\n'));
} catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;console.log('TypeScript no disponible; la compilación verificará la sintaxis.');}
const backup=fs.mkdtempSync('respaldo-horario-movil-');
fs.copyFileSync(file,path.join(backup,'App.tsx'));
fs.writeFileSync(file,next);
console.log('Instalado. Copia de seguridad: '+backup+' . Ejecuta npm run build.');