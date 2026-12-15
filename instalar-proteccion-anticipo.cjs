const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const file = 'src/App.tsx';
const mark = 'lst-advance-waiver-confirm-v1';
if (!fs.existsSync(file) || !fs.existsSync('package.json')) {
  throw Error('Ejecuta desde la raiz del proyecto de citas LStudio Ana.');
}
const source = fs.readFileSync(file, 'utf8');
if (source.includes(mark)) {
  console.log('La proteccion del anticipo ya esta instalada.');
  process.exit(0);
}
function once(input, from, to) {
  assert.equal(input.split(from).length, 2, 'Version no reconocida. No se ha modificado nada.');
  return input.replace(from, to);
}
const before = '    const dateFormattedStr = `${String(targetDateObj.getDate()).padStart(2, \'0\')}/${String(targetDateObj.getMonth() + 1).padStart(2, \'0\')}/${targetDateObj.getFullYear()}`;\n    const newApp: Appointment = {\n      bookingChannel: \'admin\',';
const guard = [
  '    // ' + mark,
  '    // A normal edit must not silently waive a deposit.',
  '    if (modalWaiveDeposit && !editingAppointment?.depositWaived) {',
  '      const pendingAmount = editingAppointment?.advancePayment?.status === "pending" ? editingAppointment.advancePayment.amount : 0;',
  '      const message = pendingAmount > 0',
  '        ? "Esta cita tiene un Bizum de " + pendingAmount.toFixed(2).replace(".", ",") + " euros pendiente. Al quitar el anticipo, la cita puede quedar confirmada sin recibir el pago.\\n\\n¿Confirmas que quieres eliminar el requisito de anticipo?"',
  '        : "¿Confirmas que quieres guardar esta cita sin solicitar anticipo? Se aplicara la exencion por cliente de confianza.";',
  '      if (!window.confirm(message)) {',
  '        setModalWaiveDeposit(false);',
  '        return;',
  '      }',
  '    }',
  ''
].join('\n');
let next = once(source, before, guard + before);
next = once(next,
  '          waiveDeposit: modalWaiveDeposit,\n          durationMinutes: updated.durationMinutes,',
  '          // Only an intentional change may alter the server-owned exemption.\n          ...(modalWaiveDeposit !== !!editingAppointment.depositWaived ? {waiveDeposit: modalWaiveDeposit} : {}),\n          durationMinutes: updated.durationMinutes,'
);
try {
  const ts = require('typescript');
  const parsed = ts.createSourceFile(file, next, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  if (parsed.parseDiagnostics.length) {
    throw Error('La comprobacion TSX fallo. No se ha modificado nada.');
  }
} catch (error) {
  if (error.code !== 'MODULE_NOT_FOUND') throw error;
  console.log('TypeScript no esta instalado aqui; comprueba con npm run build.');
}
const backup = fs.mkdtempSync('respaldo-proteccion-anticipo-');
const dest = path.join(backup, file);
fs.mkdirSync(path.dirname(dest), {recursive:true});
fs.copyFileSync(file, dest);
const temp = file + '.lst-advance-waiver.tmp';
try {
  fs.writeFileSync(temp, next, {encoding:'utf8',flag:'wx'});
  fs.renameSync(temp, file);
} catch(error) {
  if(fs.existsSync(temp)) fs.unlinkSync(temp);
  throw error;
}
console.log('Proteccion instalada. Respaldo: ' + backup);
console.log('Ejecuta npm run build. No se han modificado datos ni Supabase.');