// L'Studio 360studio: archivar únicamente parches antiguos, sin modificar código activo.
const fs = require('fs');
const path = require('path');
const files = ['adn-capilar-bolt.patch.tsx','adn-completo-bolt.patch.tsx','adn-correccion-porcentaje.patch.tsx','adn-desplegables-portal.patch.tsx','resumen-reserva.tsx'];
if (!fs.existsSync('package.json') || !fs.existsSync('src/App.tsx')) throw Error('Ejecuta desde la raiz del proyecto.');
const walk = dir => fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
const candidates = files.filter(f=>fs.existsSync(path.join('src',f)));
if (!candidates.length) {console.log('Limpieza ya realizada.');process.exit(0);}
const other = walk('src').filter(f=>/\.(tsx?|jsx?|mjs|cjs)$/.test(f)&&!candidates.some(n=>f===path.join('src',n)));
for (const name of candidates) {
 const source = path.join('src',name);
 if (!/^--- a\/src\/[^\r\n]+\r?\n\+\+\+ b\/src\/[^\r\n]+\r?\n@@/.test(fs.readFileSync(source,'utf8'))) throw Error('No se ha cambiado nada: '+name+' no parece un parche antiguo.');
 const stem = name.replace(/\.tsx$/,'');
 for (const f of other) if (fs.readFileSync(f,'utf8').includes(stem)) throw Error('No se ha cambiado nada: posible referencia a '+name+' en '+f);
}
const archive = path.join('archivo-parches-360studio',String(Date.now()));
fs.mkdirSync(archive,{recursive:true});
const moved=[];
try {for(const name of candidates){const from=path.join('src',name),to=path.join(archive,name.replace(/\.tsx$/,'.diff'));fs.renameSync(from,to);moved.push([from,to]);}}
catch(e){for(const [from,to] of moved.reverse())fs.renameSync(to,from);throw e;}
console.log('LIMPIEZA CORRECTA: '+moved.length+' parches archivados en '+archive+'. No se ha modificado ningun componente.');