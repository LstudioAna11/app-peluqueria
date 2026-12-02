// L'Studio Ana - agenda fija, marca y fecha centradas. Compatible con agenda fija lateral v2 y corrección v3.
const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const files=['src/AdminPanelView.tsx','src/App.tsx'];
const marker='lst-agenda-fixed-v3';
const originals=files.map(f=>fs.readFileSync(f,'utf8'));
const brandMarker='lst-agenda-brand-center-v4';
if(originals[0].includes(brandMarker)){console.log('La marca y fecha centradas ya están instaladas.');process.exit(0);}
if(originals.some(s=>!s.includes('lst-agenda-fija-lateral-v2')) || originals[0].includes(marker)!==originals[1].includes(marker))throw Error('Se necesita la agenda fija lateral v2 o v3 completa. No se ha modificado nada.');
let [admin,app]=originals;
function one(s,a,b){if(s.split(a).length!==2)throw Error('Bloque no reconocido. Sin cambios: '+a.slice(0,100));return s.replace(a,()=>b);}
function part(s,a,b){const i=s.indexOf(a),j=s.indexOf(b,i+a.length);if(i<0||j<0||s.indexOf(a,i+a.length)>=0)throw Error('Bloque no reconocido. Sin cambios: '+a.slice(0,100));return s.slice(i,j);}
if(!admin.includes(marker)){
const old=part(admin,' // lst-agenda-fija-lateral-v2: calcular',' const holidayWriteRef');
admin=one(admin,old,` // ${marker}: calcular desde la altura efectiva del contenedor, no desde el scroll del documento.
 useEffect(()=>{
   if(adminTab!=='agenda'||promotionsOpen)return;
   const scroll=agendaScrollRef.current,controls=agendaControlsRef.current,right=agendaRightRef.current;
   if(!scroll||!controls||!right)return;
   const shell=scroll.closest<HTMLElement>('.studio-admin-shell');
   if(!shell)return;
   const root=shell.parentElement;
   const header=shell.querySelector('.studio-admin-header');
   const status=root?.querySelector('.studio-live-status');
   const desktop=window.matchMedia('(min-width:1100px) and (min-height:400px)');
   let frame=0;
   const px=(v:string)=>parseFloat(v)||0;
   const update=()=>{
     if(!window.matchMedia('(min-width:701px)').matches){scroll.style.removeProperty('--lst-agenda-height');right.style.removeProperty('--lst-side-height');props.setAgendaFitRow(30);return;}
     if(!desktop.matches||props.agendaDensity!=='fit'){
       const available=Math.max(150,Math.floor(window.innerHeight-scroll.getBoundingClientRect().top-18));
       scroll.style.setProperty('--lst-agenda-height',available+'px');
       right.style.setProperty('--lst-side-height',Math.max(150,Math.floor(window.innerHeight-right.getBoundingClientRect().top-18))+'px');
       props.setAgendaFitRow(30);return;
     }
     scroll.style.removeProperty('--lst-agenda-height');right.style.removeProperty('--lst-side-height');
     const grid=scroll.querySelector<HTMLElement>('.studio-agenda-grid');
     if(!grid||!grid.firstElementChild||!hoursList.length)return;
     const gridRect=grid.getBoundingClientRect(),scrollRect=scroll.getBoundingClientRect();
     const gs=getComputedStyle(grid),ss=getComputedStyle(scroll);
     const heading=Math.max(...Array.from(grid.children).slice(0,1+(agendaViewMode==='week'?semanaActual.length:1)).map(el=>el.getBoundingClientRect().height));
     const overhead=gridRect.top-scrollRect.top+heading+px(gs.paddingTop)+px(gs.paddingBottom)+px(gs.borderBottomWidth)+px(gs.borderTopWidth)+px(ss.paddingBottom)+px(ss.borderBottomWidth)+1;
     const available=scrollRect.height-overhead;
     const row=Math.max(1,Math.floor((available/hoursList.length)*100)/100);
     props.setAgendaFitRow(prev=>Math.abs(prev-row)<0.009?prev:row);
     scroll.scrollTop=0;scroll.scrollLeft=0;
   };
   const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);};
   const observer=new ResizeObserver(schedule);
   [root,shell,header,status,controls,scroll,scroll.querySelector('.asl-legend'),scroll.querySelector('.studio-agenda-grid > div:first-child')].forEach(el=>{if(el)observer.observe(el);});
   window.addEventListener('resize',schedule);schedule();
   return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('resize',schedule);};
 },[adminTab,promotionsOpen,agendaExpanded,agendaSummaryOpen,agendaMenuFolded,props.agendaDensity,hoursList.length,agendaViewMode,props.clientForAppointment]);
`);
admin=one(admin,"'lst-agenda-workspace lst-agenda-fija-lateral'","'lst-agenda-workspace lst-agenda-fija-lateral lst-agenda-fixed-v3'");
// La misma navegación y los mismos eventos se reutilizan en la cabecera de ordenador.
const nav=part(admin,'                  <nav aria-label="Navegar por fechas de agenda"','                  <button className="studio-new-appointment"');
admin=one(admin,nav,nav.replace('className="studio-agenda-date-navigation"','className="studio-agenda-date-navigation lst-agenda-range-inline"'));
const toggle=part(admin,"            {!promotionsOpen && adminTab==='agenda' && !agendaExpanded && agendaMenuFolded && <button",'          </div>\n          <nav className="studio-mobile-nav"');
admin=one(admin,toggle,`            {!promotionsOpen && adminTab==='agenda' && <div className="lst-agenda-range-center">\n${nav}            </div>}
            <div className="lst-agenda-header-actions">
${toggle}            </div>
`);
const css=`
/* ${marker}: cabecera centrada y espacio de trabajo fijo, solo en ordenador. */
.lst-agenda-range-center {display:none;}
.lst-agenda-header-actions {display:contents;}
@media screen and (min-width:1100px) {
  .lst-agenda-fixed-v3 .studio-admin-header {display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,2.4fr) minmax(0,1fr);align-items:center;gap:8px;}
  .lst-agenda-fixed-v3 .lst-agenda-header-actions {display:flex;justify-content:flex-end;align-items:center;gap:5px;flex-wrap:wrap;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center {display:flex;justify-content:center;min-width:0;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center .studio-agenda-date-navigation {display:flex;align-items:center;justify-content:center;gap:12px!important;flex:0 1 auto;min-width:0;width:100%;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center h3 {font-family:'Garet','Poppins',Arial,sans-serif!important;font-size:clamp(17px,1.65vw,24px)!important;font-weight:600!important;letter-spacing:0!important;line-height:1.2!important;color:#F1D8A3!important;text-shadow:none!important;text-wrap:balance;text-align:center;flex:0 1 auto;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center button {flex:0 0 29px;min-height:29px!important;min-width:29px!important;font-size:23px!important;line-height:1;}
  .lst-agenda-fixed-v3 .lst-agenda-top .lst-agenda-range-inline {display:none!important;}
  .lst-agenda-fixed-v3 .lst-agenda-top .studio-agenda-toolbar {justify-content:flex-start;}
  .lst-agenda-fixed-v3 .studio-desktop-nav > p {letter-spacing:1px!important;margin-bottom:3px!important;padding:0 4px!important;}
  .lst-agenda-fixed-v3 .studio-desktop-nav > button {min-height:29px!important;padding:4px 6px!important;font-size:12px!important;}
  .lst-agenda-fixed-v3 .lst-agenda-right,.lst-agenda-fixed-v3 .lst-agenda-right > *, .lst-agenda-fixed-v3 .lst-agenda-quick > * {min-width:0;max-width:100%;box-sizing:border-box;}
  .lst-agenda-fixed-v3 .lst-agenda-right .studio-calendar-tools > div {min-width:0;}
  .lst-agenda-fixed-v3 .studio-calendar-tools .studio-mini-day {min-width:0!important;}
  .lst-agenda-fixed-v3 .lst-agenda-right .studio-day-summary small {overflow-wrap:anywhere;}
  .lst-agenda-fixed-v3 .lst-agenda-quick .lst-online-controls {flex-wrap:wrap;}
  .lst-agenda-fixed-v3 .lst-agenda-quick .lst-online-button {white-space:normal;}
  .lst-agenda-fixed-v3 .lst-agenda-quick #agenda-search {min-width:0!important;box-sizing:border-box;}
  .lst-agenda-fixed-v3 .lst-agenda-quick .lst-agenda-density select {max-width:calc(100% - 45px);}
}
@media screen and (min-width:1100px) and (min-height:400px) {
  body:has(.lst-agenda-fixed-v3.lst-agenda-fit-mode) {overflow:hidden;}
  div:has(> .lst-agenda-fixed-v3.lst-agenda-fit-mode) {height:100dvh!important;min-height:0!important;max-height:100dvh!important;box-sizing:border-box!important;padding:4px 6px!important;overflow:clip;}
  div:has(> .lst-agenda-fixed-v3.lst-agenda-fit-mode) > .studio-live-status {flex:0 0 auto;padding:0 8px!important;gap:5px!important;font-size:10px!important;}
  div:has(> .lst-agenda-fixed-v3.lst-agenda-fit-mode) > .studio-live-status button {min-height:23px!important;padding:2px 6px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode {flex:1 1 0;min-height:0;height:auto!important;grid-template-rows:auto minmax(0,1fr);align-items:stretch!important;box-sizing:border-box;padding:3px 4px!important;gap:4px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode > .studio-desktop-nav {grid-row:2;align-self:start;position:static!important;max-height:100%!important;overflow-y:auto;overflow-x:hidden;box-sizing:border-box;gap:2px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode > .studio-admin-content {grid-row:2;display:flex;flex-direction:column;min-height:0;min-width:0;padding:4px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-layout {flex:1 1 0;min-height:0;grid-template-rows:minmax(0,1fr);align-items:stretch!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-calendar-main {min-height:0;height:100%;box-sizing:border-box;gap:3px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .lst-agenda-top {flex:0 0 auto;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-scroll {flex:1 1 0;min-height:0;max-height:none!important;height:auto!important;overflow:hidden!important;overscroll-behavior:none!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-grid {row-gap:0!important;min-height:0;box-sizing:border-box;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-grid > div:first-child,.lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-day-heading {position:static!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-slot {box-sizing:border-box;min-height:0!important;min-width:0!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-appointment {padding:1px 3px!important;gap:0!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-appointment > div:first-child {gap:1px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-appointment > div:first-child > strong {font-size:9px!important;line-height:1.1!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .lst-agenda-right {height:100%;max-height:none!important;min-height:0;overflow-y:auto;overflow-x:hidden;gap:3px;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .lst-agenda-right > .studio-calendar-tools {gap:3px!important;padding:5px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-day-summary {gap:2px;margin-bottom:2px;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-summary-pending {margin-bottom:3px;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-summary-pending button {padding:3px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .lst-agenda-quick {gap:3px;padding:5px;flex:0 0 auto;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .lst-agenda-quick .pk-inventory {grid-template-columns:minmax(0,1fr);gap:2px;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .lst-agenda-quick .pk-stock,.lst-agenda-fixed-v3.lst-agenda-fit-mode .lst-agenda-quick .lst-online-button {min-height:23px!important;padding:2px 4px!important;}
}
`;
admin=one(admin,'          `}</style>\n          <OnlineBookingToast',css+'          `}</style>\n          <OnlineBookingToast');
// Activar el nuevo modo ajustado la primera vez, sin eliminar los otros tamaños.
app=one(app,'  // lst-agenda-fija-lateral-v2\n','  // lst-agenda-fija-lateral-v2\n  // '+marker+'\n');
if(app.split('lst-agenda-density-v2').length!==3)throw Error('Preferencia de tamaño no reconocida. Sin cambios.');
app=app.replaceAll('lst-agenda-density-v2','lst-agenda-density-v3');
}
// Centrar la marca existente, sin cambiar el archivo de imagen, su enlace ni traducciones.
admin=one(admin,`<div style={{display:'flex',alignItems:'center',gap:14,flexWrap:'wrap'}}><img src={headerLogoSrc}`,`<div className="${brandMarker}" style={{display:'flex',alignItems:'center',gap:14,flexWrap:'wrap'}}><img src={headerLogoSrc}`);
const brandCss=`
/* ${brandMarker}: dos líneas centradas, compactas, sin alterar la vista móvil. */
@media screen and (min-width:1100px) {
  .lst-agenda-fixed-v3 .studio-admin-header {grid-template-columns:minmax(0,1fr) minmax(0,4fr) minmax(0,1fr)!important;grid-template-rows:auto auto;column-gap:6px!important;row-gap:2px!important;padding:0 0 3px!important;}
  .lst-agenda-fixed-v3 .${brandMarker} {grid-column:2;grid-row:1;justify-self:center;justify-content:center;flex-wrap:nowrap!important;gap:12px!important;min-width:0;}
  .lst-agenda-fixed-v3 .${brandMarker} .studio-admin-brand {width:clamp(170px,19vw,228px)!important;height:42px!important;max-width:65%;object-fit:contain;image-rendering:auto;flex-shrink:0;}
  .lst-agenda-fixed-v3 .${brandMarker} h2 {font-size:clamp(24px,2.1vw,30px)!important;color:#F1D8A3!important;line-height:1.05!important;letter-spacing:.035em!important;white-space:nowrap;margin:0!important;text-shadow:none!important;}
  .lst-agenda-fixed-v3 .lst-agenda-header-actions {grid-column:3;grid-row:1;justify-self:end;min-width:0;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center {grid-column:1/-1;grid-row:2;justify-self:center;width:100%;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center .studio-agenda-date-navigation {width:auto;max-width:100%;gap:10px!important;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center h3 {font-size:clamp(17px,1.55vw,22px)!important;line-height:1.2!important;white-space:normal;flex:0 1 auto;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center button {min-height:25px!important;min-width:27px!important;flex-basis:27px;}
}
`;
admin=one(admin,'          `}</style>\n          <OnlineBookingToast',brandCss+'          `}</style>\n          <OnlineBookingToast');
const next=[admin,app];
for(let i=0;i<files.length;i++){const source=ts.createSourceFile(files[i],next[i],ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);if(source.parseDiagnostics.length)throw Error('Sintaxis no válida. Sin cambios: '+files[i]+' '+source.parseDiagnostics.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' ')).join('; '));}
const backup='respaldo-agenda-marca-centro-'+Date.now();
for(let i=0;i<files.length;i++){const dest=path.join(backup,files[i]);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,originals[i],{flag:'wx'});}
try{for(let i=0;i<files.length;i++)fs.writeFileSync(files[i],next[i]);}catch(error){for(let i=0;i<files.length;i++)fs.writeFileSync(files[i],originals[i]);throw error;}
console.log('AGENDA FIJA CORREGIDA. Logo, 360studio y fecha centrados y ampliados. Copia de seguridad: '+backup);
console.log('Ejecuta npm run build y verifica Preview antes de publicar.');