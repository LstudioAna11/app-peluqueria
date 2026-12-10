ctx.fillStyle='#383029';ctx.fillRect(75,515,930,390);
      wrapped(appointmentServiceNames(appointment)||'Servicios reservados',565,32,cream,3);
      center(appointment.dateKey.split('-').reverse().join('/')+'  ·  '+appointment.time,715,48,cream,'Georgia','600');
      center('RESERVA ANTICIPADA POR BIZUM',790,26,muted);
      center(new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(Number(payment.amount)),855,76,gold,'Georgia','600');
      center('Bizum al '+bizConfig.bizumNumber,960,38,cream,'Arial','600');
      center('CONCEPTO',1020,23,muted);
      wrapped(advancePaymentConcept(appointment),1065,29,cream,3);
      rule(1190);center('PENDIENTE DE PAGO',1235,30,gold,'Arial','700');
      center('Confirmaremos tu reserva al comprobar el pago.',1290,27,cream);
      center('Gracias por confiar en nosotros.',1350,28,gold,'Georgia');
      const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('No se pudo crear la imagen.')),'image/png'));
      const image=new File([blob],'reserva-bizum-'+String(payment.reference||'cita').replace(/[^a-zA-Z0-9_-]/g,'')+'.png',{type:'image/png'});
      if(typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[image]})){
        try{await navigator.share({files:[image],title:'L’Studio Ana · Reserva anticipada'});return;}catch(e){if(e instanceof Error&&e.name==='AbortError')return;}
      }
      const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=image.name;document.body.appendChild(link);link.click();link.remove();window.setTimeout(()=>URL.revokeObjectURL(url),60000);
      window.alert('Tarjeta descargada. Abre el WhatsApp del cliente y adjunta la imagen.');
    }catch(error){window.alert(error instanceof Error?error.message:'No se pudo crear la tarjeta.');}
  };
`;
const button=String.raw`
                {staffCanManageAppointments && viewApptModal.advancePayment.status==='pending' &&
                  (!viewApptModal.saturdayApproval || ['accepted','not_required'].includes(String(viewApptModal.saturdayApproval.status))) &&
                  !!bizConfig.bizumNumber?.trim() &&
                  <button type="button" onClick={()=>void shareBizumCard(viewApptModal)}
                    style={{display:'block',margin:'8px 0',padding:'10px 12px',minHeight:44,background:'#245F40',color:'#FFF8EE',border:0,borderRadius:6,fontWeight:700,fontSize:13,cursor:'pointer'}}>
                    Compartir tarjeta Bizum
                  </button>}
                `;
const helperAnchor='  const advancePaymentConcept = ';
if(source.split(helperAnchor).length!==2)throw Error('No se encontró el concepto de pago.');
const next=source.replace(helperAnchor,helper+helperAnchor).replace(anchor,button+anchor);
try{const ts=require('typescript');const parsed=ts.createSourceFile(file,next,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);if(parsed.parseDiagnostics.length)throw Error(parsed.parseDiagnostics.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' ')).join('\n'));}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;console.log('TypeScript no disponible: npm run build verificará la sintaxis.');}
const backup=fs.mkdtempSync('respaldo-tarjeta-bizum-');fs.copyFileSync(file,path.join(backup,'App.tsx'));fs.writeFileSync(file,next);
console.log('Instalado. Copia de seguridad: '+backup);