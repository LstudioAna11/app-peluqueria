// L'Studio Ana - instalador de distribución de agenda. Ejecutar junto a package.json.
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const files=['src/AdminPanelView.tsx','src/App.tsx'];
const marker='lst-agenda-pantalla-v1';
const originals=files.map(f=>fs.readFileSync(f,'utf8'));
if(originals.every(s=>s.includes(marker))){console.log('La nueva distribución ya está instalada.');process.exit(0);}
if(originals.some(s=>s.includes(marker)))throw Error('Instalación parcial detectada; no se ha modificado nada.');
let [admin,app]=originals;
function one(s,a,b){if(s.split(a).length!==2)throw Error('La versión no coincide. Sin cambios: '+a.slice(0,100));return s.replace(a,()=>b);}
admin=one(admin,'  agendaExpanded: boolean;',`  agendaExpanded: boolean;
  // ${marker}
  agendaDensity: 'compact' | 'normal' | 'large';
  setAgendaDensity: React.Dispatch<React.SetStateAction<'compact' | 'normal' | 'large'>>;`);
admin=one(admin,'const [agendaSummaryOpen,setAgendaSummaryOpen]=useState(false);',`const [agendaSummaryOpen,setAgendaSummaryOpen]=useState(()=>window.matchMedia('(min-width:1100px)').matches);
 const [agendaMenuFolded,setAgendaMenuFolded]=useState(false);
 const agendaScrollRef=useRef<HTMLDivElement|null>(null);
 const agendaControlsRef=useRef<HTMLDivElement|null>(null);`);
admin=one(admin,' const [promotionsOpen, setPromotionsOpen] = useState(false);',` const [promotionsOpen, setPromotionsOpen] = useState(false);
 useEffect(()=>{
   if(adminTab!=='agenda'||promotionsOpen)return;
   const scroll=agendaScrollRef.current, controls=agendaControlsRef.current;
   if(!scroll||!controls)return;
   const shell=scroll.closest('.studio-admin-shell');
   const header=shell?.querySelector('.studio-admin-header');
   const status=shell?.parentElement?.querySelector('.studio-live-status');
   const update=()=>{
     if(!window.matchMedia('(min-width:701px)').matches){scroll.style.removeProperty('--lst-agenda-height');return;}
     const top=scroll.getBoundingClientRect().top+window.scrollY;
     const value=Math.max(240,Math.floor(window.innerHeight-top-28))+'px';
     if(scroll.style.getPropertyValue('--lst-agenda-height')!==value)scroll.style.setProperty('--lst-agenda-height',value);
   };
   const observer=new ResizeObserver(update);
   observer.observe(controls); if(header)observer.observe(header); if(status)observer.observe(status);
   if(scroll.parentElement)observer.observe(scroll.parentElement);
   window.addEventListener('resize',update);update();
   return()=>{observer.disconnect();window.removeEventListener('resize',update);};
 },[adminTab,promotionsOpen,agendaExpanded,agendaSummaryOpen,agendaMenuFolded]);`);
