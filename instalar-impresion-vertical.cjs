const fs=require('node:fs'),path=require('node:path');
const patches={"src/CashBillingLab.tsx": [["@page{size:'+(a4?'A4':'auto')+';margin:5mm}", "@page{size:'+(a4?'A4 portrait':'portrait')+';margin:5mm}"]], "src/cashBillingPrint.ts": [["Math.max(190,y+margin)", "Math.max(240,y+margin)"], ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>"], [" /MediaBox [0 0 ", " /Rotate 0 /MediaBox [0 0 "]]};
const app='src/CashBillingLab.tsx',mark='lst-billing-portrait-v1';
if(!fs.existsSync(app)||!fs.existsSync('src/cashBillingPrint.ts'))throw Error('Primero instala la mejora de impresion de facturacion.');
if(fs.readFileSync(app,'utf8').includes(mark)){console.log('Ya instalado.');process.exit(0);}
const next={};
for(const [f,list] of Object.entries(patches)){let s=fs.readFileSync(f,'utf8');for(const [a,b] of list){if(s.split(a).length!==2)throw Error('Version no reconocida. No se ha modificado nada: '+f);s=s.replace(a,()=>b);}next[f]=s;}
next[app]='// '+mark+'\n'+next[app];
try{const ts=require('typescript');for(const [f,v] of Object.entries(next)){const p=ts.createSourceFile(f,v,ts.ScriptTarget.Latest,true,f.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);if(p.parseDiagnostics.length)throw Error('Sintaxis no valida en '+f+'. No se ha modificado nada.');}}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;console.log('TypeScript no disponible: pendiente la compilacion.');}
const backup=fs.mkdtempSync('respaldo-impresion-vertical-');fs.mkdirSync(path.join(backup,'src'),{recursive:true});for(const f of Object.keys(next))fs.copyFileSync(f,path.join(backup,f));
try{for(const [f,v] of Object.entries(next))fs.writeFileSync(f,v);}catch(e){for(const f of Object.keys(next))fs.copyFileSync(path.join(backup,f),f);throw e;}
console.log('Orientacion vertical de facturas de prueba instalada. Respaldo: '+backup+'.');
