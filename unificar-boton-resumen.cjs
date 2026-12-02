// LStudio Ana - un solo control del panel derecho.
var fs = require("fs");
var ts = require("typescript");
var file = "src/AdminPanelView.tsx";
var original = fs.readFileSync(file, "utf8");
if (original.indexOf("const rightPanelToggle=useRef<HTMLButtonElement|null>(null);") !== -1 && original.indexOf("<button ref={summaryToggle}") === -1) {
  console.log("El boton Resumen ya se ha unificado. No hay cambios.");
  process.exit(0);
}
if (original.indexOf("lst-agenda-independent-panels-v1") === -1) throw new Error("Instala primero paneles independientes V2. No se ha modificado nada.");
var source = original;
var rules = [
  [
    " const [agendaSummaryOpen,setAgendaSummaryOpen]=useState(()=>window.matchMedia('(min-width:1100px)').matches);\n",
    ""
  ],
  [
    "const summaryToggle=useRef<HTMLButtonElement|null>(null);",
    "const rightPanelToggle=useRef<HTMLButtonElement|null>(null);"
  ],
  [
    "const closeSummary=()=>{setAgendaSummaryOpen(false);summaryToggle.current?.focus();};",
    "const closeSummary=()=>{setAgendaExpanded(true);rightPanelToggle.current?.focus();};"
  ],
  [
    "setAgendaSummaryOpen(false);setAgendaExpanded(false);",
    "setAgendaExpanded(false);"
  ],
  [
    "agendaExpanded,agendaSummaryOpen,agendaMenuFolded",
    "agendaExpanded,agendaMenuFolded"
  ],
  [
    "className={`studio-agenda-layout ${agendaSummaryOpen?'has-summary':'summary-closed'}`}",
    "className=\"studio-agenda-layout has-summary\""
  ],
  [
    "                  <button ref={summaryToggle} className=\"studio-summary-toggle\" type=\"button\" aria-expanded={agendaSummaryOpen&&!agendaExpanded} aria-controls=\"studio-agenda-summary\" onClick={()=>{if(agendaExpanded){setAgendaExpanded(false);setAgendaSummaryOpen(true);}else setAgendaSummaryOpen(v=>!v);}} style={{padding:'9px 12px',border:'1px solid #806340',borderRadius:8,cursor:'pointer'}}>Resumen{approvalSummaryCount+paymentSummaryCount>0?' \u00b7 '+(approvalSummaryCount+paymentSummaryCount)+' pendientes':''}</button>\n",
    ""
  ],
  [
    "<button className=\"lst-agenda-right-toggle\"",
    "<button ref={rightPanelToggle} className=\"lst-agenda-right-toggle\""
  ],
  [
    "{agendaExpanded?'Mostrar derecha':'Plegar derecha'}</button>",
    "{agendaExpanded?'Mostrar derecha':'Plegar derecha'}{approvalSummaryCount+paymentSummaryCount>0?' \u00b7 '+(approvalSummaryCount+paymentSummaryCount)+' pendientes':''}</button>"
  ],
  [
    "<aside hidden={!agendaSummaryOpen} id=\"studio-agenda-summary\"",
    "<aside id=\"studio-agenda-summary\""
  ],
  [
    "aria-label=\"Cerrar resumen\" onClick={closeSummary}",
    "aria-label=\"Plegar panel derecho\" onClick={closeSummary}"
  ],
  [
    ".studio-mini-day:focus-visible, .studio-summary-toggle:focus-visible",
    ".studio-mini-day:focus-visible, .lst-agenda-right-toggle:focus-visible"
  ]
];
for (var i = 0; i < rules.length; i++) {
  var old = rules[i][0];
  if (source.split(old).length !== 2) throw new Error("No coincide el cambio " + (i + 1) + ". No se ha modificado nada.");
  source = source.replace(old, function () { return rules[i][1]; });
}
if (/\bagendaSummaryOpen\b|\bsetAgendaSummaryOpen\b|\bsummaryToggle\b/.test(source)) throw new Error("Quedan referencias antiguas. No se ha modificado nada.");
var parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
if (parsed.parseDiagnostics.length) throw new Error(ts.flattenDiagnosticMessageText(parsed.parseDiagnostics[0].messageText, " "));
var backup = "respaldo-unificar-resumen-" + Date.now();
fs.mkdirSync(backup);
fs.writeFileSync(backup + "/AdminPanelView.tsx", original, "utf8");
fs.writeFileSync(file, source, "utf8");
console.log("BOTON RESUMEN UNIFICADO. Copia de seguridad: " + backup);