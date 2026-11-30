const fs = require('fs');
const path = require('path');
const file = 'src/MethodPortal.tsx';
try {
  let source = fs.readFileSync(file, 'utf8');
  if (source.includes('METHOD_GIFT_SESSION_STATE_V1')) {
    console.log('CORRECCION YA INSTALADA.');
    process.exit(0);
  }
  function replaceOnce(oldText, newText) {
    if (source.split(oldText).length !== 2) throw new Error('No coincide la version de MethodPortal.tsx. No se ha modificado nada.');
    source = source.replace(oldText, newText);
  }
  replaceOnce('function SessionGift({gift}:{gift?:GiftInfo|null}){', '/* METHOD_GIFT_SESSION_STATE_V1 */\nfunction SessionGift({gift,completed=false}:{gift?:GiftInfo|null;completed?:boolean}){');
  replaceOnce("{gift.unlocked?'Obsequio desbloqueado':'Beneficio por reserva anticipada · pendiente de confirmar'}", "{completed?'Sesión realizada':gift.unlocked?'Obsequio desbloqueado':'Beneficio por reserva anticipada · pendiente de confirmar'}");
  replaceOnce("{s.services.length>0&&<p>{s.services.join(' · ')}</p>}<SessionGift gift={s.gift}/>", "{s.services.length>0&&<p>{s.services.join(' · ')}</p>}<SessionGift gift={s.gift} completed={s.state==='done'}/>");
  const backup = path.join('respaldo-estado-sesion-'+Date.now(), file);
  fs.mkdirSync(path.dirname(backup), {recursive:true});
  fs.copyFileSync(file, backup);
  fs.writeFileSync(file, source);
  console.log('ESTADO DE SESIONES CORREGIDO. Respaldo: '+backup);
} catch (e) {
  console.error('NO INSTALADO: '+e.message);
  process.exitCode = 1;
}