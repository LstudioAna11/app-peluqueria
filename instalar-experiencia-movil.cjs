const fs = require('fs');
const path = require('path');
const appPath = 'src/App.tsx';
const cssPath = 'src/index.css';
const marker = 'lst-mobile-experience-v2';
if (!fs.existsSync('package.json') || !fs.existsSync(appPath) || !fs.existsSync(cssPath)) throw Error('Ejecuta este instalador en la raíz del proyecto Bolt.');
const original = fs.readFileSync(appPath, 'utf8');
const originalCss = fs.readFileSync(cssPath, 'utf8');
if (original.includes(marker) && originalCss.includes(marker)) { console.log('La mejora móvil ya está instalada.'); process.exit(0); }
if (original.includes(marker) || originalCss.includes(marker)) throw Error('Instalación parcial detectada. No se ha modificado nada.');
let app = original;
function once(from,to) {
  if (app.split(from).length !== 2) throw Error('No se encontró un punto único de instalación: '+from.slice(0,100));
  app=app.replace(from,to);
}
const navStart=app.indexOf('<nav className="lst-bottom-nav lst-with-bonos"');
const navEnd=app.indexOf('</nav>',navStart);
if(navStart<0||navEnd<0)throw Error('No se encontró la barra inferior del portal.');
const oldNav=app.slice(navStart,navEnd+6);
let nav=oldNav;
function navOnce(from,to){if(nav.split(from).length!==2)throw Error('Barra inferior distinta: '+from);nav=nav.replace(from,to);}
for(const screen of ['clientPortal','myAppointmentsPage','clientHistoryPage']) {
 const cls=`className={currentScreen === '${screen}' ? 'lst-bottom-active' : ''}`;
 navOnce(cls,cls+` aria-current={currentScreen === '${screen}' ? 'page' : undefined}`);
}
const serviceActive="currentScreen === 'catalogBooking' || currentScreen === 'categoryScreen' || currentScreen === 'serviceDetail'";
const active=`(${serviceActive} || currentScreen === 'visualAgenda')`;
navOnce(`className={${serviceActive} ? 'lst-bottom-active' : ''}`,`className={${active} ? 'lst-bottom-active' : ''} aria-current={${active} ? 'page' : undefined}`);
for(const screen of ['clientPortal','catalogBooking','myAppointmentsPage']) {
 navOnce(`setCurrentScreen('${screen}'); }}>`,`setCurrentScreen('${screen}'); window.scrollTo({top:0,behavior:'auto'}); }}> `);
}
navOnce("onClick={() => setCurrentScreen('clientHistoryPage')}","onClick={() => { setCurrentScreen('clientHistoryPage'); window.scrollTo({top:0,behavior:'auto'}); }}");
nav=nav.replace("window.scrollTo({top:0,behavior:'smooth'})","window.scrollTo({top:0,behavior:'auto'})");
// Keep the nav labels, actions and icons unchanged.
once(oldNav,nav);
once('onClick={() => setSelectedVisualTime(time)} style={{ minHeight:',`onClick={() => { setSelectedVisualTime(time); if (window.matchMedia('(max-width: 640px)').matches) window.requestAnimationFrame(() => { const review=document.getElementById('lst-mobile-reservation-review'); if (!review) return; review.focus({preventScroll:true}); review.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); }); }} style={{ minHeight:`);
once('<div className="lst-booking-review lst-booking-simple">',`<div className="lst-booking-review lst-booking-simple" id="lst-mobile-reservation-review" tabIndex={-1} aria-label={t('bookingSimpleSummary')}>`);
once('<fieldset disabled={visualBookingBusy} aria-busy={visualBookingBusy}',`<fieldset className="lst-mobile-reservation-form" disabled={visualBookingBusy} aria-busy={visualBookingBusy}`);
once('{/* lst-reserva-intuitiva-v1 */}',`{/* ${marker} · mejora móvil sin nuevas consultas */}\n          {/* lst-reserva-intuitiva-v1 */}`);
const css=originalCss+`\n/* ${marker}: portal únicamente, sin modificar la intranet. */
@media (max-width: 640px) {
  [data-studio-portal="true"] .lst-bottom-nav.lst-with-bonos {
    display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:0;
    padding-inline: max(4px, env(safe-area-inset-left)) max(4px, env(safe-area-inset-right));
    box-sizing:border-box; align-items:stretch;
  }
  [data-studio-portal="true"] .lst-bottom-nav.lst-with-bonos > button {
    min-width:0; min-height:58px; padding:5px 2px; justify-content:center; gap:3px;
  }
  [data-studio-portal="true"] .lst-bottom-nav.lst-with-bonos > button > svg { flex-shrink:0; }
  [data-studio-portal="true"] .lst-bottom-nav.lst-with-bonos > button > span {
    max-width:100%; min-width:0; font-size:clamp(9px,2.7vw,11px); line-height:1.15;
    overflow-wrap:anywhere; text-align:center; display:-webkit-box; -webkit-line-clamp:2;
    -webkit-box-orient:vertical; overflow:hidden;
  }
  [data-studio-portal="true"] .lst-mobile-booking { bottom:calc(84px + env(safe-area-inset-bottom)); }
  [data-studio-portal="true"].lst-has-booking-summary { padding-bottom:calc(245px + env(safe-area-inset-bottom)) !important; }
  @supports selector(:has(*)) {
    [data-studio-portal="true"].lst-has-booking-summary:has(.lst-mobile-booking details[open]) {
      padding-bottom:calc(245px + 25dvh + env(safe-area-inset-bottom)) !important;
    }
  }
  [data-studio-portal="true"] .lhc-home { padding-bottom:calc(108px + env(safe-area-inset-bottom)) !important; }
  [data-studio-portal="true"] .lst-mobile-reservation-form { padding-bottom:calc(16px + env(safe-area-inset-bottom)) !important; }
  [data-studio-portal="true"] .lst-mobile-reservation-form :is(input:not([type="checkbox"]):not([type="radio"]),textarea,select) { font-size:16px !important; max-width:100%; }
  [data-studio-portal="true"] .lst-mobile-reservation-form .lst-booking-review { scroll-margin-block-start:18px; }
  [data-studio-portal="true"] .lst-mobile-booking > details > summary { min-height:44px !important; display:flex; align-items:center; }
}
`;
const backup=path.join('respaldo-experiencia-movil-'+Date.now(),'src');fs.mkdirSync(backup,{recursive:true});fs.writeFileSync(path.join(backup,'App.tsx'),original);fs.writeFileSync(path.join(backup,'index.css'),originalCss);
try { fs.writeFileSync(appPath,app);fs.writeFileSync(cssPath,css); }catch(e){fs.writeFileSync(appPath,original);fs.writeFileSync(cssPath,originalCss);throw e;}
console.log('Experiencia móvil instalada. Sin cambios en Supabase ni en reservas. Respaldo: '+path.dirname(backup));