// LStudio Ana - Solo nombre de la proxima cita, en negrita.
var fs = require('fs');
var file = 'src/AdminPanelView.tsx';
var original = fs.readFileSync(file, 'utf8');
var before = "<small>{nextSummary ? nextSummary.clientName : 'Sin más citas confirmadas hoy'}</small>";
var after = "<small style={{ fontWeight: 700 }}>{nextSummary ? nextSummary.clientName : 'Sin más citas confirmadas hoy'}</small>";
var service = '{nextSummary && <small>{appointmentServiceNames(nextSummary)}</small>}';
var lines = original.split('\n');
var matches = [];
for (var i = 0; i < lines.length; i++) {
  if (lines[i].trim() === before || lines[i].trim() === after) matches.push(i);
}
if (matches.length !== 1) throw new Error('No se reconoce la tarjeta de proxima cita. Sin cambios.');
var index = matches[0];
lines[index] = lines[index].replace(before, after);
if (index + 1 < lines.length && lines[index + 1].trim() === service) lines.splice(index + 1, 1);
var updated = lines.join('\n');
if (updated === original) {
  console.log('El resumen ya muestra solo el nombre en negrita.');
} else {
  var backup = 'respaldo-resumen-negrita-' + Date.now();
  fs.mkdirSync(backup + '/src', {recursive:true});
  fs.writeFileSync(backup + '/' + file, original, {flag:'wx'});
  fs.writeFileSync(file, updated, 'utf8');
  console.log('NOMBRE EN NEGRITA INSTALADO. Copia de seguridad: ' + backup);
}