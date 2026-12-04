const fs = require('fs');
const path = require('path');
const file = 'src/App.tsx';
const original = fs.readFileSync(file, 'utf8');
if (original.includes('// lst-agenda-render-index-v1')) { console.log('La optimización ya está instalada.'); process.exit(0); }
let code = original;
function replaceOnce(before, after) {
  if (code.split(before).length !== 2) throw new Error('No se encontró un punto de instalación único. No se ha modificado ningún archivo.');
  code = code.replace(before, () => after);
}
replaceOnce(
`    const clockParts=new Intl.DateTimeFormat('en',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(agendaNow);`,
`    // lst-agenda-render-index-v1
    // Índice local a este render: nunca sustituye las validaciones del guardado.
    const visibleDays = new Map(days.map(day => [formatDateKey(day.dateObj), { holiday: isDateBlockedByHoliday(formatDateKey(day.dateObj)), appointments: [] as Appointment[], intervals: [] as {start:number;end:number}[], blocks: [] as typeof timeBlocks }]));
    for (const item of appointments) {
      const day = visibleDays.get(item.dateKey);
      if (!day || !isActiveAppointment(item) || item.saturdayApproval?.status === 'rejected') continue;
      const start = minutes(item.time);
      day.appointments.push(item);
      day.intervals.push({start,end:start+(item.durationMinutes||45)});
    }
    for (const block of timeBlocks) visibleDays.get(block.dateKey)?.blocks.push(block);
    const slotMinutes = new Map(hoursList.map(time => [time, minutes(time)]));
    const clockParts=new Intl.DateTimeFormat('en',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(agendaNow);`
);
replaceOnce(
`          const holiday = isDateBlockedByHoliday(key);
          const regularWorking = !holiday && isAgendaTimeWorking(day.dateObj, time);
          const working = !holiday && (enableOutOfHours || regularWorking);
          const blocked = timeBlockConflict(key,time);
          const occupied = appointments.some(item => isActiveAppointment(item) && item.dateKey === key && item.saturdayApproval?.status !== 'rejected' &&
            minutes(time) >= minutes(item.time) && minutes(time) < minutes(item.time) + (item.durationMinutes || 45));`,
`          const indexedDay = visibleDays.get(key)!;
          const holiday = indexedDay.holiday;
          const regularWorking = !holiday && isAgendaTimeWorking(day.dateObj, time);
          const working = !holiday && (enableOutOfHours || regularWorking);
          const slotMinute = slotMinutes.get(time)!;
          const blocked = indexedDay.blocks.some(block => block.id !== undefined && slotMinute < minutes(block.time) + block.durationMinutes && slotMinute + 1 > minutes(block.time));
          const occupied = indexedDay.intervals.some(interval => slotMinute >= interval.start && slotMinute < interval.end);`
);
replaceOnce(`data-studio-state={holiday?'closed':timeBlockConflict(key,time)?'blocked':isAgendaTimeWorking(day.dateObj,time)?'available':'off-hours'}`,`data-studio-state={holiday?'closed':blocked?'blocked':regularWorking?'available':'off-hours'}`);
replaceOnce(`{days.flatMap((day, column) => timeBlocks.filter(block => block.dateKey === formatDateKey(day.dateObj)).map(block => {`,`{days.flatMap((day, column) => (visibleDays.get(formatDateKey(day.dateObj))?.blocks ?? []).map(block => {`);
replaceOnce(`        const daily = appointments.filter(item => isActiveAppointment(item) && item.dateKey === formatDateKey(day.dateObj) && item.saturdayApproval?.status !== 'rejected')
          .sort((left, right) => left.time.localeCompare(right.time));`,`        const daily = [...(visibleDays.get(formatDateKey(day.dateObj))?.appointments ?? [])]
          .sort((left, right) => left.time.localeCompare(right.time));`);
const backup = path.join('respaldo-rendimiento-agenda-'+Date.now(),'src');
fs.mkdirSync(backup,{recursive:true});
fs.writeFileSync(path.join(backup,'App.tsx'),original);
fs.writeFileSync(file,code);
console.log('Agenda optimizada. Copia de seguridad: '+backup);