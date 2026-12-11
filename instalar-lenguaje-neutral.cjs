const fs=require('node:fs'),path=require('node:path');
if(!fs.existsSync('src/App.tsx')||!fs.existsSync('package.json'))throw Error('Ejecuta en la raiz de LStudio Ana.');
const ts=require('typescript');
const rules=[
[/\bPORTAL PRIVADO DE CLIENTAS\b/g,'PORTAL PRIVADO DE CLIENTES'],
[/\b(?:las siguientes clientas|los siguientes clientes)\b/g,'las siguientes citas'],
[/\b(?:nuevas clientas|nuevos clientes)\b/gi,'nuevas altas'],
[/\bclientas activas\b/gi,'fichas activas'],
[/\b(?:una|la) clienta registrada\b/gi,'una ficha registrada'],
[/\bbuscar clienta registrada\b/gi,'Buscar ficha registrada'],
[/\bclienta seleccionada\b/gi,'Ficha seleccionada'],
[/\bclienta verificada\b/gi,'Perfil verificado'],
[/\bclienta presente\b/gi,'Llegada registrada'],
[/\bla clienta y sus citas\b/gi,'La ficha y sus citas'],
[/\bLa clienta esta de baja\b/g,'La ficha esta de baja'],
[/\bLa clienta est\u00e1 de baja\. React\u00edvala\b/g,'La ficha est\u00e1 de baja. React\u00edvala'],
[/\bcompartir con ella\b/g,'compartir en el portal'],
[/\b(?:la|una|otra) clienta\b/gi,m=>{const a=m.split(' ')[0];const r=a.toLowerCase()==='otra'?'otra persona':a.toLowerCase()==='una'?'una persona':'la persona';return /^[A-Z]/.test(a)?r[0].toUpperCase()+r.slice(1):r;}],
[/\b(?:las|unas|otras) clientas\b/gi,m=>{const a=m.split(' ')[0];return a+' personas';}],
[/\bClientas\b/g,'Clientes'],
[/\bClienta\b/g,'Cliente'],
[/\bclientas\b/g,'clientes'],
[/\bclienta\b/g,'cliente'],
[/\u00a1Bienvenida!/g,'\u00a1Te damos la bienvenida!'],
[/\bBienvenida a tu espacio\b/g,'Te damos la bienvenida a tu espacio'],
[/\b(?:Bienvenida|Bienvenido) a L[’']Studio Ana\b/g,'Te damos la bienvenida a L\u2019Studio Ana'],
[/\bte hace \u00fanica\b/g,'te hace especial'],
[/\b(?:est\u00e1s|Est\u00e1s) registrada\b/g,'tienes un perfil registrado'],
[/\b(?:est\u00e1s|Est\u00e1s) lista\b/g,'ya puedes continuar']
];
function neutral(s){for(const [a,b] of rules)s=s.replace(a,b);return s;}
function edit(file){
 const before=fs.readFileSync(file,'utf8');
 const sf=ts.createSourceFile(file,before,ts.ScriptTarget.Latest,true);
 if(sf.parseDiagnostics.length)throw Error('Sintaxis previa no valida: '+file);
 const edits=[];
 function visit(n){
  const literal=ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n)||ts.isTemplateHead(n)||ts.isTemplateMiddle(n)||ts.isTemplateTail(n)||ts.isJsxText(n);
  if(literal){
   const p=n.parent;
   if(p && ((p.name===n&&!ts.isJsxAttribute(p))||ts.isLiteralTypeNode(p)||ts.isImportDeclaration(p)||ts.isExportDeclaration(p)||ts.isElementAccessExpression(p)||ts.isCaseClause(p)))return;
   const start=n.getStart(sf),end=n.getEnd(),raw=before.slice(start,end);
   // Never change internal enum values, keys, IDs, routes or storage keys.
   if(/^['"`][a-z0-9_./:-]+['"`]$/.test(raw))return;
   if(/(?:https?:\/\/|lst_|storageKey|\.tsx?['"])/.test(raw))return;
   const after=neutral(raw);
   if(after!==raw)edits.push({start,end,after});
  }
  ts.forEachChild(n,visit);
 }
 visit(sf);
 let after=before;
 for(const e of edits.sort((a,b)=>b.start-a.start))after=after.slice(0,e.start)+e.after+after.slice(e.end);
 if(after===before)return null;
 if(ts.createSourceFile(file,after,ts.ScriptTarget.Latest,true).parseDiagnostics.length)throw Error('Sintaxis nueva no valida: '+file);
 return {file,before,after,count:edits.length};
}
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const f=path.join(dir,e.name);return e.isDirectory()?walk(f):e.isFile()&&/\.(tsx?|jsx?)$/.test(f)&&!f.endsWith('.d.ts')?[f]:[];});}
const changes=walk('src').map(edit).filter(Boolean);
const backup=fs.mkdtempSync('respaldo-lenguaje-neutral-');
for(const c of changes){const f=path.join(backup,c.file);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,c.before);}
for(const c of changes){fs.writeFileSync(c.file,c.after);console.log(c.file+': '+c.count+' textos');}
console.log('Archivos actualizados: '+changes.length+'. Respaldo: '+backup);