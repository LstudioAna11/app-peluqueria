// L'Studio Ana - agenda fija con herramientas a la derecha (v2).
// Ejecutar junto a package.json. Requiere los instaladores de agenda compacta y alertas online ya aplicados.
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const files=['src/AdminPanelView.tsx','src/App.tsx'];
const marker='lst-agenda-fija-lateral-v2';
const originals=files.map(f=>fs.readFileSync(f,'utf8'));
if(originals.every(s=>s.includes(marker))){console.log('La agenda fija ya está instalada.');process.exit(0);}
if(originals.some(s=>s.includes(marker))||originals.some(s=>!s.includes('lst-agenda-pantalla-v1')||!s.includes('lst-online-booking-alerts-v1')))throw Error('La versión no coincide con la agenda compacta y alertas online. No se ha modificado nada.');
let [admin,app]=originals;
function one(s,a,b){if(s.split(a).length!==2)throw Error('No coincide un bloque. Sin cambios: '+a.slice(0,100));return s.replace(a,()=>b);}
function part(s,a,b){const i=s.indexOf(a),j=s.indexOf(b,i+a.length);if(i<0||j<0||s.indexOf(a,i+a.length)>=0)throw Error('No se reconoce el bloque. Sin cambios: '+a.slice(0,100));return s.slice(i,j);}
// Mover los elementos JSX originales, no duplicarlos ni crear nuevos manejadores.
const controls=part(admin,'                <div className="lst-agenda-controls" ref={agendaControlsRef}>','                <section className="studio-mobile-daily-agenda"');
const parking='                <ParkingPanel inventoryOnly/>';
const online=part(controls,'                  <OnlineBookingPanel ','                  <button type="button" onClick={() => setFechaSeleccionada(new Date())}');
const toolbar=part(controls,'<div className="studio-agenda-toolbar" role="group" aria-label="Controles de agenda">','\n                </div>\n                <div className="lst-agenda-control-row">');
const nav=part(controls,'                  <nav aria-label="Navegar por fechas de agenda"','                  <label className="lst-agenda-density">');
const search=part(controls,'                <section className="studio-agenda-search"','                <div className="studio-agenda-datebar');
let density=part(controls,'                  <label className="lst-agenda-density">','                  <details className="studio-agenda-help">');
const originalDensity=density;
density=one(density,"'compact'|'normal'|'large'","'fit'|'compact'|'normal'|'large'");
density=one(density,'<option value="compact">','<option value="fit">Ajustar a pantalla</option><option value="compact">');
const help=part(controls,'                  <details className="studio-agenda-help">','\n                </div>');
const alerts='                <AgendaSlotAlerts key={selectedDayKey} day={selectedDayKey} />';
for(const piece of [parking,online,nav,search,help,alerts])if(!controls.includes(piece))throw Error('Control original no encontrado. Sin cambios.');
let residual=controls;
for(const piece of [parking,toolbar,nav,search,originalDensity,help,alerts])residual=one(residual,piece,'');
if(residual.replace(/\s/g,'')!=='<divclassName="lst-agenda-controls"ref={agendaControlsRef}><divclassName="lst-agenda-control-row"></div><divclassName="lst-agenda-control-row"><divclassName="studio-agenda-datebarstudio-desktop-agenda-heading"></div></div></div>')throw Error('Existen controles adicionales. No se ha modificado nada.');
let toolbarNew=one(toolbar,online,'');
// Mantener la navegación junto a la fecha, antes de Nueva cita.
toolbarNew=one(toolbarNew,'                  <button className="studio-new-appointment"',nav+'                  <button className="studio-new-appointment"');
admin=one(admin,controls,'                <div className="lst-agenda-controls lst-agenda-top" ref={agendaControlsRef}>\n'+toolbarNew+'\n                </div>\n');
// La columna de herramientas se conserva aunque se cierre el resumen o se amplíe la agenda.
admin=one(admin,'              <aside hidden={!agendaSummaryOpen} id="studio-agenda-summary"','              <div className="lst-agenda-right" ref={agendaRightRef}>\n              <aside hidden={!agendaSummaryOpen} id="studio-agenda-summary"');
const endAside='                </details>\n              </aside>\n\n\n            </div>\n          )}\n\n          {/* TAB 2: CONFIGURACIÓN */}';
admin=one(admin,endAside,`                </details>
              </aside>
              <section className="lst-agenda-quick" aria-label="Accesos rápidos de agenda">
                <h3>Accesos rápidos</h3>
${parking}
${online}
${alerts}
${search}
${density}
${help}
              </section>
              </div>
            </div>
          )}

          {/* TAB 2: CONFIGURACIÓN */}`);
