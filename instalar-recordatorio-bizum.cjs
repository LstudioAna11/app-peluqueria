const fs = require('node:fs');
const path = require('node:path');
const files = ['src/App.tsx','App.tsx'].filter(p=>fs.existsSync(p));
if(files.length!==1) throw Error('Ejecuta desde la raíz de L’Studio Ana. No se encontró un único App.tsx.');
const file=files[0],source=fs.readFileSync(file,'utf8');
if(source.includes('lst-bizum-reminder-v1')){console.log('La mejora ya está instalada.');process.exit(0);}
const anchor='{viewApptModal.advancePayment.status === \'pending\' && (';
if(source.split(anchor).length!==2 || !source.includes('Confirmar Bizum recibido') || !source.includes('const advancePaymentConcept') || !source.includes('phoneDigits(viewApptModal.phone)')) throw Error('La versión no coincide. No se ha modificado nada.');
const addition = `{/* lst-bizum-reminder-v1 */}
                {staffCanManageAppointments && viewApptModal.advancePayment.status === 'pending' &&
                  (!viewApptModal.saturdayApproval || ['accepted','not_required'].includes(String(viewApptModal.saturdayApproval.status))) &&
                  (phoneDigits(viewApptModal.phone) && bizConfig.bizumNumber?.trim() ? (
                    <a target="_blank" rel="noopener noreferrer"
                      href={\`https://wa.me/\${phoneDigits(viewApptModal.phone)}?text=\${encodeURIComponent(\`Hola \${viewApptModal.clientName}. Te recordamos que tu cita en L’Studio Ana del \${viewApptModal.dateKey.split('-').reverse().join('/')} a las \${viewApptModal.time} está aceptada, pero aún está pendiente la reserva anticipada de \${viewApptModal.advancePayment.amount} €. Para confirmarla, realiza un Bizum al \${bizConfig.bizumNumber}. Concepto: \${advancePaymentConcept(viewApptModal)}. Si ya lo has realizado, muchas gracias; te confirmaremos la reserva cuando comprobemos el pago. ¡Gracias!\`)}\`}
                      style={{display:'block',boxSizing:'border-box',width:'fit-content',maxWidth:'100%',margin:'8px 0',padding:'10px 12px',minHeight:40,background:'#245F40',color:'#FFF8EE',borderRadius:6,fontWeight:700,fontSize:13,textDecoration:'none',lineHeight:1.5}}>
                      Recordar Bizum pendiente · WhatsApp
                    </a>
                  ) : <p style={{fontSize:12,color:'#E4C687'}}>Para recordar el Bizum, revisa el teléfono del cliente y el número de Bizum del Studio.</p>)}
                ${anchor}`;
const next=source.replace(anchor,()=>addition);
try {
  const ts=require('typescript');
  const parsed=ts.createSourceFile(file,next,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  if(parsed.parseDiagnostics.length)throw Error(parsed.parseDiagnostics.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' ')).join('\n'));
} catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;console.log('TypeScript no disponible; la compilación verificará la sintaxis.');}
const backup=fs.mkdtempSync('respaldo-recordatorio-bizum-');
fs.copyFileSync(file,path.join(backup,'App.tsx'));
fs.writeFileSync(file,next);
console.log('Instalado. Copia de seguridad: '+backup+'. Ejecuta npm run build.');