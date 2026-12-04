// 360studio · Auditoría acumulada: limpieza reversible, sin cambios de datos.
const fs=require('node:fs'),path=require('node:path');
if(!fs.existsSync('package.json')||!fs.existsSync('src/CrmView.tsx'))throw Error('Ejecuta junto a package.json.');
const file='src/CrmView.tsx',original=fs.readFileSync(file,'utf8');let next=original;
const start='                <section className="crm-card crm-cash-statistics" aria-labelledby="crm-income-title">';
const end='                </section>\n';
const sections=[];let pos=0;
while((pos=original.indexOf(start,pos))!==-1){const finish=original.indexOf(end,pos+start.length);if(finish<0)throw Error('Panel económico no reconocido. No se modificó nada.');sections.push({start:pos,end:finish+end.length,body:original.slice(pos,finish+end.length)});pos=finish+end.length;}
if(sections.length>1){if(!sections.every(s=>s.body===sections[0].body))throw Error('Hay paneles económicos diferentes. Revisión manual necesaria. No se modificó nada.');for(const s of sections.slice(1).reverse())next=next.slice(0,s.start)+next.slice(s.end);}
const nested='src/src';const expected=['ClientExcelExport.tsx','MemoriesAdmin.tsx','MemoriesClient.tsx','memoriesApi.ts','memoryAdminPending.ts','useLiveAgenda.ts'];
const archiveFiles=[];
if(fs.existsSync(nested)){
 const entries=fs.readdirSync(nested,{withFileTypes:true});
 if(entries.some(e=>!e.isFile()||!expected.includes(e.name)))throw Error('src/src contiene otros archivos. No se modificó nada.');
 function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const p=path.join(dir,e.name);return p===nested?[]:e.isDirectory()?walk(p):[p]});}
 // Refuse to archive when a direct import or a dynamic glob could use the folder.
 for(const f of walk('src').filter(f=>/\.(tsx?|jsx?|mjs|cjs)$/.test(f))){const s=fs.readFileSync(f,'utf8');if(/(?:["'`])(?:[^"'`\n]*\/)?src\/(?:ClientExcelExport|MemoriesAdmin|MemoriesClient|memoriesApi|memoryAdminPending|useLiveAgenda)(?:\.[a-z]+)?["'`]|import\.meta\.glob\s*\(/.test(s))throw Error('Posible referencia a src/src en '+f+'. No se modificó nada.');}
 for(const e of entries){if(e.name!=='useLiveAgenda.ts'&&!fs.existsSync(path.join('src',e.name)))throw Error('Falta el componente activo '+e.name+'. No se modificó nada.');archiveFiles.push(path.join(nested,e.name));}
 if(archiveFiles.some(f=>path.basename(f)==='useLiveAgenda.ts')&&!/function useLiveAgenda\(/.test(fs.readFileSync('src/App.tsx','utf8')))throw Error('No se encontró la agenda activa. No se modificó nada.');
}
if(next===original&&!archiveFiles.length){console.log('ESTABILIDAD FINAL: no se necesitan cambios.');process.exit(0);}
const backup=path.join('respaldo-estabilidad-final-'+Date.now());fs.mkdirSync(backup,{recursive:true});
if(next!==original)fs.writeFileSync(path.join(backup,'CrmView.tsx.bak'),original);
const moved=[];
try{for(const f of archiveFiles){const dest=path.join(backup,path.basename(f)+'.bak');fs.renameSync(f,dest);moved.push([f,dest]);}if(next!==original)fs.writeFileSync(file,next);}
catch(e){if(next!==original)fs.writeFileSync(file,original);for(const [f,dest] of moved.reverse())fs.renameSync(dest,f);throw e;}
console.log('ESTABILIDAD FINAL: '+Math.max(0,sections.length-1)+' paneles duplicados retirados; '+moved.length+' archivos antiguos archivados. Respaldo: '+backup);