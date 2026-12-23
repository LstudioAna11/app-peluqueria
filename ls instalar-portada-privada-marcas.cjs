const src=fs.existsSync('src/ShopCustomerPreview.tsx')||fs.existsSync('src/ShopPortalCatalog.tsx')?'src':'.';
const mark='lst-private-brand-cover-v1';
const candidates=['ShopCustomerPreview.tsx','ShopPortalCatalog.tsx'].map(n=>path.join(src,n)).filter(f=>fs.existsSync(f));
if(!candidates.length)throw Error('No se encontro la vista privada de la tienda. No se modifico nada.');
const sources={"ShopBrandCover.tsx": "import './shop-brand-cover.css';\nconst collectionPrefix='lst-collection:';\nconst collections=[\n  {id:'balmain',name:'Balmain Hair Couture',description:'El lujo elevado al cuidado capilar',photo:'balmain.jpg',match:/balmain/},\n  {id:'authentic',name:'Authentic Beauty Concept',description:'Belleza aut\u00e9ntica',photo:'authentic.jpg',match:/authentic|^abc$/},\n  {id:'blondme',name:'BLONDME',description:'Especialistas en rubios',photo:'blondme.jpg',match:/blond\\s*me/},\n  {id:'stmnt',name:'STMNT',description:'Cuidado y estilo masculino',photo:'stmnt.webp',match:/stmnt/},\n  {id:'revivre',name:'Revivre Exence',description:'Aromaterapia y bienestar capilar',photo:'revivre.webp',match:/revivre|exence|essence/},\n] as const;\nconst normal=(s:string)=>s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').trim().toLowerCase();\nexport function coverBrandMatches(actual:string,filter:string){\n if(!filter)return true;\n if(!filter.startsWith(collectionPre
const files=[];
function replaceOnce(s,a,b){if(s.split(a).length!==2)throw Error('No se reconoce la version: '+a.slice(0,100)+'. No se modifico nada.');return s.replace(a,b);}
for(const f of candidates){
 let s=fs.readFileSync(f,'utf8');
 if(s.includes(mark))continue;
 s="import ShopBrandCover,{coverBrandMatches,coverBrandTitle} from './ShopBrandCover'; // "+mark+"\n"+s;
 s=replaceOnce(s,'(!brand||p.brand===brand)','coverBrandMatches(p.brand,brand)');
 s=replaceOnce(s,"brand||'Todos los productos'","coverBrandTitle(brand)||'Todos los productos'");
 if(f.endsWith('ShopCustomerPreview.tsx')){
   s=replaceOnce(s,'const scrollBag=()=>','const selectCollection=(filter:string)=>{setBrand(filter);setBestOnly(false);setQuery(\'\');requestAnimationFrame(()=>start.current?.querySelector(\'.lst-cshop-toolbar\')?.scrollIntoView({behavior:\'smooth\',block:\'start\'}));};\n  const scrollBag=()=>');
   s=replaceOnce(s,'</header>\n    {!products.length?', '</header>\n    <ShopBrandCover onSelect={selectCollection}/>\n    {!products.length?');
 }else{
   s=replaceOnce(s,'const working=useRef(false),bag=useRef<HTMLElement>(null);','const working=useRef(false),bag=useRef<HTMLElement>(null),coverTools=useRef<HTMLDivElement>(null);');
   s=replaceOnce(s,'<div className="lst-portalshop-tools">','<div className="lst-portalshop-tools" ref={coverTools}>');
   s=replaceOnce(s,' {pending&&<div className="lst-portalshop-alert">',' {data.preview&&<ShopBrandCover onSelect={filter=>{setBrand(filter);setBestOnly(false);setQuery(\'\');requestAnimationFrame(()=>coverTools.current?.scrollIntoView({behavior:\'smooth\',block:\'start\'}));}}/>}\n {pending&&<div className="lst-portalshop-alert">');
 }
 files.push([f,Buffer.from(s)]);
}
for(const [n,s] of Object.entries(sources))files.push([path.join(src,n),Buffer.from(s)]);
for(const [n,s] of Object.entries(photos))files.push([path.join('public','shop-brand-cover',n),Buffer.from(s,'base64')]);
const fresh=files.filter(([f,b])=>!fs.existsSync(f)||!fs.readFileSync(f).equals(b));
if(!fresh.length){console.log('Portada privada ya instalada.');process.exit(0);}
for(const [f,b] of fresh){if(!candidates.includes(f)&&fs.existsSync(f))throw Error('Hay un archivo distinto en '+f+'. No se modifico nada.');}
let ts;try{ts=require('typescript');}catch{}
if(ts)for(const[f,b]of fresh.filter(([f])=>f.endsWith('.tsx'))){const ast=ts.createSourceFile(f,b.toString(),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);if(ast.parseDiagnostics.length)throw Error(ts.flattenDiagnosticMessageText(ast.parseDiagnostics[0].messageText,' '));}
const backup=fs.mkdtempSync('respaldo-portada-privada-'),before=new Map();
for(const [f] of fresh){if(fs.existsSync(f)){const old=fs.readFileSync(f);before.set(f,old);fs.writeFileSync(path.join(backup,path.basename(f)),old);}}
const done=[];
try{for(const[f,b]of fresh){fs.mkdirSync(path.dirname(f),{recursive:true});done.push(f);fs.writeFileSync(f,b);}}
catch(e){for(const f of done){if(before.has(f))fs.writeFileSync(f,before.get(f));else if(fs.existsSync(f))fs.unlinkSync(f);}throw e;}
console.log('Portada privada instalada. Balmain protagonista y Revivre incluido. No se ha abierto la tienda ni modificado el servidor. Respaldo: '+backup);