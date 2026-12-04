// 360studio · Bienvenida inclusiva y repetición segura de la última visita.
const fs=require('node:fs'),path=require('node:path');
if(!fs.existsSync('package.json')||!fs.existsSync('src/PortalFeatures.tsx'))throw Error('Ejecuta junto a package.json.');
if(!fs.existsSync('src/portalPrivatePriceText.ts'))throw Error('Falta la mejora de privacidad de textos del portal. No se modificó nada.');
const patches={
  "src/PortalFeatures.tsx": [
    [
      "import {getBookingName} from './serviceNames';",
      "import {getBookingName} from './serviceNames';\nimport {hideServicePriceText} from './portalPrivatePriceText';\nimport {offlineConsultation} from './offlineSession';"
    ],
    [
      "function resolveRepeatedServices(services:unknown,catalog:CatalogCategory[]):",
      "// lst-repeat-reliable-v1: only completed appointments belonging to this authenticated client.\nfunction selectRepeatAppointment(rows:unknown,clientId:string,now=Date.now()):Record<string,any>|null{\n  if(!Array.isArray(rows)||rows.some(row=>!row||row.client_id!==clientId))throw new Error('No se pudo verificar el historial de tu cuenta.');\n  return rows.filter(row=>typeof row.id==='string'&&row.lifecycle_status==='active'&&\n    ['accepted','not_required'].includes(row.approval_status)&&\n    ['confirmed','received','paid','not_required'].includes(row.deposit_status)&&\n    typeof row.completed_at==='string'&&Number.isFinite(Date.parse(row.completed_at))&&Date.parse(row.completed_at)<=now&&\n    typeof row.starts_at==='string'&&Number.isFinite(Date.parse(row.starts_at)))\n    .sort((a,b)=>Date.parse(b.starts_at)-Date.parse(a.starts_at)||Date.parse(b.completed_at)-Date.parse(a.completed_at)||a.id.localeCompare(b.id))[0]||null;\n}\nfunction resolveRepeatedServices(services:unknown,catalog:CatalogCategory[]):"
    ],
    [
      "const lock=useRef(false),mounted=useRef(false);\n  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);",
      "const lock=useRef(false),mounted=useRef(false),requestRef=useRef<AbortController|null>(null);\n  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;requestRef.current?.abort();};},[]);"
    ],
    [
      "    const token=studioApi.currentToken();\n    try{\n      if(!studioApi.serverConfigured||!token||studioApi.storedRole()!=='client'||!clientId)throw new Error('Accede al portal con tu ficha de clienta para recuperar tu última cita.');\n      const response=await fetch(String(import.meta.env.VITE_SUPABASE_URL||'')+'/functions/v1/studio-api/repeat-last-appointment',{\n        method:'POST',headers:{'Content-Type':'application/json',apikey:String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||''),Authorization:'Bearer '+token},\n        body:'{}',signal:AbortSignal.timeout(15000),cache:'no-store',\n      });\n      const data=await response.json();\n      if(!response.ok||data.ok!==true)throw new Error(data.error||'No se pudo recuperar tu última cita.');\n      if(studioApi.currentToken()!==token||studioApi.storedRole()!=='client'||data.clientId!==clientId)throw new Error('La sesión ha cambiado. Vuelve a abrir tu perfil.');\n      if(!data.appointment)throw new Error('Todavía no tienes una cita anterior confirmada para repetir. Puedes reservar desde el catálogo.');\n      if(!Array.isArray(data.catalog)||!data.settings||typeof data.settings!=='object')throw new Error('No se pudieron comprobar las condiciones actuales.');\n      const resolved=resolveRepeatedServices(data.appointment.services,data.catalog);\n      if(mounted.current)setDraft({token,clientId,appointmentId:data.appointment.id,startsAt:data.appointment.startsAt,catalog:data.catalog,settings:data.settings,...resolved});\n    }catch(value){if(mounted.current)setError((value as Error)?.message||'No se pudo recuperar tu última cita.');}\n    finally{lock.current=false;if(mounted.current)setBusy(false);}\n  };",
      "    const token=studioApi.currentToken();\n    const controller=new AbortController();requestRef.current=controller;\n    const timer=window.setTimeout(()=>controller.abort(),15000);\n    try{\n      if(!studioApi.serverConfigured||!token||studioApi.storedRole()!=='client'||!clientId||studioApi.storedClientId()!==clientId)throw new Error('Accede al portal con tu ficha para recuperar tu última cita.');\n      if(offlineConsultation())throw new Error('Conéctate a internet para comprobar tu última visita y los servicios actuales.');\n      // The deployed API supports authenticated sync; no hypothetical repeat endpoint.\n      const response=await fetch(String(import.meta.env.VITE_SUPABASE_URL||'')+'/functions/v1/studio-api/sync',{\n        method:'POST',headers:{'Content-Type':'application/json',apikey:String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||''),Authorization:'Bearer '+token},\n        body:JSON.stringify({sections:['appointments','catalog','settings']}),signal:controller.signal,cache:'no-store',\n      });\n      const data=await response.json();\n      if(!response.ok){\n        if(data?.code==='PORTAL_MAINTENANCE'&&data.maintenance)window.dispatchEvent(new CustomEvent('lst-portal-maintenance',{detail:data.maintenance}));\n        throw new Error(response.status===401?'Tu sesión ha caducado. Vuelve a acceder con tu PIN.':response.status===403?'No se ha podido autorizar el acceso a tu historial.':'No se pudo recuperar tu última visita. Inténtalo de nuevo.');\n      }\n      if(studioApi.currentToken()!==token||studioApi.storedRole()!=='client'||studioApi.storedClientId()!==clientId||data.role!=='client'||data.clientId!==clientId)throw new Error('La sesión ha cambiado. Vuelve a abrir tu perfil.');\n      const appointment=selectRepeatAppointment(data.appointments,clientId);\n      if(!appointment)throw new Error('Todavía no tienes una cita realizada con servicios registrados en la agenda. Puedes elegirlos en el catálogo.');\n      if(!Array.isArray(data.catalog)||!data.catalog.length||data.catalog.some((row:any)=>!row?.category||!Array.isArray(row.category.subservices))||!data.settings||typeof data.settings!=='object'||Array.isArray(data.settings))throw new Error('No se pudieron comprobar las condiciones actuales.');\n      const currentCatalog:CatalogCategory[]=data.catalog.map((row:any)=>row.category);\n      const resolved=resolveRepeatedServices(appointment.services,currentCatalog);\n      if(mounted.current&&!controller.signal.aborted)setDraft({token,clientId,appointmentId:appointment.id,startsAt:appointment.starts_at,catalog:currentCatalog,settings:data.settings,...resolved});\n    }catch(value){if(mounted.current)setError(controller.signal.aborted?'La consulta ha tardado demasiado. Vuelve a intentarlo.':(value as Error)?.message||'No se pudo recuperar tu última visita.');}\n    finally{window.clearTimeout(timer);requestRef.current=null;lock.current=false;if(mounted.current)setBusy(false);}\n  };"
    ],
    [
      "if(studioApi.currentToken()!==draft.token||studioApi.storedRole()!=='client'){",
      "if(studioApi.currentToken()!==draft.token||studioApi.storedRole()!=='client'||studioApi.storedClientId()!==draft.clientId||clientId!==draft.clientId){"
    ],
    [
      "  return <section className=\"lp-repeat\" aria-label=\"Repetir mi última cita\"",
      "  const pricesVisible=showPrices&&draft?.settings.showPrices===true;\n  const repeatText=(value:string)=>pricesVisible?value:hideServicePriceText(value);\n  return <section className=\"lp-repeat\" aria-busy={busy} aria-label=\"Repetir mi última cita\""
    ],
    [
      "<ul style={{paddingLeft:18,margin:'8px 0'}}>{draft.items.map(item=><li key={item.sub.id}><strong>{item.sub.bookingName?.trim()||item.sub.name}</strong>{item.variant&&' · '+item.variant.name}{showPrices&&draft.settings.showPrices!==false&&<span style={{display:'block',color:'#C8B79E'}}>{item.variant?.price||item.sub.price} · {item.variant?.duration||item.sub.duration}</span>}</li>)}</ul>",
      "<ul style={{paddingLeft:18,margin:'8px 0'}}>{draft.items.map(item=><li key={item.sub.id}><strong>{repeatText(getBookingName(item.sub,draft.catalog))}</strong>{item.variant&&' · '+repeatText(item.variant.name)}<span style={{display:'block',color:'#C8B79E'}}>{item.sub.hasVariants&&!item.variant?'Opción pendiente de elegir':repeatText(item.variant?.duration||item.sub.duration||'')}{pricesVisible&&(item.variant?.price||item.sub.price)?' · '+(item.variant?.price||item.sub.price):''}</span></li>)}</ul>"
    ],
    [
      "{warning}</p>)}",
      "{repeatText(warning)}</p>)}"
    ],
    [
      "if(entry?.variant?.id)variant=sub.variants.find(v=>v.id===entry.variant.id)||null;",
      "if(entry?.variant?.id){const variants=sub.variants.filter(v=>v.id===entry.variant.id);if(variants.length===1)variant=variants[0];}"
    ]
  ],
  "src/App.tsx": [
    [
      "setSelectedServicesToBook(draft.items);setSelectedProfessionalId(null);",
      "setSelectedServicesToBook(draft.items);setSelectedProfessionalId(null);setBookingClientNote('');setBookingSuccessMsg(null);"
    ],
    [
      "if(visualBookingBusy)return;\n            const config={...bizConfigRef.current,...draft.settings} as BusinessConfig;",
      "if(visualBookingBusy||pendingBookingBusy)return;\n            if(studioApi.currentToken()!==draft.token||studioApi.storedRole()!=='client'||currentClientRecord?.serverId!==draft.clientId||studioApi.storedClientId()!==draft.clientId)return;\n            if(portalSendMarker){window.alert('Antes de repetir la visita, comprueba la reserva pendiente en Mis citas.');return;}\n            const config={...bizConfigRef.current,...draft.settings} as BusinessConfig;",
      2
    ],
    [
      "<AppointmentRepeatCard client={currentClientRecord} showPrices={portalShowsPrices}",
      "<AppointmentRepeatCard client={currentClientRecord} hasCompletedAppointment={!!currentClientRecord?.serverId&&appointments.some(a=>a.clientId===currentClientRecord.serverId&&!!a.completedAt&&isActiveAppointment(a)&&a.saturdayApproval?.status!=='rejected')} showPrices={portalShowsPrices}"
    ],
    [
      "{currentLang === 'es' ? t('careIntro') : `${t('hello')}, ${currentClientRecord?.nombre || t('welcome')}. ${t('careIntro')}`}",
      "{t('careIntro')}"
    ]
  ],
  "src/AppointmentRepeatCard.tsx": [
    [
      "export function hasPreviousVisit(client?:ClientRecord|null){return !!client?.serverId&&!!client.pastVisits?.some(visit=>{const raw=String(visit.date||'').trim(),match=/^(\\d{2})\\/(\\d{2})\\/(\\d{4})$/.exec(raw),iso=match?`${match[3]}-${match[2]}-${match[1]}`:raw.slice(0,10),date=Date.parse(iso+'T12:00:00Z');return Number.isFinite(date)&&date<=Date.now()&&!!String(visit.service||'').trim();});}\n",
      "export function hasPreviousVisit(client?:ClientRecord|null){const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());return !!client?.serverId&&!!client.pastVisits?.some(visit=>{const raw=String(visit.date||'').trim(),match=/^(\\d{2})\\/(\\d{2})\\/(\\d{4})$/.exec(raw),iso=match?`${match[3]}-${match[2]}-${match[1]}`:raw.slice(0,10),date=Date.parse(iso+'T00:00:00Z');return Number.isFinite(date)&&new Date(date).toISOString().slice(0,10)===iso&&iso<=today&&!!String(visit.service||'').trim();});}\n"
    ],
    [
      "{client,showPrices,onProceed,onCatalog,children}:{client?:ClientRecord|null;showPrices:boolean;",
      "{client,hasCompletedAppointment=false,showPrices,onProceed,onCatalog,children}:{client?:ClientRecord|null;hasCompletedAppointment?:boolean;showPrices:boolean;"
    ],
    [
      "if(!hasPreviousVisit(client))",
      "if(!client?.serverId||(!hasCompletedAppointment&&!hasPreviousVisit(client)))"
    ]
  ],
  "src/portalSpanish.ts": [
    [
      "\"homeWelcome\":\"Bienvenida a tu espacio L’Studio.\"",
      "\"homeWelcome\":\"Te damos la bienvenida a L’Studio Ana.\""
    ],
    [
      "\"careIntro\":\"Tu estilo, nuestra inspiración. Descubre experiencias de cuidado creadas para realzar lo que te hace única.\"",
      "\"careIntro\":\"Tu estilo, nuestra inspiración. Descubre experiencias de cuidado capilar y bienestar creadas para realzar tu esencia y potenciar lo mejor de ti.\""
    ]
  ],
  "src/portalOtherLanguages.ts": [
    [
      "\"homeWelcome\":\"Welcome to your space at L’Studio.\"",
      "\"homeWelcome\":\"Welcome to L’Studio Ana.\""
    ],
    [
      "\"homeWelcome\":\"Bienvenue dans votre espace L’Studio.\"",
      "\"homeWelcome\":\"Nous vous souhaitons la bienvenue chez L’Studio Ana.\""
    ],
    [
      "\"homeWelcome\":\"Benvenuta nel tuo spazio L’Studio.\"",
      "\"homeWelcome\":\"Ti diamo il benvenuto da L’Studio Ana.\""
    ],
    [
      "\"homeWelcome\":\"Bem-vinda ao seu espaço L’Studio.\"",
      "\"homeWelcome\":\"Damos-te as boas-vindas a L’Studio Ana.\""
    ],
    [
      "\"homeWelcome\":\"Willkommen in deinem Bereich bei L’Studio.\"",
      "\"homeWelcome\":\"Willkommen bei L’Studio Ana.\""
    ],
    [
      "\"homeWelcome\":\"Welkom in jouw L’Studio-omgeving.\"",
      "\"homeWelcome\":\"Welkom bij L’Studio Ana.\""
    ],
    [
      "\"homeWelcome\":\"Witaj w Twojej przestrzeni L’Studio.\"",
      "\"homeWelcome\":\"Witamy w L’Studio Ana.\""
    ],
    [
      "\"homeWelcome\":\"Vítejte ve svém prostoru L’Studio.\"",
      "\"homeWelcome\":\"Vítejte v L’Studio Ana.\""
    ],
    [
      "\"homeWelcome\":\"Velkommen til ditt område hos L’Studio.\"",
      "\"homeWelcome\":\"Velkommen til L’Studio Ana.\""
    ],
    [
      "\"homeWelcome\":\"Välkommen till din plats på L’Studio.\"",
      "\"homeWelcome\":\"Välkommen till L’Studio Ana.\""
    ],
    [
      "\"homeWelcome\":\"مرحبًا بك في مساحتك لدى L’Studio.\"",
      "\"homeWelcome\":\"مرحبًا بكم في L’Studio Ana.\""
    ]
  ]
};
const changed=[];
for(const [file,edits] of Object.entries(patches)){
 const before=fs.readFileSync(file,'utf8');let after=before;
 for(const [old,replacement,expected=1] of edits){
  const applied=after.split(replacement).length-1;
  if(applied===expected)continue;
  const count=after.split(old).length-1;
  if(count!==expected||applied)throw Error('No se reconoce la versión de '+file+' (ancla: '+old.slice(0,75)+'). No se modificó nada.');
  after=after.split(old).join(replacement);
 }
 if(after!==before)changed.push({file,before,after});
}
if(!changed.length){console.log('BIENVENIDA Y REPETIR VISITA: ya instalado.');process.exit(0);}
const backup='respaldo-repetir-visita-'+Date.now();fs.mkdirSync(backup,{recursive:true});
for(const item of changed)fs.writeFileSync(path.join(backup,path.basename(item.file)+'.bak'),item.before);
try{for(const item of changed)fs.writeFileSync(item.file,item.after);}catch(error){for(const item of changed)fs.writeFileSync(item.file,item.before);throw error;}
console.log('BIENVENIDA Y REPETIR VISITA: '+changed.length+' archivos actualizados. Respaldo: '+backup);