// El botón original de plegado va al menú; cuando está plegado permanece en la cabecera.
const menuToggle=part(admin,'            {!promotionsOpen && adminTab===\'agenda\' && !agendaExpanded && <button className="lst-agenda-menu-toggle"','\n            <button type="button" onClick={onLogout}');
admin=one(admin,menuToggle,menuToggle.replace('&& !agendaExpanded &&','&& !agendaExpanded && agendaMenuFolded &&'));
admin=one(admin,'          <nav className="studio-desktop-nav" aria-label="Menú lateral de 360studio">','          <nav className="studio-desktop-nav" aria-label="Menú lateral de 360studio">\n'+menuToggle.replace('&& !agendaExpanded &&','&& !agendaExpanded && !agendaMenuFolded &&'));
admin=one(admin,"  agendaDensity: 'compact' | 'normal' | 'large';","  agendaDensity: 'fit' | 'compact' | 'normal' | 'large';\n  setAgendaFitRow: React.Dispatch<React.SetStateAction<number>>;");
admin=one(admin,"setAgendaDensity: React.Dispatch<React.SetStateAction<'compact' | 'normal' | 'large'>>;","setAgendaDensity: React.Dispatch<React.SetStateAction<'fit' | 'compact' | 'normal' | 'large'>>;");
admin=one(admin,' const agendaControlsRef=useRef<HTMLDivElement|null>(null);',' const agendaControlsRef=useRef<HTMLDivElement|null>(null);\n const agendaRightRef=useRef<HTMLDivElement|null>(null);');
const previousMeasure=part(admin," useEffect(()=>{\n   if(adminTab!=='agenda'||promotionsOpen)return;\n   const scroll=agendaScrollRef.current",' const holidayWriteRef');
admin=one(admin,previousMeasure,` // ${marker}: calcular la altura real de la rejilla, sin alterar los intervalos.
 useEffect(()=>{
   if(adminTab!=='agenda'||promotionsOpen)return;
   const scroll=agendaScrollRef.current, controls=agendaControlsRef.current, right=agendaRightRef.current;
   if(!scroll||!controls||!right)return;
   const shell=scroll.closest('.studio-admin-shell');
   const header=shell?.querySelector('.studio-admin-header');
   const status=shell?.parentElement?.querySelector('.studio-live-status');
   let frame=0;
   const update=()=>{
     if(!window.matchMedia('(min-width:701px)').matches){scroll.style.removeProperty('--lst-agenda-height');props.setAgendaFitRow(30);return;}
     const desktop=window.matchMedia('(min-width:1100px)').matches;
     const top=scroll.getBoundingClientRect().top+window.scrollY;
     const available=Math.max(150,Math.floor(window.innerHeight-top-40));
     scroll.style.setProperty('--lst-agenda-height',available+'px');
     const rightTop=right.getBoundingClientRect().top+window.scrollY;
     right.style.setProperty('--lst-side-height',Math.max(150,Math.floor(window.innerHeight-rightTop-40))+'px');
     if(!desktop||props.agendaDensity!=='fit'){props.setAgendaFitRow(30);return;}
     const grid=scroll.querySelector<HTMLElement>('.studio-agenda-grid');
     if(!grid||!grid.firstElementChild||!hoursList.length)return;
     const scrollRect=scroll.getBoundingClientRect(), gridRect=grid.getBoundingClientRect();
     const headerHeight=grid.firstElementChild.getBoundingClientRect().height;
     const gridStyle=getComputedStyle(grid), scrollStyle=getComputedStyle(scroll);
     const px=(v:string)=>parseFloat(v)||0;
     const overhead=gridRect.top-scrollRect.top+headerHeight+px(gridStyle.paddingTop)+px(gridStyle.paddingBottom)+px(scrollStyle.paddingBottom)+px(scrollStyle.borderBottomWidth)+3;
     const row=Math.max(7,Math.min(44,Math.floor((available-overhead)/hoursList.length)));
     props.setAgendaFitRow(old=>old===row?old:row);
   };
   const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);};
   const observer=new ResizeObserver(schedule);
   [controls,header,status,scroll.querySelector('.asl-legend'),scroll.querySelector('.studio-agenda-grid > div:first-child'),scroll.parentElement].forEach(el=>{if(el)observer.observe(el);});
   window.addEventListener('resize',schedule);schedule();
   if(props.agendaDensity==='fit')scroll.scrollTop=0;
   return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('resize',schedule);};
 },[adminTab,promotionsOpen,agendaExpanded,agendaSummaryOpen,agendaMenuFolded,props.agendaDensity,hoursList.length,agendaViewMode,props.clientForAppointment]);
`);
admin=one(admin,"'lst-agenda-workspace' : ''}","'lst-agenda-workspace lst-agenda-fija-lateral' : ''} ${!promotionsOpen&&adminTab==='agenda'&&props.agendaDensity==='fit'?'lst-agenda-fit-mode':''}");
// CSS scoped to the agenda: other administration tabs and client portal untouched.
const css=`
/* ${marker} */
.lst-agenda-right { display:contents; }
.lst-agenda-quick { display:flex; flex-direction:column; gap:7px; min-width:0; width:100%; box-sizing:border-box; }
.lst-agenda-quick h3 { font-size:12px; color:#E4C687; margin:0; font-weight:600; }
@media (max-width:1099px) {
  .lst-agenda-quick { order:-1; }

}
@media (max-width:700px) { .lst-agenda-quick .lst-agenda-density {display:none;} .lst-agenda-right > .studio-calendar-tools { display:none!important; } .lst-agenda-top .studio-agenda-date-navigation { display:none; } }
@media (min-width:1100px) {
  .lst-agenda-fija-lateral .studio-admin-header { min-height:32px!important; padding:0 0 3px!important; gap:6px; }
  .lst-agenda-fija-lateral .studio-admin-header button { min-height:28px; }
  .lst-agenda-fija-lateral .studio-admin-brand { height:30px!important; }
  .lst-agenda-fija-lateral .studio-desktop-nav { gap:3px!important; padding:7px!important; max-height:calc(100dvh - 78px); }
  .lst-agenda-fija-lateral .studio-desktop-nav > button { min-height:31px!important; padding:5px 7px!important; }
  .lst-agenda-fija-lateral .studio-admin-content { padding:5px!important; }
  .lst-agenda-fija-lateral .studio-agenda-layout { grid-template-columns:minmax(0,1fr) clamp(205px,19vw,252px)!important; gap:6px!important; align-items:start!important; }
  .lst-agenda-fija-lateral .studio-agenda-layout.summary-closed,.lst-agenda-fija-lateral.studio-agenda-expanded .studio-agenda-layout { grid-template-columns:minmax(0,1fr) clamp(205px,19vw,252px)!important; }
  .lst-agenda-fija-lateral .studio-calendar-main { gap:4px!important; }
  .lst-agenda-fija-lateral .lst-agenda-top .studio-agenda-toolbar { display:flex; flex-wrap:wrap; gap:4px!important; align-items:center; }
  .lst-agenda-fija-lateral .lst-agenda-top .studio-agenda-toolbar button { min-height:27px!important; padding:3px 6px!important; font-size:11px!important; }
  .lst-agenda-fija-lateral .lst-agenda-top .studio-agenda-toolbar input { padding:3px 4px!important; min-width:108px!important; max-width:135px; }
  .lst-agenda-fija-lateral .lst-agenda-top .studio-agenda-toolbar > label { gap:4px!important; }
  .lst-agenda-fija-lateral .studio-agenda-date-navigation { flex:1 1 152px; min-width:0; gap:3px!important; }
  .lst-agenda-fija-lateral .studio-agenda-date-navigation h3 { flex:1; font-size:12px!important; line-height:1.15; }
  .lst-agenda-fija-lateral .studio-agenda-date-navigation button { min-width:24px!important; font-size:17px!important; }
  .lst-agenda-fija-lateral .lst-agenda-right { display:flex; flex-direction:column; grid-column:2; grid-row:1; min-width:0; max-height:var(--lst-side-height,82vh); overflow:auto; overflow-x:hidden; scrollbar-width:thin; overscroll-behavior:contain; gap:5px; }
  .lst-agenda-fija-lateral .lst-agenda-right > .studio-calendar-tools { position:static!important; max-height:none!important; overflow:visible!important; flex:0 0 auto!important; padding:7px!important; gap:5px!important; }
  .lst-agenda-fija-lateral .studio-summary-header { margin:0 0 5px; }
  .lst-agenda-fija-lateral .studio-summary-header button { min-height:24px;min-width:24px; }
  .lst-agenda-fija-lateral .studio-day-summary { gap:3px;margin-bottom:4px; }
  .lst-agenda-fija-lateral .studio-day-summary button { min-height:27px;padding:4px 5px; }
  .lst-agenda-fija-lateral .studio-day-summary small { line-height:1.2; }
  .lst-agenda-fija-lateral .studio-summary-pending { gap:3px;margin-bottom:5px; }
  .lst-agenda-fija-lateral .studio-summary-pending button { padding:4px 5px; }
  .lst-agenda-fija-lateral .studio-calendar-tools .studio-mini-day { min-height:0!important; padding:2px 0!important; font-size:10px!important; line-height:1.1; }
  .lst-agenda-fija-lateral .studio-calendar-tools .studio-calendar-settings { margin-top:3px;padding:3px 0; }
  .lst-agenda-fija-lateral .lst-agenda-quick { background:#322A25; border:1px solid #655039; border-radius:9px; padding:7px; gap:4px; }
  .lst-agenda-fija-lateral .lst-agenda-quick .pk-inventory { display:grid; grid-template-columns:minmax(0,1fr); gap:3px; }
  .lst-agenda-fija-lateral .lst-agenda-quick .pk-stock { min-height:25px!important; padding:3px 5px!important; font-size:11px!important; justify-content:center; }
  .lst-agenda-fija-lateral .lst-agenda-quick .lst-online-controls { display:flex; flex-wrap:wrap; gap:3px; }
  .lst-agenda-fija-lateral .lst-agenda-quick .lst-online-button { min-height:25px!important; padding:3px 5px!important; font-size:11px!important; }
  .lst-agenda-fija-lateral .lst-agenda-quick .lst-online-panel { position:fixed; top:12px; right:12px; left:auto; width:min(380px,calc(100vw - 24px)); max-height:75vh; z-index:120; }
  .lst-agenda-fija-lateral .lst-agenda-quick .slot-alert-agenda { margin:0!important; padding:4px!important; }
  .lst-agenda-fija-lateral .lst-agenda-quick .slot-alert-agenda > summary { padding:3px!important; font-size:11px!important; }
  .lst-agenda-fija-lateral .lst-agenda-quick .studio-agenda-search > div:first-child { flex-wrap:wrap; gap:3px!important; }
  .lst-agenda-fija-lateral .lst-agenda-quick #agenda-search { flex-basis:100%!important; width:100%; padding:5px!important; font-size:11px!important; }
  .lst-agenda-fija-lateral .lst-agenda-quick .lst-agenda-density { display:flex; justify-content:space-between; gap:4px; }
  .lst-agenda-fija-lateral .lst-agenda-quick .lst-agenda-density select { min-width:0; min-height:25px; padding:2px 4px; font-size:11px; }
  .lst-agenda-fija-lateral .lst-agenda-quick .studio-agenda-help summary { padding:3px; }
  .lst-agenda-fija-lateral .lst-agenda-quick .studio-agenda-help p { position:static; width:auto; padding:6px; overflow-wrap:anywhere; }
  .lst-agenda-fija-lateral .studio-agenda-scroll { padding:3px!important; box-sizing:border-box; }
  .lst-agenda-fit-mode .studio-agenda-scroll .asl-legend { margin:0 0 3px!important; gap:6px!important; padding:0!important; }
  .lst-agenda-fit-mode .studio-agenda-scroll .studio-agenda-grid { min-width:0!important; row-gap:0!important; padding:2px!important; }
  .lst-agenda-fit-mode .studio-agenda-scroll .studio-agenda-day-heading,.lst-agenda-fit-mode .studio-agenda-scroll .studio-agenda-grid > div:first-child { padding:3px 2px!important; font-size:11px!important; line-height:1.15; min-width:0; overflow-wrap:anywhere; }
  .lst-agenda-fit-mode .studio-agenda-scroll .studio-agenda-slot { min-height:0!important; padding:0!important; font-size:9px;line-height:1;overflow:hidden; }
  .lst-agenda-fit-mode .studio-agenda-scroll .lst-fit-hour { min-height:0; font-size:9px!important; line-height:1; overflow:hidden; }
  .lst-agenda-fit-mode .studio-agenda-scroll .lst-fit-dense .lst-fit-hour-minor { color:transparent!important; }
  .lst-agenda-fit-mode .studio-agenda-scroll .studio-agenda-appointment { min-height:0!important; padding:2px 3px!important; gap:1px!important; }
  .lst-agenda-fit-mode .studio-agenda-scroll .studio-agenda-appointment > strong { font-size:11px!important; line-height:1.1!important; }
  .lst-agenda-fit-mode .studio-agenda-scroll .studio-agenda-appointment > span:not([data-agenda-resize]) { font-size:9px!important; line-height:1.1!important; }
  .lst-agenda-fit-mode .studio-agenda-scroll [data-agenda-resize],.lst-agenda-fit-mode .studio-agenda-scroll [data-block-resize] { height:6px!important; font-size:8px!important; }
}
@media print { .lst-agenda-fija-lateral .lst-agenda-right { max-height:none!important; overflow:visible!important; } .lst-agenda-fija-lateral .studio-agenda-scroll { max-height:none!important; overflow:visible!important; } }
`;
admin=one(admin,'          `}</style>\n          <OnlineBookingToast',css+'          `}</style>\n          <OnlineBookingToast');
// La misma escala se usa para la rejilla, el arrastre, la línea de hora y el cambio de duración.
const densityOld=part(app,"  const [agendaDensity,setAgendaDensity]=useState<",'\n\n  const [agendaNow');
app=one(app,densityOld,`  // ${marker}
  const [agendaDensity,setAgendaDensity]=useState<'fit'|'compact'|'normal'|'large'>(()=>{try{const v=localStorage.getItem('lst-agenda-density-v2');return v==='compact'||v==='large'||v==='normal'||v==='fit'?v:'fit';}catch{return 'fit';}});
  useEffect(()=>{try{localStorage.setItem('lst-agenda-density-v2',agendaDensity);}catch{}},[agendaDensity]);
  const [agendaFitRow,setAgendaFitRow]=useState(12);
  const agendaRowHeight = compactAgenda ? 44 : agendaDensity==='fit' ? agendaFitRow : agendaDensity==='compact' ? 23 : agendaDensity==='large' ? 40 : 30;`);
