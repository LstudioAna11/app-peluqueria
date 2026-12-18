const fs=require('node:fs'),path=require('node:path');
const root=fs.existsSync('src/ShopAdminPreview.tsx')?'src':'.';
const files=['ShopAdminPreview.tsx','shopSettingsApi.ts'].map(f=>path.join(root,f));
if(!files.every(f=>fs.existsSync(f)))throw Error('Instala primero el catalogo privado y la seleccion de tienda.');
const orig=files.map(f=>fs.readFileSync(f,'utf8')),marker='lst-shop-best-sellers-v1';
if(orig.every(s=>s.includes(marker))){console.log('Best Sellers ya instalado.');process.exit(0);}
if(orig.some(s=>s.includes(marker)))throw Error('Instalacion parcial. No se modifico nada.');
function swap(s,old,next){if(s.split(old).length!==2)throw Error('No se reconoce: '+old.slice(0,100)+'. No se modifico nada.');return s.replace(old,next);}
let [a,b]=orig;
a=swap(a,'RefreshCw, Eye, EyeOff','RefreshCw, Eye, EyeOff, Star');
a=swap(a,"useState<'all'|'ready'|'preview'>('all')","useState<'all'|'ready'|'preview'|'best'>('all')");
a=swap(a,'const [hidden,setHidden]=useState<Set<string>>(new Set());','const [hidden,setHidden]=useState<Set<string>>(new Set());\n  const [best,setBest]=useState<string[]>([]);');
a=swap(a,'setSettings(config);','setSettings(config);setBest(config.bestSellerIds);');
a=swap(a,'const shown=selectedIds.length;','const shown=selectedIds.length;\n  const bestIds=best.filter(id=>selectedIds.includes(id));\n  const bestProducts=bestIds.map(id=>products.find(p=>p.id===id)).filter((p):p is Product=>!!p);');
a=swap(a,'const dirty=!!settings&&JSON.stringify(selectedIds)!==JSON.stringify([...settings.visibleProductIds].sort());','const dirty=!!settings&&(JSON.stringify(selectedIds)!==JSON.stringify([...settings.visibleProductIds].sort())||JSON.stringify(bestIds)!==JSON.stringify(settings.bestSellerIds));');
a=swap(a,'saveShopSettings(token,settings.revision,selectedIds)','saveShopSettings(token,settings.revision,selectedIds,bestIds)');
a=swap(a,'JSON.stringify([...updated.visibleProductIds].sort())!==JSON.stringify(selectedIds)','JSON.stringify([...updated.visibleProductIds].sort())!==JSON.stringify(selectedIds)||JSON.stringify(updated.bestSellerIds)!==JSON.stringify(bestIds)');
a=swap(a,'setSettings(updated);setSelectionStatus','setSettings(updated);setBest(updated.bestSellerIds);setSelectionStatus');
a=swap(a,'setHidden(new Set(products.map(p=>p.id)));','setHidden(new Set(products.map(p=>p.id)));setBest([]);');
const filter=a.match(/^  const filtered=products\.filter\([^\n]*\);$/gm);
if(!filter||filter.length!==1||!filter[0].includes("filter==='ready'"))throw Error('No se reconoce el filtro de catalogo.');
a=swap(a,filter[0],filter[0].replace('const filtered=products.filter(p=>','const filtered=products.filter(p=>(filter!==\'best\'||bestIds.includes(p.id))&&').replace("filter==='all'||","filter==='all'||filter==='best'||"));
a=swap(a,'function toggle(p:Product) {','function toggleBest(p:Product){\n    if(saving||!settings||!visible(p,hidden))return;\n    setBest(current=>current.includes(p.id)?current.filter(id=>id!==p.id):current.filter(id=>selectedIds.includes(id)).length<12?[...current.filter(id=>selectedIds.includes(id)),p.id]:current);\n    setSelectionStatus(\'\');\n  }\n  function toggle(p:Product) {');
a=swap(a,'if(!hasPrice(p)||saving||!settings)return;','if(!hasPrice(p)||saving||!settings)return;\n    if(visible(p,hidden))setBest(current=>current.filter(id=>id!==p.id));');
a=swap(a,'<option value="preview">Seleccionados para tienda</option>','<option value="preview">Seleccionados para tienda</option><option value="best">Best Sellers</option>');
const section = `<section aria-label="Best Sellers" style={{border:'1px solid #9a7a48',borderRadius:12,padding:14,margin:'12px 0',background:'#2b241e'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}><div><h3 style={{color:'#E4C687',margin:'0 0 4px',fontSize:22,fontFamily:'Georgia,serif',fontWeight:400}}>Best Sellers</h3><p style={{margin:0,color:'#D6CBB8',fontSize:13}}>Los favoritos del Studio · {bestIds.length}/12 seleccionados</p></div><button type="button" className="lst-shop-preview-button" onClick={()=>{setFilter('best');setBrand('');setQuery('');}}>Ver selección</button></div>
        {bestProducts.length===0?<p style={{color:'#D6CBB8',fontSize:13}}>Marca la estrella en los productos visibles que quieras destacar. Se guardarán junto con la selección de tienda.</p>:<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))',gap:10,marginTop:12}}>{bestProducts.map(p=><article key={p.id} style={{padding:9,border:'1px solid #6f5b42',borderRadius:9,minWidth:0,background:'#211c18'}}><div style={{height:112,display:'grid',placeItems:'center',background:'#f4ede3',borderRadius:6,overflow:'hidden'}}>{p.imageUrl?<img src={p.imageUrl} alt="" loading="lazy" decoding="async" style={{width:'100%',height:'100%',objectFit:'contain'}}/>:<Package size={28} color="#6f5b42"/>}</div><p style={{margin:'8px 0 2px',fontSize:11,color:'#D6CBB8'}}>{p.brand}</p><strong style={{display:'block',fontSize:13,overflowWrap:'anywhere'}}>{p.name}</strong><p style={{color:'#E4C687',margin:'5px 0',fontSize:14}}>{eur(p.price_cents)}</p><button type="button" className="lst-shop-preview-button" disabled={saving} onClick={()=>toggleBest(p)} aria-label={'Quitar de Best Sellers: '+p.name}>Quitar</button></article>)}</div>}
        <p style={{margin:'10px 0 0',color:'#D6CBB8',fontSize:12}}>Vista previa privada. Los destacados no se publicarán hasta la apertura.</p>
      </section>`;
