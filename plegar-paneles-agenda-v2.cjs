// LStudio Ana - paneles independientes - instalador v2.
var fs = require("fs");
var path = require("path");
var ts = require("typescript");
var file = "src/AdminPanelView.tsx";
var original = fs.readFileSync(file, "utf8");
var source = original;
if (source.indexOf("lst-agenda-independent-panels-v1") !== -1) {
  console.log("Los dos paneles ya son independientes. No se ha modificado nada.");
  process.exit(0);
}
if (source.indexOf("lst-agenda-normal-15-v1") === -1 || source.indexOf("lst-agenda-fija-lateral") === -1) {
  throw new Error("Version de agenda no reconocida. No se ha modificado nada.");
}
var rules = [
  ["!promotionsOpen && agendaExpanded && adminTab === 'agenda' ? 'studio-agenda-expanded' : ''",
   "!promotionsOpen && agendaExpanded && adminTab === 'agenda' ? 'lst-agenda-right-folded' : ''"],
  ["            .studio-agenda-expanded .studio-desktop-nav,\n            .studio-agenda-expanded .studio-mobile-nav,\n            .studio-agenda-expanded .studio-calendar-tools { display: none !important; }\n            .studio-agenda-expanded { grid-template-columns: minmax(0, 1fr) !important; max-width: 100% !important; }\n            .studio-agenda-expanded .studio-agenda-layout { grid-template-columns: minmax(0, 1fr) !important; }",
   ""],
  ["              .lst-agenda-workspace.studio-agenda-expanded { grid-template-columns:minmax(0,1fr) !important; }",
   ""],
  [".lst-agenda-fija-lateral .studio-agenda-layout.summary-closed,.lst-agenda-fija-lateral.studio-agenda-expanded .studio-agenda-layout {",
   ".lst-agenda-fija-lateral .studio-agenda-layout.summary-closed {"],
  ["            {!promotionsOpen && adminTab==='agenda' && !agendaExpanded && agendaMenuFolded && <button className=\"lst-agenda-menu-toggle\" type=\"button\" aria-expanded={!agendaMenuFolded} onClick={()=>setAgendaMenuFolded(v=>!v)}>{agendaMenuFolded?'Mostrar men\u00fa':'Plegar men\u00fa'}</button>}",
   ""],
  ["{!promotionsOpen && adminTab==='agenda' && !agendaExpanded && !agendaMenuFolded && <button className=\"lst-agenda-menu-toggle\" type=\"button\" aria-expanded={!agendaMenuFolded} onClick={()=>setAgendaMenuFolded(v=>!v)}>{agendaMenuFolded?'Mostrar men\u00fa':'Plegar men\u00fa'}</button>}",
   "{!promotionsOpen && adminTab==='agenda' && !agendaMenuFolded && <button className=\"lst-agenda-menu-toggle\" type=\"button\" aria-controls=\"lst-studio-management-nav\" aria-expanded={true} onClick={()=>setAgendaMenuFolded(true)}>Plegar men\u00fa</button>}"],
  ["<nav className=\"studio-desktop-nav\" aria-label=\"Men\u00fa lateral de 360studio\">",
   "<nav id=\"lst-studio-management-nav\" className=\"studio-desktop-nav\" aria-label=\"Men\u00fa lateral de 360studio\">"],
  ["<div className=\"studio-agenda-toolbar\" role=\"group\" aria-label=\"Controles de agenda\">",
   "<div className=\"studio-agenda-toolbar\" role=\"group\" aria-label=\"Controles de agenda\">\n                  {agendaMenuFolded && <button className=\"lst-agenda-menu-toggle\" type=\"button\" aria-controls=\"lst-studio-management-nav\" aria-expanded={false} onClick={()=>setAgendaMenuFolded(false)}>Mostrar men\u00fa</button>}"],
  ["<div className=\"lst-agenda-right\" ref={agendaRightRef}>",
   "<div id=\"lst-studio-agenda-right\" className=\"lst-agenda-right\" ref={agendaRightRef}>"],
  ["<button type=\"button\" aria-pressed={agendaExpanded} aria-label={agendaExpanded ? 'Volver a vista normal' : 'Ampliar agenda'} title={agendaExpanded ? 'Volver a vista normal' : 'Ampliar agenda'} onClick={() => setAgendaExpanded(previous => !previous)} style={{ display: 'grid', placeItems: 'center', marginInlineStart: 'auto', padding: 9, minWidth: 40, border: '1px solid rgba(196,154,88,.3)', borderRadius: 8, cursor: 'pointer' }}>{agendaExpanded ? <Minimize2 size={18} aria-hidden=\"true\" /> : <Maximize2 size={18} aria-hidden=\"true\" />}</button>",
   "<button className=\"lst-agenda-right-toggle\" type=\"button\" aria-expanded={!agendaExpanded} aria-controls=\"lst-studio-agenda-right\" title={agendaExpanded?'Mostrar panel derecho':'Plegar panel derecho y ampliar agenda'} onClick={()=>setAgendaExpanded(previous=>!previous)} style={{display:'inline-flex',alignItems:'center',gap:5,marginInlineStart:'auto',padding:9,minWidth:40,border:'1px solid rgba(196,154,88,.3)',borderRadius:8,cursor:'pointer',whiteSpace:'nowrap'}}>{agendaExpanded?<Minimize2 size={16} aria-hidden=\"true\"/>:<Maximize2 size={16} aria-hidden=\"true\"/>}{agendaExpanded?'Mostrar derecha':'Plegar derecha'}</button>"],
  ["\n          \u0060}</style>\n          <OnlineBookingToast",
   "\n/* lst-agenda-independent-panels-v1: izquierda y derecha se pliegan por separado. */\n@media (min-width:701px) {\n  .lst-agenda-workspace.lst-agenda-right-folded .lst-agenda-right {display:none!important;}\n}\n@media (min-width:1100px) {\n  .lst-agenda-fija-lateral.lst-agenda-right-folded .studio-agenda-layout {grid-template-columns:minmax(0,1fr)!important;}\n  .lst-agenda-workspace .studio-agenda-toolbar .lst-agenda-menu-toggle {display:inline-flex!important;white-space:nowrap;}\n}\n@media (max-width:700px) { .lst-agenda-right-toggle {display:none!important;} }\n\n          \u0060}</style>\n          <OnlineBookingToast"]
];
for (var i = 0; i < rules.length; i++) {
  var oldText = rules[i][0];
  var newText = rules[i][1];
  var pos = source.indexOf(oldText);
  if (pos === -1 || source.indexOf(oldText, pos + oldText.length) !== -1) {
    throw new Error("Bloque " + (i + 1) + " no reconocido. No se ha modificado nada.");
  }
  source = source.slice(0, pos) + newText + source.slice(pos + oldText.length);
}
var parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
if (parsed.parseDiagnostics.length) {
  throw new Error("Sintaxis TSX no valida. No se ha modificado nada.");
}
var backup = path.join("respaldo-paneles-v2-" + Date.now(), file);
fs.mkdirSync(path.dirname(backup), {recursive: true});
fs.writeFileSync(backup, original);
try { fs.writeFileSync(file, source); }
catch (err) { fs.writeFileSync(file, original); throw err; }
console.log("PANELES INDEPENDIENTES INSTALADOS. Copia de seguridad: " + backup);