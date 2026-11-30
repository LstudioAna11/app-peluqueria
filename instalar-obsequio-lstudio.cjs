const fs = require('fs');
const file = 'src/MethodPortal.tsx';
const oldLabel = 'Tu obsequio METHOD';
const newLabel = 'Tu obsequio METHOD L´STUDIO';
try {
  const source = fs.readFileSync(file, 'utf8');
  if (source.includes(newLabel)) {
    console.log('EL TITULO YA ESTA ACTUALIZADO.');
  } else {
    const before = '<strong>🎁 ' + oldLabel + '</strong>';
    const after = '<strong>🎁 ' + newLabel + '</strong>';
    if (source.split(before).length !== 2) throw new Error('No se encuentra el titulo exacto. No se ha modificado nada.');
    const backup = 'respaldo-obsequio-marca-' + Date.now() + '.tsx.bak';
    fs.copyFileSync(file, backup);
    fs.writeFileSync(file, source.replace(before, after));
    console.log('TITULO DEL OBSEQUIO ACTUALIZADO. Respaldo: ' + backup);
  }
} catch (error) {
  console.error('NO INSTALADO: ' + error.message);
  process.exitCode = 1;
}