a=swap(a,'<nav className="lst-shop-preview-brands"',''+section+'\n      <nav className="lst-shop-preview-brands"');
const button='<button type="button" className="lst-shop-preview-visibility" aria-pressed={bestIds.includes(p.id)} disabled={saving||!settings||!visible(p,hidden)||(!bestIds.includes(p.id)&&bestIds.length>=12)} onClick={()=>toggleBest(p)} style={bestIds.includes(p.id)?{color:"#E4C687",borderColor:"#C49A58",background:"#3d2e1d"}:undefined}><Star size={16} fill={bestIds.includes(p.id)?"currentColor":"none"}/>{bestIds.includes(p.id)?"Best Seller":!visible(p,hidden)?"Haz visible primero":"Marcar Best Seller"}</button>';
const vis=a.match(/\{hasPrice\(p\)&&<button type="button" className="lst-shop-preview-visibility"[^\n]*\}/g);
if(!vis||vis.length!==1)throw Error('No se reconoce el boton de visibilidad.');
a=swap(a,vis[0],vis[0]+'\n            '+button);
b=swap(b,'visibleProductIds: string[]; revision','visibleProductIds: string[]; bestSellerIds: string[]; revision');
b=swap(b,'    return result;','    if(!Array.isArray(result.bestSellerIds)||result.bestSellerIds.length>12||!result.bestSellerIds.every((id:unknown)=>typeof id==="string"&&uuid.test(id)&&result.visibleProductIds.includes(id)))throw Error("La configuracion Best Sellers no esta disponible. Actualiza el catalogo.");\n    return result;');
b=swap(b,'visibleProductIds:string[])=>request(token,{operation:\'save\',expectedRevision,visibleProductIds})','visibleProductIds:string[],bestSellerIds:string[])=>request(token,{operation:\'save\',expectedRevision,visibleProductIds,bestSellerIds})');
const next=[a,b].map(s=>s+'\n// '+marker+'\n');
let ts;try{ts=require('typescript');}catch{}
if(ts)for(let i=0;i<files.length;i++){const f=ts.createSourceFile(files[i],next[i],ts.ScriptTarget.Latest,true,i===0?ts.ScriptKind.TSX:ts.ScriptKind.TS);if(f.parseDiagnostics.length)throw Error(ts.flattenDiagnosticMessageText(f.parseDiagnostics[0].messageText,' '));}
const backup=fs.mkdtempSync('respaldo-best-sellers-');for(const f of files)fs.copyFileSync(f,path.join(backup,path.basename(f)));
try{for(let i=0;i<files.length;i++)fs.writeFileSync(files[i],next[i]);}catch(e){for(const f of files)fs.copyFileSync(path.join(backup,path.basename(f)),f);throw e;}
console.log('Best Sellers instalado. Seleccion privada, tienda cerrada. Respaldo: '+backup);
