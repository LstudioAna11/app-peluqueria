// L'Studio 360studio — revocación del acceso y archivo de parches antiguos.
const fs=require('fs'), path=require('path');
if(!fs.existsSync('package.json')||!fs.existsSync('src/App.tsx'))throw Error('Ejecuta desde la raíz del proyecto.');
const apiPath='src/studioApi.ts',appPath='src/App.tsx';
const originals=new Map([[apiPath,fs.readFileSync(apiPath,'utf8')],[appPath,fs.readFileSync(appPath,'utf8')]]);
let api=originals.get(apiPath),app=originals.get(appPath);
function replaceOnce(s,from,to){if(s.split(from).length!==2)throw Error('No se ha cambiado nada: no coincide el código esperado. '+from.slice(0,100));return s.replace(from,to);}
if(!api.includes('// lst-server-logout-v1')){
 api=replaceOnce(api,'export type SyncSection =',`// lst-server-logout-v1: revoke the current token, never another session.
export async function revokeCurrentSession(token:string):Promise<void>{
  if(!serverConfigured||!navigator.onLine)throw new Error('Sin conexión al servidor.');
  const controller=new AbortController();
  const timer=window.setTimeout(()=>controller.abort(),8000);
  try{
    const response=await fetch(EDGE_FUNCTION_URL+'/logout',{
      method:'POST',headers:{'Content-Type':'application/json',apikey:SUPABASE_ANON_KEY,Authorization:'Bearer '+token},
      body:'{}',cache:'no-store',signal:controller.signal,
    });
    if(response.status===401)return;
    if(!response.ok)throw new Error('El servidor no ha confirmado la revocación.');
    const result=await response.json();
    if(result?.ok!==true)throw new Error('El servidor no ha confirmado la revocación.');
  }finally{window.clearTimeout(timer);}
}

export type SyncSection =`);
}
if(!app.includes('// lst-server-logout-v1')){
 const start='  const handleLogout = async () => {';
 const end='\n\n  const handleDeleteAppointment =';
 if(app.split(start).length!==2)throw Error('No se ha cambiado nada: salida no reconocida.');
 const index=app.indexOf(start), finish=app.indexOf(end,index);
 if(finish<0)throw Error('No se ha cambiado nada: límite de salida no reconocido.');
 const old=app.slice(index,finish);
 if(!old.includes('await flushPrivateCache()')||!old.includes('clearStudioSession();')||!old.includes('window.location.reload();'))throw Error('No se ha cambiado nada: salida diferente.');
 let updated=replaceOnce(old,start,`  // lst-server-logout-v1: flush first, revoke only the current session, then lock local data.
  const logoutBusyRef=useRef(false);
  const handleLogout = async () => {`);
 updated=replaceOnce(updated,'    try { await flushPrivateCache(); }',`    if(logoutBusyRef.current)return;
    logoutBusyRef.current=true;
    try {
    const token=studioApi.currentToken();
    try { await flushPrivateCache(); }`);
 updated=replaceOnce(updated,'    setSelectedVoucherId(null);',`    if(studioApi.currentToken()!==token){alert('La sesión ha cambiado. Vuelve a intentarlo.');return;}
    if(token&&studioApi.serverConfigured){
      try{await studioApi.revokeCurrentSession(token);}
      catch{
        if(!window.confirm('No se ha podido confirmar el cierre en el servidor. ¿Salir de este dispositivo de todos modos? La sesión del servidor podría seguir vigente hasta caducar.'))return;
      }
    }
    if(studioApi.currentToken()!==token){alert('La sesión ha cambiado. Vuelve a intentarlo.');return;}
    setSelectedVoucherId(null);`);
 updated=replaceOnce(updated,'    window.location.reload();\n  };','    window.location.reload();\n    } finally { logoutBusyRef.current=false; }\n  };');
 app=app.slice(0,index)+updated+app.slice(finish);
}
const names=['adn-capilar-bolt.patch.tsx','adn-completo-bolt.patch.tsx','adn-correccion-porcentaje.patch.tsx','adn-desplegables-portal.patch.tsx','resumen-reserva.tsx'];
const candidates=names.map(n=>path.join('src',n)).filter(f=>fs.existsSync(f));
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);}
const other=walk('src').filter(f=>/\.(tsx?|jsx?|mjs|cjs)$/.test(f)&&!candidates.includes(f));
for(const f of candidates){if(!/^--- a\/src\/[^\r\n]+\r?\n\+\+\+ b\/src\/[^\r\n]+\r?\n@@/.test(fs.readFileSync(f,'utf8')))throw Error('No se ha cambiado nada: '+f+' no es un parche antiguo.');const stem=path.basename(f,'.tsx');for(const o of other)if(fs.readFileSync(o,'utf8').includes(stem))throw Error('No se ha cambiado nada: posible referencia a '+f+' en '+o);}
const updates=[[apiPath,api],[appPath,app]].filter(([f,s])=>s!==originals.get(f));
if(!updates.length&&!candidates.length){console.log('SEGURIDAD FINAL: ya instalada.');process.exit(0);}
const backup=path.join('respaldo-seguridad-final-'+Date.now());fs.mkdirSync(backup,{recursive:true});
for(const [f] of updates)fs.copyFileSync(f,path.join(backup,path.basename(f)+'.bak'));
const moved=[];
try{for(const [f,s] of updates)fs.writeFileSync(f,s);for(const f of candidates){const to=path.join(backup,path.basename(f,'.tsx')+'.diff');fs.renameSync(f,to);moved.push([f,to]);}}
catch(e){for(const [f,to] of moved.reverse())fs.renameSync(to,f);for(const [f] of updates)fs.writeFileSync(f,originals.get(f));throw e;}
console.log('SEGURIDAD FINAL CORRECTA: '+updates.length+' archivos actualizados, '+moved.length+' parches archivados. Respaldo: '+backup);