admin=one(admin,"${!promotionsOpen && agendaExpanded && adminTab === 'agenda' ? 'studio-agenda-expanded' : ''}","${!promotionsOpen && agendaExpanded && adminTab === 'agenda' ? 'studio-agenda-expanded' : ''} ${!promotionsOpen && adminTab === 'agenda' ? 'lst-agenda-workspace' : ''} ${agendaMenuFolded&&!promotionsOpen&&adminTab==='agenda'?'lst-agenda-menu-folded':''}");
admin=one(admin,'          `}</style>\n          <div className="studio-admin-header"',`/* ${marker}: exclusivamente distribución de la agenda de ordenador. */
            .lst-agenda-menu-toggle { display:none; }
            .lst-agenda-controls,.lst-agenda-control-row { display:contents; }
            .lst-agenda-density { display:none; }
            @media (min-width:701px) {
              .lst-agenda-workspace { max-width:100% !important; padding:6px 8px !important; gap:7px !important; }
              .lst-agenda-workspace .studio-admin-header { min-height:36px; padding-bottom:4px !important; }
              .lst-agenda-workspace .studio-admin-content { padding:8px !important; }
              .lst-agenda-workspace .studio-calendar-main { gap:5px !important; overflow:visible !important; }
              .lst-agenda-workspace .studio-agenda-layout { gap:8px !important; }
              .lst-agenda-controls { display:flex; flex-direction:column; gap:5px; min-width:0; }
              .lst-agenda-control-row { display:flex; flex-wrap:wrap; align-items:center; gap:5px 8px; min-width:0; }
              .lst-agenda-control-row > .studio-agenda-toolbar { flex:1 1 540px; min-width:0; gap:5px; }
              .lst-agenda-controls .pk-inventory { gap:5px; }
              .lst-agenda-controls .pk-inventory > .pk-stock { min-height:34px; padding:5px 8px; }
              .lst-agenda-controls .studio-agenda-toolbar button { min-height:34px; padding:5px 9px !important; }
              .lst-agenda-controls .studio-agenda-toolbar input { padding:5px !important; min-width:128px !important; }
              .lst-agenda-control-row > .studio-agenda-search { flex:1 1 270px; min-width:0; }
              .lst-agenda-controls #agenda-search { padding:6px 8px !important; }
              .lst-agenda-control-row > .studio-agenda-datebar { flex:1 1 390px; gap:5px; }
              .lst-agenda-controls .studio-agenda-date-navigation { gap:5px; }
              .lst-agenda-controls .studio-agenda-date-navigation button { min-height:32px; min-width:32px; }
              .lst-agenda-controls .studio-agenda-help summary { padding:4px; }
              .lst-agenda-controls .slot-alert-agenda { margin:0 !important; }
              .lst-agenda-controls .slot-alert-agenda > summary { padding:6px 0 !important; }
              .lst-agenda-density { display:inline-flex; align-items:center; gap:5px; font-size:12px; color:#E4C687; }
              .lst-agenda-density select,.lst-agenda-menu-toggle { min-height:32px; border:1px solid #655039; border-radius:6px; background:#322A25; color:#E4C687; padding:4px 7px; cursor:pointer; }
              .lst-agenda-workspace .studio-agenda-scroll { max-height:var(--lst-agenda-height,65vh); overflow:auto !important; overscroll-behavior:contain; padding:5px !important; box-sizing:border-box; }
              .lst-agenda-workspace .studio-agenda-scroll .studio-agenda-day-heading,.lst-agenda-workspace .studio-agenda-scroll .studio-agenda-grid > div:first-child { position:sticky; top:0; z-index:9; }
              .lst-agenda-workspace .studio-agenda-scroll .studio-agenda-grid > div:first-child { background:#322A25; }
              .lst-agenda-workspace .studio-agenda-scroll .studio-agenda-day-heading { padding:5px !important; }
              .lst-agenda-workspace .studio-agenda-legend { gap:8px; }
              .lst-agenda-workspace .studio-calendar-tools { max-height:calc(100vh - 100px); overflow:auto; overscroll-behavior:contain; }
            }
            @media (min-width:1100px) {
              .lst-agenda-workspace { grid-template-columns:155px minmax(0,1fr); column-gap:8px !important; }
              .lst-agenda-workspace .studio-desktop-nav { top:8px; max-height:calc(100vh - 24px); overflow:auto; }
              .lst-agenda-workspace .studio-desktop-nav > button { min-height:36px !important; padding:7px 8px !important; }
              .lst-agenda-workspace .lst-agenda-menu-toggle { display:inline-flex; align-items:center; }
              .lst-agenda-workspace.lst-agenda-menu-folded { grid-template-columns:minmax(0,1fr) !important; }
              .lst-agenda-workspace.lst-agenda-menu-folded > .studio-desktop-nav { display:none !important; }
              .lst-agenda-workspace.studio-agenda-expanded { grid-template-columns:minmax(0,1fr) !important; }
              .lst-agenda-workspace .studio-calendar-tools { top:8px; gap:8px !important; }
            }
          \x60}</style>
          <div className="studio-admin-header"`);
