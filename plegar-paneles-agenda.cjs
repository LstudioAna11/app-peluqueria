// L'Studio Ana - plegado independiente de los dos laterales de la agenda.
const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const file='src/AdminPanelView.tsx';
const original=fs.readFileSync(file,'utf8');let s=original;
const marker='lst-agenda-independent-panels-v1';
if(s.includes(marker)){console.log('Los laterales independientes ya están instalados.');process.exit(0);}
if(!s.includes('lst-agenda-fija-lateral')||!s.includes('lst-agenda-normal-15-v1'))throw Error('Versión no reconocida. Se necesita la agenda lateral con franjas de 15 minutos. No se ha modificado nada.');
function one(a,b){if(s.split(a).length!==2)throw Error('Bloque no reconocido. No se ha modificado nada: '+a.slice(0,100));s=s.replace(a,()=>b);}
// La ampliación existente pasa a controlar únicamente el panel derecho.
one("!promotionsOpen && agendaExpanded && adminTab === 'agenda' ? 'studio-agenda-expanded' : ''","!promotionsOpen && agendaExpanded && adminTab === 'agenda' ? 'lst-agenda-right-folded' : ''");
one(`            .studio-agenda-expanded .studio-desktop-nav,
            .studio-agenda-expanded .studio-mobile-nav,
            .studio-agenda-expanded .studio-calendar-tools { display: none !important; }
            .studio-agenda-expanded { grid-template-columns: minmax(0, 1fr) !important; max-width: 100% !important; }
            .studio-agenda-expanded .studio-agenda-layout { grid-template-columns: minmax(0, 1fr) !important; }`,``);
one('              .lst-agenda-workspace.studio-agenda-expanded { grid-template-columns:minmax(0,1fr) !important; }','');
one('.lst-agenda-fija-lateral .studio-agenda-layout.summary-closed,.lst-agenda-fija-lateral.studio-agenda-expanded .studio-agenda-layout {','.lst-agenda-fija-lateral .studio-agenda-layout.summary-closed {');
// Conservar el botón izquierdo en el menú, y mostrar su acceso de recuperación
// en la barra de agenda cuando esté plegado, también con el lateral derecho cerrado.
const oldOpen=`            {!promotionsOpen && adminTab==='agenda' && !agendaExpanded && agendaMenuFolded && <button className="lst-agenda-menu-toggle" type="button" aria-expanded={!agendaMenuFolded} onClick={()=>setAgendaMenuFolded(v=>!v)}>{agendaMenuFolded?'Mostrar menú':'Plegar menú'}</button>}`;
one(oldOpen,'');
one(`{!promotionsOpen && adminTab==='agenda' && !agendaExpanded && !agendaMenuFolded && <button className="lst-agenda-menu-toggle" type="button" aria-expanded={!agendaMenuFolded} onClick={()=>setAgendaMenuFolded(v=>!v)}>{agendaMenuFolded?'Mostrar menú':'Plegar menú'}</button>}`,`{!promotionsOpen && adminTab==='agenda' && !agendaMenuFolded && <button className="lst-agenda-menu-toggle" type="button" aria-controls="lst-studio-management-nav" aria-expanded={true} onClick={()=>setAgendaMenuFolded(true)}>Plegar menú</button>}`);
one('<nav className="studio-desktop-nav" aria-label="Menú lateral de 360studio">','<nav id="lst-studio-management-nav" className="studio-desktop-nav" aria-label="Menú lateral de 360studio">');
one('<div className="studio-agenda-toolbar" role="group" aria-label="Controles de agenda">',`<div className="studio-agenda-toolbar" role="group" aria-label="Controles de agenda">
                  {agendaMenuFolded && <button className="lst-agenda-menu-toggle" type="button" aria-controls="lst-studio-management-nav" aria-expanded={false} onClick={()=>setAgendaMenuFolded(false)}>Mostrar menú</button>}`);
one('<div className="lst-agenda-right" ref={agendaRightRef}>','<div id="lst-studio-agenda-right" className="lst-agenda-right" ref={agendaRightRef}>');
one(`<button type="button" aria-pressed={agendaExpanded} aria-label={agendaExpanded ? 'Volver a vista normal' : 'Ampliar agenda'} title={agendaExpanded ? 'Volver a vista normal' : 'Ampliar agenda'} onClick={() => setAgendaExpanded(previous => !previous)} style={{ display: 'grid', placeItems: 'center', marginInlineStart: 'auto', padding: 9, minWidth: 40, border: '1px solid rgba(196,154,88,.3)', borderRadius: 8, cursor: 'pointer' }}>{agendaExpanded ? <Minimize2 size={18} aria-hidden="true" /> : <Maximize2 size={18} aria-hidden="true" />}</button>`,`<button className="lst-agenda-right-toggle" type="button" aria-expanded={!agendaExpanded} aria-controls="lst-studio-agenda-right" title={agendaExpanded?'Mostrar panel derecho':'Plegar panel derecho y ampliar agenda'} onClick={()=>setAgendaExpanded(previous=>!previous)} style={{display:'inline-flex',alignItems:'center',gap:5,marginInlineStart:'auto',padding:9,minWidth:40,border:'1px solid rgba(196,154,88,.3)',borderRadius:8,cursor:'pointer',whiteSpace:'nowrap'}}>{agendaExpanded?<Minimize2 size={16} aria-hidden="true"/>:<Maximize2 size={16} aria-hidden="true"/>}{agendaExpanded?'Mostrar derecha':'Plegar derecha'}</button>`);
const css=`
/* ${marker}: izquierda y derecha se pliegan por separado. */
@media (min-width:701px) {
  .lst-agenda-workspace.lst-agenda-right-folded .lst-agenda-right {display:none!important;}
}
@media (min-width:1100px) {
  .lst-agenda-fija-lateral.lst-agenda-right-folded .studio-agenda-layout {grid-template-columns:minmax(0,1fr)!important;}
  .lst-agenda-workspace .studio-agenda-toolbar .lst-agenda-menu-toggle {display:inline-flex!important;white-space:nowrap;}
}
@media (max-width:700px) { .lst-agenda-right-toggle {display:none!important;} }
`;
const endStyle='\n          `}</style>\n          <OnlineBookingToast';
one(endStyle,css+endStyle);
const result=ts.createSourceFile(file,s,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
if(result.parseDiagnostics.length)throw Error('Validación de sintaxis fallida. No se ha modificado nada: '+result.parseDiagnostics.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' ')).join('; '));
const backup=path.join('respaldo-paneles-agenda-'+Date.now(),file);fs.mkdirSync(path.dirname(backup),{recursive:true});fs.writeFileSync(backup,original);
try{fs.writeFileSync(file,s);}catch(e){fs.writeFileSync(file,original);throw e;}
console.log('PANELES INDEPENDIENTES INSTALADOS. Agenda de 15 minutos y cabecera intactas. Copia de seguridad: '+ba