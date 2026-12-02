// LStudio Ana - Ocultar servicios solo en la tarjeta de proxima cita.
var fs = require('fs');
var file = 'src/AdminPanelView.tsx';
if (!fs.existsSync(file)) throw new Error('No se encuentra AdminPanelView.tsx. Sin cambios.');
var original = fs.readFileSync(file, 'utf8');
var anchor = "<small>{nextSummary ? nextSummary.clientName : 'Sin más citas confirmadas hoy'}</small>";
var service = '{nextSummary && <small>{appointmentServiceNames(nextSummary)}</small>}';
var lines = original.split('\n');
var matches = [];
for (var i = 1; i < lines.length; i++) {
  if (lines[i].trim() === service && lines[i-1].trim() === anchor) matches.push(i);
}
if (matches.length === 0 && original.indexOf(anchor) !== -1 && original.indexOf(service) === -1) {
  console.log('La tarjeta ya muestra solo el nombre.');
} else {
  if (matches.length !== 1) throw new Error('No se reconoce la tarjeta de proxima cita. Sin cambios.');
  lines.splice(matches[0], 1);
  var updated = lines.join('\n');
  var backup = 'respaldo-resumen-nombre-' + Date.now();
  fs.mkdirSync(backup + '/src', {recursive:true});
  fs.writeFileSync(backup + '/' + file, original, {flag:'wx'});
  fs.writeFileSync(file, updated, 'utf8');
  console.log('RESUMEN SIMPLIFICADO. Copia de seguridad: ' + backup);
}