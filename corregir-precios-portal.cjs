// LStudio - corregir visibilidad de precios en portal. Ejecutar desde la raiz del proyecto.
const fs = require('fs');
const path = require('path');
const changes = [
  [
    "src/App.tsx",
    "  showPrices: true,",
    "  showPrices: false,"
  ],
  [
    "src/App.tsx",
    "  const portalShowsPrices = bizConfig.showPrices !== false;",
    "  // lst-portal-price-policy-v1: never trust cached or default prices in the portal.\n  const [portalPricePolicy, setPortalPricePolicy] = useState<{screen: string; visible: boolean} | null>(null);\n  const portalShowsPrices = portalPricePolicy?.screen === currentScreen && portalPricePolicy.visible === true;\n  useEffect(() => {\n    if (!studioApi.serverConfigured || currentScreen === 'adminPanel' || currentScreen === 'adminLogin') return;\n    let disposed = false;\n    let generation = 0;\n    const hide = () => { generation++; if (!disposed) setPortalPricePolicy(null); };\n    const refresh = (reset: boolean) => {\n      if (disposed) return;\n      if (reset) hide();\n      if (document.visibilityState === 'hidden' || !navigator.onLine) { hide(); return; }\n      const request = ++generation;\n      void statusWithTimeout(studioApi.fetchPublicBranding()).then(result => {\n        if (!disposed && request === generation) setPortalPricePolicy({screen: currentScreen, visible: result.showPrices === true});\n      }).catch(() => {\n        if (!disposed && request === generation) setPortalPricePolicy(null);\n      });\n    };\n    const resume = () => refresh(true);\n    const visibility = () => { if (document.visibilityState === 'visible') resume(); else hide(); };\n    resume();\n    const timer = window.setInterval(() => refresh(false), 30000);\n    window.addEventListener('focus', resume);\n    window.addEventListener('online', resume);\n    window.addEventListener('offline', hide);\n    document.addEventListener('visibilitychange', visibility);\n    return () => {\n      disposed = true; generation++;\n      window.clearInterval(timer);\n      window.removeEventListener('focus', resume);\n      window.removeEventListener('online', resume);\n      window.removeEventListener('offline', hide);\n      document.removeEventListener('visibilitychange', visibility);\n    };\n  }, [currentScreen]);"
  ],
  [
    "src/studioApi.ts",
    "call<{ brandLogoUrl: string | null; headerLogoUrl: string | null }>('branding', { method: 'GET' })",
    "call<{ brandLogoUrl: string | null; headerLogoUrl: string | null; showPrices?: boolean }>('branding', { method: 'GET' })"
  ],
  [
    "src/App.tsx",
    "studioApi.fetchPublicCatalog<{ catalog: { category?: CatalogCategory }[]; employees?: { id: string; name: string; role: string; photo: string; status: string }[] }>().then(data => {",
    "studioApi.fetchPublicCatalog<{ catalog: { category?: CatalogCategory }[]; employees?: { id: string; name: string; role: string; photo: string; status: string }[]; showPrices?: boolean }>().then(data => {\n        // A public response must not overwrite an authenticated catalogue after login.\n        if (studioApi.currentToken()) return;"
  ],
  [
    "src/App.tsx",
    "        setCatalog(serverCatalog);\n        privateStorage.setItem('lst_master_catalog', JSON.stringify(serverCatalog));\n        setSavedCatalogSnapshot(JSON.stringify(serverCatalog));\n      }).catch(() => undefined);",
    "        setCatalog(serverCatalog);\n        // Public catalogue may have blank prices; persist only the authenticated master catalogue.\n      }).catch(() => undefined);"
  ],
  [
    "src/App.tsx",
    "{preview.discount ? <p>{preview.discount.serviceName}{preview.discount.variantName ? ' \u00b7 ' + preview.discount.variantName : ''}: <del>{preview.discount.originalAmount.toFixed(2)} \u20ac</del> \u2192 <strong>{preview.discount.finalAmount.toFixed(2)} \u20ac</strong> (\u2212{preview.discount.percent} %). Los otros servicios conservan su precio.</p> : <p role=\"status\">{preview.error}</p>}",
    "{preview.discount ? <p>{preview.discount.serviceName}{preview.discount.variantName ? ' \u00b7 ' + preview.discount.variantName : ''}{portalShowsPrices ? <>: <del>{preview.discount.originalAmount.toFixed(2)} \u20ac</del> \u2192 <strong>{preview.discount.finalAmount.toFixed(2)} \u20ac</strong> (\u2212{preview.discount.percent} %). Los otros servicios conservan su precio.</> : <> \u00b7 Descuento del {preview.discount.percent} %.</>}</p> : <p role=\"status\">{preview.error}</p>}"
  ],
  [
    "src/App.tsx",
    "  const renderBookedServicePrice = (appointment: Appointment, item: { sub: SubService; variant: ServiceVariant | null;appointmentDiscount?:AppointmentDiscount }) => {",
    "  const renderBookedServicePrice = (appointment: Appointment, item: { sub: SubService; variant: ServiceVariant | null;appointmentDiscount?:AppointmentDiscount }) => {\n    if (currentScreen !== 'adminPanel' && !portalShowsPrices) return <span style={{ display: 'block', color: '#E4C687', fontSize: 13 }}>{item.variant?.duration || item.sub.duration}</span>;"
  ],
  [
    "src/studioApi.ts",
    "    method: opts.method || \"POST\",\n    headers,",
    "    method: opts.method || \"POST\",\n    ...(action === \"branding\" || action === \"public-catalog\" ? { cache: \"no-store\" as RequestCache } : {}),\n    headers,"
  ]
];
const files = [...new Set(changes.map(x=>x[0]))];
const original = Object.fromEntries(files.map(f=>[f,fs.readFileSync(f,'utf8')]));
if(original['src/App.tsx'].includes('lst-portal-price-policy-v1')) { console.log('CORRECCION DE PRECIOS YA INSTALADA.'); process.exit(0); }
const updated = {...original};
for(const [f,a,b] of changes){
  const count=updated[f].split(a).length-1;
  if(count!==1) throw new Error('No se ha cambiado nada. Version distinta en '+f+' (coincidencias '+count+'): '+a.slice(0,100));
  updated[f]=updated[f].replace(a,b);
}
try {
 const ts=require('typescript');
 for(const f of files){ const parsed=ts.createSourceFile(f,updated[f],ts.ScriptTarget.Latest,true,f.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS); if(parsed.parseDiagnostics.length)throw new Error('Error de sintaxis en '+f+': '+ts.flattenDiagnosticMessageText(parsed.parseDiagnostics[0].messageText,' ')); }
} catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;}
const backup='respaldo-precios-portal-'+Date.now();
for(const f of files){ const dest=path.join(backup,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,original[f]); }
try{for(const f of files)fs.writeFileSync(f,updated[f]);}catch(e){for(const f of files)fs.writeFileSync(f,original[f]);throw e;}
console.log('CORRECCION DE PRECIOS DEL PORTAL INSTALADA. Respaldo: '+backup);