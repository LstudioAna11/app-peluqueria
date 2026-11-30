// Instalar desde Terminal en la carpeta principal del proyecto.
const fs = require('node:fs');
const ts = require('typescript');
const patches = {
  "App.tsx": [
    [
      "<input type=\"tel\" autoComplete=\"tel\" placeholder=\"600111222\" value={regTelefono} onChange={(e) => setRegTelefono(e.target.value)} onFocus={(e) => e.target.select()} style={{ padding: '10px', backgroundColor: '#3E342C', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '12px' }} />",
      "<PhoneField value={regTelefono} onChange={setRegTelefono} />"
    ],
    [
      "<input type=\"text\" placeholder=\"Teléfono móvil\" value={modalPhone} onChange={(e) => setModalPhone(e.target.value)} style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} />",
      "<PhoneField value={modalPhone} onChange={setModalPhone} />"
    ],
    [
      "<input value={clientDetailsDraft[field]} type={field === 'email' ? 'email' : field === 'pinAcceso' ? 'password' : field === 'telefono' ? 'tel' : 'text'}\n              required={field === 'nombre' || field === 'email' || field === 'pinAcceso'}\n              maxLength={field === 'pinAcceso' ? 4 : undefined} inputMode={field === 'pinAcceso' ? 'numeric' : undefined}\n              onChange={event => setClientDetailsDraft({ ...clientDetailsDraft, [field]: field === 'pinAcceso' ? event.target.value.replace(/[^0-9]/g, '').slice(0, 4) : event.target.value })}\n              style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: '11px', marginTop: '6px', background: '#322A25', color: '#FFF8EE', border: '1px solid #3A312A', borderRadius: '6px', fontSize: '15px' }} />",
      "{field === 'telefono' ? <PhoneField value={clientDetailsDraft.telefono} onChange={telefono => setClientDetailsDraft({ ...clientDetailsDraft, telefono })} /> : <input value={clientDetailsDraft[field]} type={field === 'email' ? 'email' : field === 'pinAcceso' ? 'password' : 'text'}\n              required={field === 'nombre' || field === 'email' || field === 'pinAcceso'}\n              maxLength={field === 'pinAcceso' ? 4 : undefined} inputMode={field === 'pinAcceso' ? 'numeric' : undefined}\n              onChange={event => setClientDetailsDraft({ ...clientDetailsDraft, [field]: field === 'pinAcceso' ? event.target.value.replace(/[^0-9]/g, '').slice(0, 4) : event.target.value })}\n              style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: '11px', marginTop: '6px', background: '#322A25', color: '#FFF8EE', border: '1px solid #3A312A', borderRadius: '6px', fontSize: '15px' }} />}"
    ],
    [
      "telefono: clientDetailsDraft.telefono.trim()",
      "telefono: internationalPhone(clientDetailsDraft.telefono)"
    ],
    [
      "telefono: novoTelefono.trim() || 'No facilitado'",
      "telefono: internationalPhone(novoTelefono) || 'No facilitado'"
    ],
    [
      "telefono:regTelefono.trim()",
      "telefono:internationalPhone(regTelefono)"
    ],
    [
      "telefono: modalPhone.trim()",
      "telefono: internationalPhone(modalPhone)"
    ],
    [
      "phone: modalPhone.trim()",
      "phone: internationalPhone(modalPhone)"
    ],
    [
      "phone: modalPhone, email: modalEmail",
      "phone: internationalPhone(modalPhone), email: modalEmail"
    ],
    [
      "let number = String(phone || '').replace(/\\D/g, '');\n  if (number.startsWith('00')) number = number.slice(2);\n  if (number.length === 9) number = '34' + number;",
      "const number = phoneDigits(phone);",
      2
    ],
    [
      "const digits = String(value || '').replace(/\\D/g, '');\n    return digits.length >= 9 && digits.length <= 15;",
      "return !!phoneDigits(value);"
    ],
    [
      "let phone = rawPhone.replace(/[^0-9]/g, '');\n              if (phone.startsWith('00')) phone = phone.slice(2);\n              if (phone.length === 9) phone = '34' + phone;\n              if (phone.length < 10 || phone.length > 15)",
      "const phone = phoneDigits(rawPhone);\n              if (!phone)"
    ],
    [
      "'https://wa.me/' + (viewApptModal.phone.replace(/[^0-9]/g, '').length === 9 ? '34' : '') + viewApptModal.phone.replace(/[^0-9]/g, '')",
      "'https://wa.me/' + phoneDigits(viewApptModal.phone)"
    ],
    [
      "https://wa.me/34${viewApptModal.phone.replace(/\\s+/g, '')}",
      "https://wa.me/${phoneDigits(viewApptModal.phone)}"
    ],
    [
      "https://wa.me/34${viewApptModal.phone.replace(/\\s+/g, \"\")}",
      "https://wa.me/${phoneDigits(viewApptModal.phone)}"
    ],
    [
      "href={`tel:${viewApptModal.phone}`}",
      "href={`tel:${internationalPhone(viewApptModal.phone)}`}"
    ],
    [
      ">{viewApptModal.phone}</a>",
      ">{internationalPhone(viewApptModal.phone)}</a>"
    ],
    [
      "{client.telefono} · {client.email}",
      "{internationalPhone(client.telefono)} · {client.email}"
    ],
    [
      "https://wa.me/34${(bizConfig.studioWhatsapp || bizConfig.phone).replace(/\\s+/g, '')}",
      "https://wa.me/${phoneDigits(bizConfig.studioWhatsapp || bizConfig.phone)}"
    ],
    [
      "    if (!clientDetailsDraft.nombre.trim())",
      "    if (clientDetailsDraft.telefono !== original.telefono && !optionalPhoneValid(clientDetailsDraft.telefono)) { alert('Revisa el teléfono y su prefijo internacional.'); return; }\n    if (!clientDetailsDraft.nombre.trim())"
    ],
    [
      "    if (!novoNombre.trim()) return;",
      "    if (!novoNombre.trim()) return;\n    if (!optionalPhoneValid(novoTelefono)) { alert('Revisa el teléfono y su prefijo internacional.'); return; }"
    ],
    [
      "    if(registrationBusyRef.current)return;\n    const details=",
      "    if(registrationBusyRef.current)return;\n    if (!optionalPhoneValid(regTelefono)) { setRegistrationError('Revisa el teléfono y su prefijo internacional.'); return; }\n    const details="
    ],
    [
      "  const saveQuickClient = async () => {",
      "  const saveQuickClient = async () => {\n    if (!optionalPhoneValid(modalPhone)) { alert('Revisa el teléfono y su prefijo internacional.'); return; }"
    ],
    [
      "    if (adminBookingSavingRef.current) return;\n    if (!modalClientName.trim()) return;",
      "    if (adminBookingSavingRef.current) return;\n    if (!modalClientName.trim()) return;\n    if (!optionalPhoneValid(modalPhone) && modalPhone !== editingAppointment?.phone && !listaClientes.some(c=>c.serverId===modalSelectedClientId && c.telefono===modalPhone)) { alert('Revisa el teléfono y su prefijo internacional.'); return; }"
    ],
    [
      "{viewApptModal.saturdayApproval.status === 'accepted' && <a",
      "{viewApptModal.saturdayApproval.status === 'accepted' && phoneDigits(viewApptModal.phone) && <a"
    ],
    [
      "                  WhatsApp\n                </a>",
      "                  WhatsApp\n                </a>}"
    ],
    [
      "Abrir mensaje de WhatsApp o copiar texto:</span>              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>\n                ",
      "Abrir mensaje de WhatsApp o copiar texto:</span>              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>\n                {phoneDigits(viewApptModal.phone) && "
    ]
  ],
  "AdminPanelView.tsx": [
    [
      "<input type=\"text\" placeholder=\"Teléfono\" value={novoTelefono} onChange={(e) => setNovoTelefono(e.target.value)} onFocus={(e) => e.target.select()} style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} />",
      "<PhoneField value={novoTelefono} onChange={setNovoTelefono} />"
    ],
    [
      "${item.phone.replace(/\\D/g, '').length === 9 ? '34' : ''}${item.phone.replace(/\\D/g, '')}",
      "${phoneDigits(item.phone)}"
    ],
    [
      "{item.phone ? <a target=\"_blank\"",
      "{phoneDigits(item.phone) ? <a target=\"_blank\""
    ],
    [
      "{appointment.time} · {appointment.phone}",
      "{appointment.time} · {internationalPhone(appointment.phone)}"
    ]
  ],
  "ClientRecordDetail.tsx": [
    [
      "const phone = client.telefono?.replace(/[^+\\d]/g,'');\n  const canCall = !!phone && phone.replace(/\\D/g,'').length >= 9;",
      "const phone = internationalPhone(client.telefono);\n  const canCall = !!phoneDigits(phone);"
    ],
    [
      "{client.telefono || 'Sin registrar'}",
      "{internationalPhone(client.telefono) || 'Sin registrar'}"
    ]
  ],
  "SlotAlerts.tsx": [
    [
      "const digits = (client.phone ?? '').replace(/\\D/g, '');\n      const number = digits.length === 9 ? '34' + digits : digits.replace(/^00/, '');",
      "const number = phoneDigits(client.phone);"
    ]
  ],
  "OpportunitiesView.tsx": [
    [
      "const phoneDigits = (value: string) => { let phone=String(value || '').replace(/\\D/g,'');if(phone.startsWith('00'))phone=phone.slice(2);if(phone.length===9)phone='34'+phone;return /^[1-9]\\d{8,14}$/.test(phone) ? phone : ''; };",
      "// Prefijos internacionales: utilizar el normalizador compartido."
    ]
  ],
  "LostDemandBoard.tsx": [
    [
      "(detail.client.phone.replace(/\\D/g,'').length===9?'34':'')+detail.client.phone.replace(/\\D/g,'')",
      "phoneDigits(detail.client.phone)"
    ],
    [
      "{detail.client.phone&&<a",
      "{phoneDigits(detail.client.phone)&&<a"
    ]
  ]
};
const imports = {
  "App.tsx": "import PhoneField, { internationalPhone, phoneDigits, optionalPhoneValid } from './PhoneField';",
  "AdminPanelView.tsx": "import PhoneField, { internationalPhone, phoneDigits } from './PhoneField';",
  "ClientRecordDetail.tsx": "import { internationalPhone, phoneDigits } from './PhoneField';",
  "SlotAlerts.tsx": "import { phoneDigits } from './PhoneField';",
  "OpportunitiesView.tsx": "import { phoneDigits } from './PhoneField';",
  "LostDemandBoard.tsx": "import { phoneDigits } from './PhoneField';"
};
const component = "import { useState, type CSSProperties } from 'react';\n\n// Los números locales de nueve cifras se tratan como españoles, igual que el servidor.\nexport function internationalPhone(value: string | null | undefined): string {\n  const raw = String(value ?? '').trim();\n  if (!/^[+\\d\\s().-]+$/.test(raw)) return raw;\n  const digits = raw.replace(/\\D/g, '');\n  if (raw.startsWith('+')) return '+' + digits;\n  if (digits.startsWith('00')) return '+' + digits.slice(2);\n  if (digits.length === 9) return '+34' + digits;\n  if (digits.length === 11 && digits.startsWith('34')) return '+' + digits;\n  return raw; // No adivinar el país de un número antiguo ambiguo.\n}\nexport function phoneDigits(value: string | null | undefined): string {\n  const number = internationalPhone(value);\n  if (!/^\\+[1-9]\\d{8,14}$/.test(number)) return '';\n  if (number.startsWith('+34') && number.length !== 12) return '';\n  if (number.startsWith('+1') && number.length !== 12) return '';\n  return number.slice(1);\n}\nexport function optionalPhoneValid(value: string): boolean {\n  return !value.trim() || /^no facilitado$/i.test(value.trim()) || !!phoneDigits(value);\n}\nconst countries = [\n  ['34','España'],['44','Reino Unido'],['33','Francia'],['49','Alemania'],['31','Países Bajos'],['32','Bélgica'],['39','Italia'],['351','Portugal'],['353','Irlanda'],['41','Suiza'],['43','Austria'],['45','Dinamarca'],['46','Suecia'],['47','Noruega'],['358','Finlandia'],['48','Polonia'],['40','Rumanía'],['380','Ucrania'],['7','Rusia / Kazajistán'],['420','Chequia'],['421','Eslovaquia'],['36','Hungría'],['30','Grecia'],['359','Bulgaria'],['370','Lituania'],['371','Letonia'],['372','Estonia'],['352','Luxemburgo'],['212','Marruecos'],['213','Argelia'],['216','Túnez'],['1','EE. UU. / Canadá / Caribe'],['52','México'],['54','Argentina'],['57','Colombia'],['56','Chile'],['51','Perú'],['58','Venezuela'],['593','Ecuador'],['591','Bolivia'],['598','Uruguay'],['595','Paraguay'],['55','Brasil'],['53','Cuba'],['502','Guatemala'],['503','El Salvador'],['504','Honduras'],['505','Nicaragua'],['506','Costa Rica'],['507','Panamá'],['86','China'],['91','India'],['90','Turquía'],['61','Australia'],['64','Nueva Zelanda'],['63','Filipinas']\n];\nconst fieldStyle: CSSProperties = {background:'#322A25',color:'#FFF8EE',border:'1px solid #C5A059',borderRadius:6,padding:10,minHeight:44,fontSize:13,boxSizing:'border-box'};\nexport default function PhoneField({value,onChange,style}: {value:string;onChange:(value:string)=>void;style?:CSSProperties}) {\n  const [emptyPrefix,setEmptyPrefix] = useState('34');\n  const [manual,setManual] = useState(false);\n  const raw = String(value ?? '').trim();\n  const normalized = internationalPhone(raw);\n  const missing = !raw || /^no facilitado$/i.test(raw);\n  const match = !missing && normalized.startsWith('+') ? [...countries].sort((a,b)=>b[0].length-a[0].length).find(([code])=>normalized.startsWith('+'+code)) : undefined;\n  const prefix = manual ? 'other' : missing ? emptyPrefix : match?.[0] || 'other';\n  const national = missing ? '' : prefix !== 'other' && match ? normalized.slice(match[0].length+1) : normalized;\n  return <span style={{display:'grid',gap:5,minWidth:0,width:'100%',boxSizing:'border-box'}}>\n    <span style={{display:'flex',gap:6,flexWrap:'wrap'}}>\n      <select aria-label=\"Prefijo internacional del teléfono\" value={prefix} style={{...fieldStyle,flex:'0 1 150px',maxWidth:'100%'}} onChange={e=>{\n        const next=e.target.value;setEmptyPrefix(next);setManual(next==='other');\n        if(!national){onChange('');return;}\n        if(next==='other'){onChange(normalized);return;}\n        const local=match ? normalized.slice(match[0].length+1) : normalized.startsWith('+') ? '' : national;\n        const digits=local.replace(/\\D/g,'');\n        onChange(digits?'+'+next+digits:'');\n      }}>\n        {countries.map(([code,name])=><option key={code} value={code}>{name} (+{code})</option>)}\n        <option value=\"other\">Otro / número completo</option>\n      </select>\n      <input aria-label=\"Número de teléfono\" type=\"tel\" inputMode=\"tel\" autoComplete=\"tel\" value={national} placeholder={prefix==='other'?'+ código de país y número':'Número de teléfono'} style={{...fieldStyle,...style,flex:'1 1 140px',width:'auto',minWidth:0,marginTop:0}} onChange={e=>{\n        const text=e.target.value.trimStart();\n        if(!text){setEmptyPrefix(prefix);onChange('');return;}\n        if(text.startsWith('+')||text.startsWith('00')){setManual(true);onChange(text.startsWith('00')?'+'+text.slice(2).replace(/\\D/g,''):'+'+text.slice(1).replace(/\\D/g,''));return;}\n        if(prefix==='other'){onChange(text);return;}\n        const digits=text.replace(/\\D/g,'');onChange(digits?'+'+prefix+digits:'');\n      }}/>\n    </span>\n    {prefix==='other' && <small style={{color:'#D6CBB8'}}>Escribe el número completo con + y el código del país. Si ya estaba guardado, comprueba el prefijo.</small>}\n    {prefix!=='other' && prefix!=='34' && <small style={{color:'#D6CBB8'}}>Introduce el número nacional sin el prefijo internacional ni el cero de marcación nacional, si corresponde.</small>}\n  </span>;\n}\n";
const marker = '// lst-prefijos-internacionales-v1';
const files = {};
const originals = {};
for (const [name, changes] of Object.entries(patches)) {
  const path = 'src/'+name;
  let code = fs.readFileSync(path,'utf8'); originals[path]=code;
  if(code.includes(marker)) throw Error('Ya instalado o instalación parcial: '+path+'. No se ha modificado nada.');
  for(const [before,after,count=1] of changes){
    if(code.split(before).length!==count+1) throw Error('No coincide '+path+': '+before.slice(0,100)+'\nNo se ha modificado ningún archivo.');
    code=code.split(before).join(after);
  }
  files[path]=marker+'\n'+imports[name]+'\n'+code;
}
if(fs.existsSync('src/PhoneField.tsx')) throw Error('Ya existe src/PhoneField.tsx. No se ha modificado nada.');
files['src/PhoneField.tsx']=component;
for(const [path, code] of Object.entries(files)){
 const result=ts.transpileModule(code,{fileName:path,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.ESNext},reportDiagnostics:true});
 const errors=result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error);
 if(errors.length) throw Error(path+': '+errors.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' ')).join('\n'));
}
const backup='respaldo-prefijos-'+Date.now();
fs.mkdirSync(backup);
for(const [path,code] of Object.entries(originals))fs.writeFileSync(backup+'/'+path.split('/').pop()+'.bak',code);
try{for(const [path,code] of Object.entries(files))fs.writeFileSync(path,code);}catch(err){for(const [path,code] of Object.entries(originals))fs.writeFileSync(path,code);fs.rmSync('src/PhoneField.tsx',{force:true});throw err;}
console.log('PREFIJOS INTERNACIONALES INSTALADOS. Respaldo: '+backup);
console.log('Ejecuta npm run build y comprueba Preview antes de publicar.');