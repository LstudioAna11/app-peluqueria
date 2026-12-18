const fs=require('node:fs'),path=require('node:path');
const root=fs.existsSync('src/App.tsx')?'src':'.';
const files=['App.tsx','ShopComingSoon.tsx'].map(f=>path.join(root,f));
if(!files.every(f=>fs.existsSync(f)))throw Error('Abre el proyecto de LStudio Ana con la tienda instalada.');
const orig=files.map(f=>fs.readFileSync(f,'utf8')), marker='lst-shop-portal-nav-v1';
if(orig.every(s=>s.includes(marker))){console.log('El icono Tienda online ya esta instalado.');process.exit(0);}
if(orig.some(s=>s.includes(marker)))throw Error('Instalacion parcial. No se modifico nada.');
function swap(s,old,next){if(s.split(old).length!==2)throw Error('No se reconoce: '+old.slice(0,100)+'. No se modifico nada.');return s.replace(old,next);}
let [a,b]=orig;
const imports=a.match(/^import \{[^\n]+\} from 'lucide-react';$/gm);
if(!imports||imports.length!==1||!imports[0].includes('Bell,'))throw Error('No se reconoce la importacion de iconos.');
if(!/\bShoppingBag\b/.test(imports[0]))a=swap(a,imports[0],imports[0].replace('{','{ ShoppingBag,'));
const hook='const [pushPanelOpen, setPushPanelOpen] = useState(false);';
a=swap(a,hook,hook+'\n  const clientShopDialogRef = useRef<HTMLDialogElement>(null);');
const alert=a.match(/<button type="button" aria-label=\{t\('navAlerts'\)\} aria-expanded=\{pushPanelOpen\} onClick=\{\(\) => \{ setPushPanelOpen\(true\); setPushError\(null\); setPushTestResult\(null\); void refreshPushStatus\(\); \}\}>\s*<Bell size=\{20\} strokeWidth=\{1\.7\} aria-hidden="true" \/><span>\{t\('navAlerts'\)\}<\/span>\s*<\/button>/g);
if(!alert||alert.length!==1)throw Error('No se reconoce el icono Avisos. No se modifico nada.');
const labels="({es:'Tienda online',en:'Shop',fr:'Boutique',it:'Negozio',pt:'Loja online',de:'Shop',nl:'Webshop',pl:'Sklep',cs:'Obchod',nb:'Butikk',sv:'Butik',ar:'المتجر'} as Record<string,string>)[currentLang] || 'Tienda online'";
const shop='<button type="button" aria-haspopup="dialog" aria-label={'+labels+'} onClick={() => clientShopDialogRef.current?.showModal()}>\n            <ShoppingBag size={20} strokeWidth={1.7} aria-hidden="true" /><span style={{whiteSpace:"normal",lineHeight:1.15,textAlign:"center"}}>{'+labels+'}</span>\n          </button>';
a=swap(a,alert[0],shop);
const navEnd='</nav>\n      )}\n\n      {repeatPortalNotice';
a=swap(a,navEnd,'</nav>\n      )}\n      {!["clientPin","clientRegistration","adminLogin","adminPanel"].includes(currentScreen) && <ShopComingSoon dialogRef={clientShopDialogRef} />}\n\n      {repeatPortalNotice');
const homeAnchor=a.match(/(<AppointmentCountdown visits=\{clientCountdownAppointments\}[^\n]*\/>\s*)<ShopComingSoon \/>/g);
if(!homeAnchor||homeAnchor.length!==1)throw Error('No se reconoce el acceso a la tienda en Inicio.');
const homeAlert=alert[0].replace('aria-expanded={pushPanelOpen}', 'aria-expanded={pushPanelOpen} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,minHeight:44,width:"100%",padding:"10px 14px",border:"1px solid rgba(212,175,55,.45)",borderRadius:10,background:"#221D19",color:"#E4C687",fontSize:14,cursor:"pointer"}}');
a=swap(a,homeAnchor[0],homeAnchor[0].replace('<ShopComingSoon />',homeAlert));
b=swap(b,'export default function ShopComingSoon({ admin = false }: { admin?: boolean }) {','export default function ShopComingSoon({ admin = false, dialogRef }: { admin?: boolean; dialogRef?: React.RefObject<HTMLDialogElement | null> }) {');
b=swap(b,'const dialog = useRef<HTMLDialogElement>(null);','const ownDialog = useRef<HTMLDialogElement>(null);\n  const dialog = dialogRef ?? ownDialog;');
b=swap(b,'return <section className={\'lst-shop-entry\' + (admin ? \' lst-shop-entry-admin\' : \'\')} aria-label="L’Studio Shop">','const Wrapper = dialogRef ? "div" : "section";\n  return <Wrapper className={dialogRef ? undefined : "lst-shop-entry" + (admin ? " lst-shop-entry-admin" : "")} aria-label={dialogRef ? undefined : "L’Studio Shop"}>\n    {!dialogRef && <>');
b=swap(b,'    <dialog ref={dialog} className="lst-shop-dialog"','    </>}\n    <dialog ref={dialog} className="lst-shop-dialog"');
b=swap(b,'    </dialog>\n  </section>;','    </dialog>\n  </Wrapper>;');
const next=[a,b].map(s=>s+'\n// '+marker+'\n');
let ts;try{ts=require('typescript');}catch{}
if(ts)for(let i=0;i<files.length;i++){const f=ts.createSourceFile(files[i],next[i],ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);if(f.parseDiagnostics.length)throw Error(ts.flattenDiagnosticMessageText(f.parseDiagnostics[0].messageText,' '));}
const backup=fs.mkdtempSync('respaldo-icono-tienda-');for(const f of files)fs.copyFileSync(f,path.join(backup,path.basename(f)));
try{for(let i=0;i<files.length;i++)fs.writeFileSync(files[i],next[i]);}catch(e){for(const f of files)fs.copyFileSync(path.join(backup,path.basename(f)),f);throw e;}
console.log('Tienda online en la barra inferior. Avisos en Inicio. Bonos y tienda cerrada sin cambios. Respaldo: '+backup);
