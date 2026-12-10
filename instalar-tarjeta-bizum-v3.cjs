const fs=require('node:fs'),path=require('node:path');
const files=['src/App.tsx','App.tsx'].filter(p=>fs.existsSync(p));
if(files.length!==1)throw Error('Ejecuta desde la ra\xedz de L\u2019Studio Ana.');
const file=files[0],source=fs.readFileSync(file,'utf8');
if(source.includes('lst-bizum-card-v1')){console.log('La mejora ya est\xe1 instalada.');process.exit(0);}
const anchor="{viewApptModal.advancePayment.status === 'pending' && (";
if(source.split(anchor).length!==2||!source.includes('const appointmentServiceNames =')||!source.includes('const advancePaymentConcept =')||!source.includes('Confirmar Bizum recibido'))throw Error('Versi\xf3n no reconocida. No se ha modificado nada.');
const helper=Buffer.from([
  'CiAgLy8gbHN0LWJpenVtLWNhcmQtdjEKICBjb25zdCBzaGFyZUJpenVtQ2FyZCA9',
  'IChhcHBvaW50bWVudDogQXBwb2ludG1lbnQpID0+IHsKICAgIGNvbnN0IHBheW1l',
  'bnQ9YXBwb2ludG1lbnQuYWR2YW5jZVBheW1lbnQ7CiAgICBpZighc3RhZmZDYW5N',
  