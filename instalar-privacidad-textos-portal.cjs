const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const file = 'src/App.tsx';
const helper = 'src/portalPrivatePriceText.ts';
const marker = 'lst-private-price-text-v1';
if (!fs.existsSync('package.json') || !fs.existsSync(file)) throw Error('Ejecuta desde la raiz del proyecto Bolt.');
const original = fs.readFileSync(file, 'utf8');
if (original.includes(marker)) {
  if (!fs.existsSync(helper)) throw Error('Falta el modulo de privacidad.');
  console.log('Privacidad de textos ya instalada.');
  process.exit(0);
}
const source = "// lst-private-price-text-v1: presentation only; never change stored prices.\nexport function hideServicePriceText(value: string): string {\n  const amount = '(?:\\\\d{1,3}(?:[.\\\\u00a0 ]\\\\d{3})+(?:,\\\\d{1,2})?|\\\\d+(?:[.,]\\\\d{1,2})?)';\n  const currency = '(?:€|EUR\\\\b|euros?\\\\b)';\n  const money = '(?:' + amount + '\\\\s*' + currency + '|' + currency + '\\\\s*' + amount + ')';\n  const pattern = new RegExp('(?:\\\\s*[-–—·:]\\\\s*)?(?:(?:desde|aprox(?:imadamente)?\\\\.?|precio)\\\\s+)?' + money, 'gi');\n  return value.replace(pattern, '').replace(/\\(\\s*\\)/g, '').replace(/\\s+\\)/g, ')').replace(/\\(\\s+/g, '(').replace(/ {2,}/g, ' ').trim();\n}\n";
if (fs.existsSync(helper)) throw Error('El modulo ya existe sin el marcador. No se ha modificado nada.');
let updated = original;
function replaceOnce(from, to) {
  if (updated.split(from).length !== 2) throw Error('No se encuentra una referencia unica. No se ha modificado nada: ' + from.slice(0,100));
  updated = updated.replace(from, () => to);
}
if (!original.includes('const portalShowsPrices = portalPricePolicy?.screen === currentScreen')) throw Error('Falta la politica de precios del portal anterior.');
replaceOnce("import { getBookingName, getAppointmentServiceNames, compactServiceText } from './serviceNames';", "import { getBookingName, getAppointmentServiceNames, compactServiceText } from './serviceNames';\nimport { hideServicePriceText } from './portalPrivatePriceText'; // " + marker);
replaceOnce('const appointmentServiceNames = (appointment: Appointment) => getAppointmentServiceNames(appointment, catalog);', `const visibleServiceText = (text: string) => currentScreen === 'adminPanel' || portalShowsPrices ? text : hideServicePriceText(text);
  const appointmentServiceNames = (appointment: Appointment) => visibleServiceText(getAppointmentServiceNames(appointment, catalog));`);
replaceOnce('const compactVisitText = (text: string) => compactServiceText(text, catalog);', 'const compactVisitText = (text: string) => visibleServiceText(compactServiceText(text, catalog));');
replaceOnce("' a las ' + registeredAppointment.time + '. Servicios: ' + registeredAppointment.serviceSubcategory +", "' a las ' + registeredAppointment.time + '. Servicios: ' + hideServicePriceText(getAppointmentServiceNames(registeredAppointment, catalog)) +");
const backup = 'respaldo-privacidad-textos-' + Date.now();
fs.mkdirSync(path.join(backup,'src'),{recursive:true});
fs.copyFileSync(file,path.join(backup,file));
try {
  fs.writeFileSync(helper,source,{flag:'wx'});
  fs.writeFileSync(file,updated);
} catch(e) { fs.copyFileSync(path.join(backup,file),file); if(fs.existsSync(helper))fs.unlinkSync(helper); throw e; }
console.log('Privacidad de textos instalada. Precios, anticipos y registros originales intactos.');
console.log('Respaldo: '+backup);
