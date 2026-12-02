// LStudio Ana - Champan rosado para las alertas de reserva online.
var fs = require('fs');
var file = 'src/online-booking-alerts.css';
if (!fs.existsSync(file)) throw new Error('No se encuentra el archivo de estilos de alertas online. Sin cambios.');
var original = fs.readFileSync(file, 'utf8');
if (original.indexOf('.lst-online-badge.lst-online-new') === -1 || original.indexOf('.lst-online-toast') === -1) throw new Error('Estilos no reconocidos. Sin cambios.');
var updated = original.replace(/#69d6cb\b/gi, '#e5bfab').replace(/#172e2b\b/gi, '#593b30');
if (updated === original) {
  if (original.indexOf('#e5bfab') !== -1) console.log('El color champan ya esta instalado.');
  else throw new Error('No se ha encontrado el color original. Sin cambios.');
} else {
  var backup = 'respaldo-color-online-' + Date.now();
  fs.mkdirSync(backup + '/src', {recursive:true});
  fs.writeFileSync(backup + '/' + file, original, {flag:'wx'});
  fs.writeFileSync(file, updated, 'utf8');
  console.log('COLOR CHAMPAN INSTALADO. Copia de seguridad: ' + backup);
}