app=one(app,'agendaDensity={agendaDensity} setAgendaDensity={setAgendaDensity}','agendaDensity={agendaDensity} setAgendaDensity={setAgendaDensity} setAgendaFitRow={setAgendaFitRow}');
app=one(app,'<AgendaStateLegend/><div className="studio-agenda-grid"','<AgendaStateLegend/><div className={"studio-agenda-grid"+(!compactAgenda&&agendaDensity===\'fit\'&&agendaRowHeight<12?" lst-fit-dense":"")}');
app=one(app,"gridTemplateColumns: '52px repeat(' + days.length + ', minmax(105px, 1fr))',","gridTemplateColumns: !compactAgenda&&agendaDensity==='fit' ? '44px repeat(' + days.length + ', minmax(0, 1fr))' : '52px repeat(' + days.length + ', minmax(105px, 1fr))',");
app=one(app,'<div style={{ gridRow: row + 2, gridColumn: 1, color:', '<div className={"lst-fit-hour"+(time.endsWith(\':00\')||time.endsWith(\':30\')?"":" lst-fit-hour-minor")} title={time} style={{ gridRow: row + 2, gridColumn: 1, color:');
const next=[admin,app];
for(let i=0;i<files.length;i++){const source=ts.createSourceFile(files[i],next[i],ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);if(source.parseDiagnostics.length)throw Error('Sintaxis no válida. Sin cambios: '+files[i]+' '+source.parseDiagnostics.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' ')).join('; '));}
const backup='respaldo-agenda-fija-lateral-'+Date.now();
for(let i=0;i<files.length;i++){const dest=path.join(backup,files[i]);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,originals[i],{flag:'wx'});}
try{for(let i=0;i<files.length;i++)fs.writeFileSync(files[i],next[i]);}catch(error){for(let i=0;i<files.length;i++)fs.writeFileSync(files[i],originals[i]);throw error;}
console.log('AGENDA FIJA INSTALADA. Accesos rápidos a la derecha. Copia de seguridad: '+backup);
console.log('Ejecuta npm run build y verifica Preview antes de publicar.');