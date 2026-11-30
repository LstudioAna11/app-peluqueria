// Ejecutar desde la raíz del proyecto, junto a package.json.
const fs = require('node:fs');
const ts = require('typescript');
const file = 'src/App.tsx';
const original = fs.readFileSync(file, 'utf8');
let s = original;
const marker = '// lst-arrastre-preciso-v1';
function replace(a,b) {
  if (s.split(a).length !== 2) throw new Error('No coincide una parte de App.tsx. No se ha escrito nada: '+a.slice(0,90));
  s=s.replace(a,()=>b);
}
if (s.includes(marker)) { console.log('Arrastre preciso ya instalado.'); process.exit(0); }
replace('const [draggedApptId, setDraggedApptId] = useState<string | null>(null);', `const [draggedApptId, setDraggedApptId] = useState<string | null>(null);
  ${marker}
  const agendaDragIdRef = useRef<string | null>(null);
  const [agendaDropPreview, setAgendaDropPreview] = useState<{dateKey:string;time:string;valid:boolean}|null>(null);
  const clearAgendaDrag = () => {
    agendaDragIdRef.current = null;
    setDraggedApptId(null);
    setAgendaDropPreview(null);
  };`);
replace("    e.stopPropagation();\n    setDraggedApptId(id);\n    e.dataTransfer.setData('text/plain', id);", `    e.stopPropagation();
    if (!staffCanManageAppointments || rescheduleSavingRef.current) { e.preventDefault(); return; }
    agendaDragIdRef.current = id;
    setDraggedApptId(id);
    setAgendaDropPreview(null);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);`);
replace("    const id = e.dataTransfer.getData('text/plain') || draggedApptId;\n    if (!id) return;", "    const id = e.dataTransfer.getData('text/plain');\n    if (!id || id !== agendaDragIdRef.current) return;");
replace('    if (!moving || !isActiveAppointment(moving)) return;\n    if (!enableOutOfHours', '    if (!moving || !isActiveAppointment(moving)) return;\n    if (moving.dateKey === targetDateKey && moving.time === time) return;\n    if (!enableOutOfHours');
replace('    rescheduleSavingRef.current=true;setRescheduleSaving(true);\n    try{', `    const exactDate = targetDate.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    if (!window.confirm('¿Confirmar cambio de cita de '+moving.clientName+'?\\n\\nDe: '+moving.dateKey+' a las '+moving.time+'\\nA: '+exactDate+' a las '+time+'\\n\\nAl confirmar se guardará el cambio y podrán enviarse los avisos correspondientes.')) return;
    rescheduleSavingRef.current=true;setRescheduleSaving(true);
    try{`);
replace('    return <><AgendaStateLegend/><div className="studio-agenda-grid" style={{', `    // La fila real bajo el puntero decide la hora, no la cita superpuesta.
    const resolveDropSlot = (event: React.DragEvent<HTMLDivElement>) => {
      let best: {row:number;column:number;distance:number}|null = null;
      for (const cell of Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[data-agenda-drop-slot]'))) {
        const rect = cell.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        const dx = Math.max(rect.left-event.clientX, event.clientX-rect.right, 0);
        const dy = Math.max(rect.top-event.clientY, event.clientY-rect.bottom, 0);
        // El grid tiene 2px de separación; tolerancia de 1px a cada lado.
        if (dx > 1.01 || dy > 1.01) continue;
        const distance = dx+dy;
        if (!best || distance < best.distance) best = {row:Number(cell.dataset.agendaDropRow),column:Number(cell.dataset.agendaDropColumn),distance};
      }
      if (!best || !days[best.column] || !hoursList[best.row]) return null;
      return {day:days[best.column],time:hoursList[best.row]};
    };
    return <><AgendaStateLegend/><div className="studio-agenda-grid"
      onDragOverCapture={event => {
        if (!agendaDragIdRef.current) return;
        event.preventDefault(); event.stopPropagation();
        const slot = resolveDropSlot(event);
        const moving = appointments.find(a=>a.id===agendaDragIdRef.current);
        if (!slot || !moving) { event.dataTransfer.dropEffect='none'; setAgendaDropPreview(null); return; }
        const dateKey = formatDateKey(slot.day.dateObj);
        const valid = !isDateBlockedByHoliday(dateKey) &&
          (enableOutOfHours || isAgendaTimeWorking(slot.day.dateObj,slot.time,moving.durationMinutes||45)) &&
          !timeBlockConflict(dateKey,slot.time,moving.durationMinutes||45) &&
          (enableDoubleBooking || !getRescheduleConflict(moving,dateKey,slot.time));
        event.dataTransfer.dropEffect = valid ? 'move' : 'none';
        setAgendaDropPreview(prev=>prev?.dateKey===dateKey && prev.time===slot.time && prev.valid===valid ? prev : {dateKey,time:slot.time,valid});
      }}
      onDropCapture={event => {
        if (!agendaDragIdRef.current) return;
        event.preventDefault(); event.stopPropagation();
        const slot=resolveDropSlot(event);
        if (slot) void handleDrop(event,slot.day.dateObj,slot.day.name,slot.time);
        clearAgendaDrag();
      }}
      onDragLeave={event=>{
        const rect=event.currentTarget.getBoundingClientRect();
        if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) setAgendaDropPreview(null);
      }}
      style={{`);
replace('return <button key={key} className={`studio-agenda-slot', 'return <button key={key} data-agenda-drop-slot="true" data-agenda-drop-row={row} data-agenda-drop-column={column} className={`studio-agenda-slot');
replace('key={item.id} draggable={agendaResizeDragRef.current?.id !== item.id}', 'key={item.id} draggable={staffCanManageAppointments && agendaResizeDragRef.current?.id !== item.id} onDragEnd={clearAgendaDrag}');
replace('    </div></>;\n  };\n', `      {draggedApptId && hoursList.length>0 && days.length>0 && <div aria-hidden="true" style={{gridRow:'2 / -1',gridColumn:'2 / -1',zIndex:10,position:'relative',background:'transparent'}} />}
      {draggedApptId && agendaDropPreview && days.some(day=>formatDateKey(day.dateObj)===agendaDropPreview.dateKey) && hoursList.includes(agendaDropPreview.time) &&
        <div aria-hidden="true" style={{gridRow:hoursList.indexOf(agendaDropPreview.time)+2,gridColumn:days.findIndex(day=>formatDateKey(day.dateObj)===agendaDropPreview.dateKey)+2,zIndex:11,pointerEvents:'none',boxSizing:'border-box',border:'2px solid '+(agendaDropPreview.valid?'#E4C687':'#F0A097'),borderRadius:4,background:agendaDropPreview.valid?'#F3DAA3':'#743F37',color:agendaDropPreview.valid?'#29231F':'#FFF8EE',fontSize:12,fontWeight:800,display:'flex',alignItems:'center',justifyContent:'center'}}>{agendaDropPreview.time}{!agendaDropPreview.valid?' · No disponible':''}</div>}
    </div></>;
  };
`);
const diagnostics = ts.createSourceFile(file,s,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX).parseDiagnostics;
if (diagnostics.length) throw new Error('Error de sintaxis. No se ha escrito nada.');
const backup='App-antes-arrastre-'+Date.now()+'.tsx.bak';
fs.writeFileSync(backup,original,{flag:'wx'});
fs.writeFileSync(file,s);
console.log('ARRASTRE PRECISO INSTALADO. Respaldo: '+backup);
console.log('Ejecuta npm run build y prueba en Preview antes de publicar.');