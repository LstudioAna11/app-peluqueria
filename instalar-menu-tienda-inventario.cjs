const fs=require('node:fs'),path=require('node:path');
const root=fs.existsSync('src/App.tsx')?'src':'.',app=path.join(root,'App.tsx'),admin=path.join(root,'AdminPanelView.tsx'),products=path.join(root,'Products.tsx');
if(![app,admin,products].every(f=>fs.existsSync(f)))throw Error('Abre la raiz del proyecto de citas.');
const files=[app,admin,products],orig=files.map(f=>fs.readFileSync(f,'utf8')),marker='lst-shop-separate-tab-v1';
if(orig.every(s=>s.includes(marker))){console.log('Inventario y Tienda online ya estan separados.');process.exit(0);}
if(orig.some(s=>s.includes(marker)))throw Error('Instalacion parcial. No se modifico nada.');
function swap(s,old,next){if(s.split(old).length!==2)throw Error('No se reconoce: '+old.slice(0,100)+'. No se modifico nada.');return s.replace(old,next);}
let a=orig[0],b=orig[1],c=orig[2];
const state=a.match(/const \[adminTab, setAdminTab\] = useState<[^>]+>\('agenda'\);/g);
if(!state||state.length!==1||!state[0].includes("'products'")||state[0].includes("'shop'"))throw Error('No se reconoce el menu de App. No se modifico nada.');
a=swap(a,state[0],state[0].replace("'products'","'products' | 'shop'"));
for(const name of ['adminTab','setAdminTab']){
 const re=new RegExp('^\\s*'+name+':[^\\n]*$', 'gm'),match=b.match(re);
 if(!match||match.length!==1||!match[0].includes('"products"'))throw Error('No se reconoce el tipo '+name+'. No se modifico nada.');
 b=swap(b,match[0],match[0].replace('"products"','"products" | "shop"'));
}
const rows=b.match(/^\s*\{adminTab === 'products' && [^\n]*\}$/gm);
if(!rows||rows.length!==1||!rows[0].includes('<ShopComingSoon admin />')||!rows[0].includes('<ProductInventory />'))throw Error('Instala primero LStudio Shop. No se modifico nada.');
const row=rows[0],shop=row.match(/<ShopComingSoon admin \/>|<ShopAdminPreview \/>|<ShopTestOrders \/>/g);
if(!shop||shop.length<1)throw Error('No se reconocen los paneles de tienda.');
const content=row.replace(/<ShopComingSoon admin \/>|<ShopAdminPreview \/>|<ShopTestOrders \/>|<ProductInventory \/>|<>|<\/>|\s/g,'');
if(content!=="{adminTab==='products'&&}")throw Error('El apartado Productos tiene contenido adicional no reconocido. No se modifico nada.');
const indent=row.match(/^\s*/)[0];
b=swap(b,row,indent+"{adminTab === 'products' && <ProductInventory />}\n"+indent+"{adminTab === 'shop' && <section aria-label=\"Tienda online\">{"+'/* Gestion de LStudio Shop */'+"}"+shop.join('')+"</section>}");
const prodTab="['products', 'Productos']";
if(b.split(prodTab).length!==3)throw Error('No se reconocen las dos versiones del menu.');
// Desktop: Inventario at the old location, followed by Tienda online.
const desktopIndex=b.lastIndexOf(prodTab);
b=b.slice(0,desktopIndex)+ "['products', 'Inventario'], ['shop', 'Tienda online']"+b.slice(desktopIndex+prodTab.length);
// Mobile: promote both options into the primary navigation, outside Mas opciones.
b=swap(b,prodTab+", ","");
b=swap(b,"!['agenda', 'clients', 'catalog', 'cash'].includes(adminTab)","!['agenda', 'clients', 'catalog', 'cash', 'products', 'shop'].includes(adminTab)");
b=swap(b,"products: 'Productos'","products: 'Inventario', shop: 'Tienda online'");
const mobileAnchor='<details style={{ backgroundColor: \'#322A25\', border: \'1px solid rgba(212, 175, 55, 0.25)\', borderRadius: \'9px\', padding: \'14px\' }}>';
const mobileStart=b.indexOf('<nav className="studio-mobile-nav"'),mobileEnd=b.indexOf('</nav>',mobileStart);
if(mobileStart<0||mobileEnd<0)throw Error('No se reconoce la navegacion movil.');
b=b.slice(0,mobileStart)+swap(b.slice(mobileStart,mobileEnd),mobileAnchor,"<div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>\n              {([['products','Inventario'],['shop','Tienda online']] as const).map(([tab,label])=><button type=\"button\" key={tab} aria-current={!promotionsOpen&&adminTab===tab?'page':undefined} onClick={()=>{setPromotionsOpen(false);setAdminTab(tab);}} style={{minHeight:48,padding:'12px 6px',backgroundColor:!promotionsOpen&&adminTab===tab?'#C49A58':'#3E342C',color:!promotionsOpen&&adminTab===tab?'#29231F':'#FFF8EE',border:'1px solid rgba(228,198,135,.45)',borderRadius:9,fontSize:14,fontWeight:'bold',cursor:'pointer'}}>{label}</button>)}\n            </div>"+"\n            "+mobileAnchor)+b.slice(mobileEnd);
c=swap(c,'<header className="lst-products-head"><h2>Productos</h2>','<header className="lst-products-head"><h2>Inventario</h2>');
const next=[a,b,c].map(s=>s+"\n// "+marker+"\n");
let ts;try{ts=require('typescript');}catch{}
if(ts)for(let i=0;i<files.length;i++){const f=ts.createSourceFile(files[i],next[i],ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);if(f.parseDiagnostics.length)throw Error(ts.flattenDiagnosticMessageText(f.parseDiagnostics[0].messageText,' '));}
const backup=fs.mkdtempSync('respaldo-menu-tienda-');for(const f of files)fs.copyFileSync(f,path.join(backup,path.basename(f)));
try{for(let i=0;i<files.length;i++)fs.writeFileSync(files[i],next[i]);}catch(e){for(const f of files)fs.copyFileSync(path.join(backup,path.basename(f)),f);throw e;}
console.log('Menu actualizado: Inventario y Tienda online separados. Respaldo: '+backup);
