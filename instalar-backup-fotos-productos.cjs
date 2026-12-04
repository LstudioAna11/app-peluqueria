const fs=require('fs');const path=require('path');
const changes={
 'src/studioApi.ts':[["call<T>('backup',{token,body:{includePhotos}})","call<T>('backup',{token,body:{includePhotos,includeProductPhotos:true}})"]],
 'src/AdminPanelView.tsx':[
 ["['service-images','client-photos'].includes(asset.bucket)","['service-images','client-photos','product-images'].includes(asset.bucket)"],
 ["asset.bucket==='service-images'?url.pathname.startsWith('/storage/v1/object/public/service-images/'):asset.bucket==='client-photos'&&url.pathname.startsWith('/storage/v1/object/sign/client-photos/')","asset.bucket==='service-images'?url.pathname.startsWith('/storage/v1/object/public/service-images/'):asset.bucket==='product-images'?url.pathname.startsWith('/storage/v1/object/public/product-images/'):asset.bucket==='client-photos'&&url.pathname.startsWith('/storage/v1/object/sign/client-photos/')"],
 ['Incluir fotos, logos y galerías privadas','Incluir fotos de servicios, productos, logos y galerías privadas'],
 ['La restauración automática todavía no está incluida.','La restauración automática todavía no está incluida. Conserva también una copia del código y la configuración técnica.'],
 ['  let total=0;const paths=new Set<string>();',"  if(document.snapshot.tables.studio_method_publications?.some(row=>Object.prototype.hasOwnProperty.call(row,'publish_hash')))throw new Error('La copia contiene una credencial METHOD. Actualiza el exportador.');\n  let total=0;const paths=new Set<string>();"]
 ]};
const pending=[];for(const [file,pairs] of Object.entries(changes)){let src=fs.readFileSync(file,'utf8'),out=src;for(const [a,b] of pairs){if(out.includes(b))continue;if(out.split(a).length!==2)throw Error('No se encuentra una referencia única en '+file+'. No se ha modificado ningún archivo.');out=out.replace(a,b);}if(src!==out)pending.push({file,src,out});}
if(!pending.length){console.log('Ya instalado.');process.exit(0)}
const backup='respaldo-backup-productos-'+Date.now();for(const {file,src} of pending){const dest=path.join(backup,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,src)}for(const {file,out} of pending)fs.writeFileSync(file,out);console.log('Backup de productos instalado. Respaldo: '+backup);