const fs = require('fs');
const path = require('path');
const file = 'src/MethodPortal.tsx';
try {
  const source = fs.readFileSync(file, 'utf8');
  const before = '<h3>METHOD</h3>';
  const after = '<span style={{display:"block",fontSize:"10px",fontWeight:600,letterSpacing:"0.22em",lineHeight:1.3,marginBottom:"3px",color:"#e4c687"}}>PROGRAMA</span><h3>METHOD</h3>';
  if (source.includes(after)) {
    console.log('TITULO METHOD YA ACTUALIZADO.');
  } else {
    if (source.split(before).length !== 2 || !source.includes('className="method-heading"')) throw new Error('No se encuentra el encabezado esperado. No se ha modificado nada.');
    const backup = path.join('respaldo-titulo-method-'+Date.now(), file);
    fs.mkdirSync(path.dirname(backup), {recursive:true});
    fs.copyFileSync(file, backup);
    fs.writeFileSync(file, source.replace(before, after));
    console.log('TITULO PROGRAMA METHOD ACTUALIZADO. Respaldo: '+backup);
  }
} catch(e) { console.error('NO INSTALADO: '+e.message); process.exitCode = 1; }