// Keep original menu and all existing handlers; new button only folds the desktop menu.
admin=one(admin,"            <button type=\"button\" onClick={onLogout} style=",`            {!promotionsOpen && adminTab==='agenda' && !agendaExpanded && <button className="lst-agenda-menu-toggle" type="button" aria-expanded={!agendaMenuFolded} onClick={()=>setAgendaMenuFolded(v=>!v)}>{agendaMenuFolded?'Mostrar menú':'Plegar menú'}</button>}
            <button type="button" onClick={onLogout} style=`);
admin=one(admin,'                <ParkingPanel inventoryOnly/>',`                <div className="lst-agenda-controls" ref={agendaControlsRef}>
                <div className="lst-agenda-control-row">
                <ParkingPanel inventoryOnly/>`);
admin=one(admin,'                <section className="studio-agenda-search"',`                </div>
                <div className="lst-agenda-control-row">
                <section className="studio-agenda-search"`);
admin=one(admin,'                  <details className="studio-agenda-help">',`                  <label className="lst-agenda-density">Tamaño <select aria-label="Tamaño de agenda" value={props.agendaDensity} onChange={e=>props.setAgendaDensity(e.target.value as 'compact'|'normal'|'large')}><option value="compact">Compacta</option><option value="normal">Normal</option><option value="large">Ampliada</option></select></label>
                  <details className="studio-agenda-help">`);
admin=one(admin,'                <AgendaSlotAlerts key={selectedDayKey} day={selectedDayKey} />',`                </div>
                <AgendaSlotAlerts key={selectedDayKey} day={selectedDayKey} />
                </div>`);
admin=one(admin,'<div className="studio-agenda-scroll" style=', '<div ref={agendaScrollRef} className="studio-agenda-scroll" style=');
app=one(app,'  const agendaRowHeight = compactAgenda ? 44 : 30;',`  // ${marker} — una única altura para la rejilla, el arrastre y el ajuste de duración.
  const [agendaDensity,setAgendaDensity]=useState<'compact'|'normal'|'large'>(()=>{try{const v=localStorage.getItem('lst-agenda-density-v1');return v==='compact'||v==='large'||v==='normal'?v:'normal';}catch{return 'normal';}});
  useEffect(()=>{try{localStorage.setItem('lst-agenda-density-v1',agendaDensity);}catch{}},[agendaDensity]);
  const agendaRowHeight = compactAgenda ? 44 : agendaDensity==='compact' ? 23 : agendaDensity==='large' ? 40 : 30;`);
app=one(app,'agendaExpanded={agendaExpanded} agendaLayoutRef={agendaLayoutRef}', 'agendaExpanded={agendaExpanded} agendaDensity={agendaDensity} setAgendaDensity={setAgendaDensity} agendaLayoutRef={agendaLayoutRef}');
const next=[admin,app];
for(let i=0;i<files.length;i++){const source=ts.createSourceFile(files[i],next[i],ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);if(source.parseDiagnostics.length)throw Error('Sintaxis no válida. Sin cambios: '+files[i]+' '+source.parseDiagnostics.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' ')).join('; '));}
const backup='respaldo-agenda-pantalla-'+Date.now();
fs.mkdirSync(backup,{recursive:true});for(let i=0;i<files.length;i++){const dest=path.join(backup,files[i]);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,originals[i]);}
try{for(let i=0;i<files.length;i++)fs.writeFileSync(files[i],next[i]);}catch(error){for(let i=0;i<files.length;i++)fs.writeFileSync(files[i],originals[i]);throw error;}
console.log('AGENDA INSTALADA. Textos y componentes existentes conservados. Copia de seguridad: '+backup);console.log('Ejecuta npm run build y revisa Preview antes de publicar.');
