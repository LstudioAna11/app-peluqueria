const fs=require('node:fs'),path=require('node:path');
const f=['src/App.tsx','App.tsx'].filter(p=>fs.existsSync(p));
if(f.length!==1)throw Error('Abre la raiz del proyecto de LStudio Ana.');
const file=f[0],source=fs.readFileSync(file,'utf8');
const start=source.indexOf("{currentScreen === 'clientPin' && !portalEntry.restoring && (");
const end=source.indexOf("{currentScreen === 'clientRegistration' && (",start);
if(start<0||end<=start)throw Error('No se reconoce la pantalla PIN. No se modifico nada.');
const screen=source.slice(start,end),entry=/^[ \t]*<ShopComingSoon\s*\/>[ \t]*\r?\n/gm;
const count=(screen.match(entry)||[]).length;
if(!count&&!screen.includes('ShopComingSoon')){console.log('La pantalla PIN ya no muestra la tienda.');process.exit(0);}
if(count!==1||!screen.includes("t('firstTimeRegister')")||!screen.includes('handleClientPinSubmit'))throw Error('Acceso a tienda no reconocido. No se modifico nada.');
const outside=source.slice(0,start)+source.slice(end);
if(!/<ShopComingSoon\s*(?:dialogRef=\{clientShopDialogRef\}\s*)?\/>/.test(outside))throw Error('No se encuentra el acceso interior a tienda. Instala primero el icono del portal.');
const next=source.slice(0,start)+screen.replace(entry,'')+source.slice(end);
let ts;try{ts=require('typescript');}catch{}
if(ts){const ast=ts.createSourceFile(file,next,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);if(ast.parseDiagnostics.length)throw Error(ts.flattenDiagnosticMessageText(ast.parseDiagnostics[0].messageText,' '));}
const backup=fs.mkdtempSync('respaldo-pin-sin-tienda-');fs.copyFileSync(file,path.join(backup,'App.tsx'));
try{fs.writeFileSync(file,next);}catch(e){fs.copyFileSync(path.join(backup,'App.tsx'),file);throw e;}
console.log('Tienda retirada solo de la pantalla PIN. Acceso interior conservado. Respaldo: '+backup);
