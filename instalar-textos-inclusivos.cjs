// L’Studio Ana: cambios de texto exclusivamente; Node.js sin dependencias.
const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
const apply = process.argv.includes('--apply');
if (!fs.existsSync('package.json') || !fs.existsSync('src')) { console.error('Ejecuta desde la raíz del proyecto, junto a package.json.'); process.exit(1); }
const changes = {
 'src/portalSpanish.ts': [
 ['"homeWelcome":"Bienvenida a tu espacio L’Studio."','"homeWelcome":"Te damos la bienvenida a L’Studio Ana."'],
 ['"careIntro":"Tu estilo, nuestra inspiración. Descubre experiencias de cuidado creadas para realzar lo que te hace única."','"careIntro":"Tu estilo, nuestra inspiración. Descubre experiencias de cuidado capilar y bienestar creadas para realzar tu esencia y potenciar lo mejor de ti."']
 ],
 'src/portalOtherLanguages.ts': [],
 'src/PortalFeatures.tsx': [
 ['Accede al portal con tu ficha de clienta para recuperar tu última cita.','Accede al portal con tu perfil para recuperar tu última cita.'],
 ['Accede al portal con tu ficha para recuperar tu última cita.','Accede al portal con tu perfil para recuperar tu última cita.']
 ]
};
const translations = [
 ['Welcome to your space at L’Studio.','Welcome to L’Studio Ana.'],
 ['Bienvenue dans votre espace L’Studio.','Nous vous souhaitons la bienvenue chez L’Studio Ana.'],
 ['Benvenuta nel tuo spazio L’Studio.','Ti diamo il benvenuto da L’Studio Ana.'],
 ['Bem-vinda ao seu espaço L’Studio.','Damos-te as boas-vindas a L’Studio Ana.'],
 ['Willkommen in deinem Bereich bei L’Studio.','Willkommen bei L’Studio Ana.'],
 ['Welkom in jouw L’Studio-omgeving.','Welkom bij L’Studio Ana.'],
 ['Witaj w Twojej przestrzeni L’Studio.','Witamy w L’Studio Ana.'],
 ['Vítejte ve svém prostoru L’Studio.','Vítejte v L’Studio Ana.'],
 ['Velkommen til ditt område hos L’Studio.','Velkommen til L’Studio Ana.'],
 ['Välkommen till din plats på L’Studio.','Välkommen till L’Studio Ana.'],
 ['مرحبًا بك في مساحتك لدى L’Studio.','مرحبًا بكم في L’Studio Ana.']
];
changes['src/portalOtherLanguages.ts'] = translations.map(([a,b])=>[`"homeWelcome":"${a}"`,`"homeWelcome":"${b}"`]);
const pending = [];
for (const [file, pairs] of Object.entries(changes)) {
 if (!fs.existsSync(file)) { console.log('No encontrado: '+file); continue; }
 const before = fs.readFileSync(file,'utf8'); let after = before;
 for (const [a,b] of pairs) {
  const n=after.split(a).length-1;
  if(n===1) { after=after.replace(a,()=>b); console.log('Texto localizado: '+file+' | '+a); }
  else if(n>1) console.log('Omitido por ambigüedad: '+file+' | '+a);
  else if(!after.includes(b)) console.log('No coincide con la versión conocida: '+file+' | '+a);
 }
 if(before!==after)pending.push({file,before,after});
}
let ts; try {ts=require('typescript');} catch(e) {if(e.code!=='MODULE_NOT_FOUND')throw e;}
if(ts)for(const {file,after} of pending){const sf=ts.createSourceFile(file,after,ts.ScriptTarget.Latest,true,file.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);if(sf.parseDiagnostics.length)throw Error('Error de sintaxis en '+file);}
if(apply && pending.length){
 const backup=fs.mkdtempSync(path.join(root,'respaldo-textos-inclusivos-'));
 for(const {file,before} of pending){const dest=path.join(backup,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,before);}
 for(const {file,before} of pending)if(fs.readFileSync(file,'utf8')!==before)throw Error('El proyecto cambió: '+file);
 const written=[];try{for(const item of pending){written.push(item);fs.writeFileSync(item.file,item.after);}}catch(e){for(const {file,before} of written)fs.writeFileSync(file,before);throw e;}
 console.log('Respaldo: '+path.basename(backup));
}
console.log((apply?'Archivos actualizados: ':'Archivos que se actualizarían: ')+pending.length);
// Auditoría conservadora: solo informa, nunca cambia coincidencias desconocidas.
const pattern=/\b(?:clientas?|bienvenidas?|queridas?|usuarias?|registradas?|preparadas?|atendidas?|encantadas?|interesadas?|únicas?|nuevas clientas?|benvenuta|bem-vinda)\b/giu;
const report=[];
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory()){if(!['node_modules','.git','dist','build'].includes(e.name))walk(f);}else if(e.isFile()&&/\.(tsx?|jsx?|json|html|vue|svelte|sql|md)$/i.test(e.name)){const data=(!apply&&pending.find(p=>p.file===f)?.after)||fs.readFileSync(f,'utf8');data.split(/\r?\n/).forEach((line,i)=>{pattern.lastIndex=0;const matches=[...line.matchAll(pattern)].map(m=>m[0]);if(matches.length)report.push(`${f}:${i+1} | ${[...new Set(matches)].join(', ')}`);});}}}
walk('src'); if(fs.existsSync('supabase'))walk('supabase'); if(fs.existsSync('public'))walk('public');
const reportFile='revision-textos-inclusivos.txt';
fs.writeFileSync(reportFile,'Coincidencias para revisión manual (pueden ser correctas, como «te damos la bienvenida»). No incluye líneas de código ni datos de clientes.\n'+report.join('\n')+'\n');
console.log('Informe: '+reportFile+' ('+report.length+' líneas candidatas). No garantiza cobertura completa de idiomas.');
if(!apply)console.log('Vista previa: no se modificó código. Para aplicar: node instalar-textos-inclusivos.cjs --apply');
