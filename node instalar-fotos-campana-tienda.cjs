if(!root)throw Error('Primero instala la portada LStudio Shop. Abre la raiz del proyecto de citas.');
const component=path.join(root,'ShopComingSoon.tsx'),css=path.join(root,'shop-coming-soon.css');
if(!fs.existsSync(css)||!fs.existsSync('public'))throw Error('No se encuentra la portada instalada.');
const a=fs.readFileSync(component,'utf8'),b=fs.readFileSync(css,'utf8');
const marker='lst-shop-campaign-v2',dir=path.join('public','shop-campaign');
const assets={"balmain.webp": "UklGRlAwAQBXRUJQVlA4IEQwAQCwVQWdASroA+gDPlUmkEajoaWpo3LKuTAKiWVCh2mc9K0wp8Ti/i2XPSL+K/93omz+/qjevNYJAXSUMGT5W3CPn9/rcw3iX+3/0/9R3jsj/Uf6H+p9Unkfy3+c/kP2j8Sn+r6Zvb/3z/w+bt0F/yv8X/pv/V/rPmV/1vXH/Rf9n/8fz/+hD9Zv+z/jf9L8Nf/N+2nv3/uv/i/Lz4K/0j/T//P/Y+8N/0v/P/wPez/bv9r/6f9r/svkE/pP96/6f5//Ob/8/Zr/0f/p9hb+pf6z/6eu9/9f9r/v///9Lv9h/4/7c/8H5EP6f/lf/p/o/3/+QD/8+11/AP/Z6gHpD+E/+T/eflN8Gvjf26/Ln0n/H/tf9L/fv3J/zH/v+IqyH/6vQ/+Z/l79p/i/3V/yfwL/1PJH86/kv+n/lPyd+Rf8j/nP+P/uX7rf5X5Ffw//F40ez/7//4f7r2DvZL63/uv77/pv/Z/pvff+6/7v+x/dX4F/cv9B/zvzl/yv2C/0r+vf7H/GfvX/nP///9fip/7Hlf/iv+J/5v9v8A383/t//N/xX5a/TT/hf+v/Z/7/93ve1+b/6j/y/6r4Df5l/af+n/j/9J/+P3////31///3gfuR///dU/b///lCl1bLq7fcq4PFR2EqTMkLm4gsKfvxKv5CecA/kq1PL2lWyzqcwGTFxyd12M3ZOPMKXd2pJQbdRkJaPAqBocxG0aJSQ7jnUPrnLZvQnvyCQ1o6YJm8sXlb0kRUj7rd2FaGVaiL/RfI/vqBwXf1ddn9CpUUDuj6e5nEh6WjBscbX7FqXaR7hmULFUdzVeFSbtRv0gMGNLbdz9vUWyGd1iEZOoQRBttSMmQVxl8tNuVyEIFhXFxfhBIX/NFYUHTegWOZSWXwm/WpSxhQtDq/w1XInluP4OB9iXZtBVkXV62nXOJRax4LDprsc
if(a.includes(marker)&&b.includes(marker)){
 if(Object.keys(assets).every(name=>fs.existsSync(path.join(dir,name)))){console.log('Las fotos de campana ya estan instaladas.');process.exit(0);}
 throw Error('Instalacion anterior incompleta. No se modifico nada.');
}
if(a.includes(marker)||b.includes(marker)||fs.existsSync(dir))throw Error('Se encontro una instalacion parcial. No se modifico nada.');
const old='{brand.files.map(path => <ProductPhoto key={path} path={path}/>)}';
if(a.split(old).length!==2||!b.includes('.lst-shop-brand-art img'))throw Error('No se reconoce la version de la portada. No se modifico nada.');
let updated=a.replace(old,'<img className="lst-shop-photo" src={import.meta.env.BASE_URL + "shop-campaign/" + brand.id + ".webp"} alt="" decoding="async" loading="lazy" />')+'\n// '+marker+'\n';
updated=updated.replace(/\nconst base =[^\n]*\n/,'\n').replace(/\nfunction ProductPhoto\([\s\S]*?\n}\n(?=\nfunction BrandCard)/,'\n').replace('useId, useRef, useState','useId, useRef');
const style=b+'\n/* '+marker+' */\n.lst-shop-brand-art{padding:0!important;gap:0;aspect-ratio:4/3;min-height:0;overflow:hidden;}\n.lst-shop-brand-art img.lst-shop-photo{display:block;width:100%;height:100%;max-height:none;object-fit:cover;object-position:center 55%;border-radius:0;}\n.lst-shop-balmain .lst-shop-brand-art img.lst-shop-photo{object-position:center 60%;}\n.lst-shop-authentic .lst-shop-brand-art img.lst-shop-photo{object-position:center 62%;}\n.lst-shop-blondme .lst-shop-brand-art img.lst-shop-photo{object-position:center 60%;}\n.lst-shop-stmnt .lst-shop-brand-art img.lst-shop-photo{object-position:center 65%;}\n';
let ts;try{ts=require('typescript');}catch{}
if(ts){const f=ts.createSourceFile(component,updated,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 if(f.parseDiagnostics.length)throw Error(ts.flattenDiagnosticMessageText(f.parseDiagnostics[0].messageText,' '));}
const backup=fs.mkdtempSync('respaldo-fotos-tienda-');
fs.copyFileSync(component,path.join(backup,'ShopComingSoon.tsx'));fs.copyFileSync(css,path.join(backup,'shop-coming-soon.css'));
try{
 fs.mkdirSync(dir);
 for(const [name,base64] of Object.entries(assets)){
  const image=Buffer.from(base64,'base64');
  if(image.toString('ascii',0,4)!=='RIFF'||image.toString('ascii',8,12)!=='WEBP')throw Error('Imagen invalida: '+name);
  fs.writeFileSync(path.join(dir,name),image,{flag:'wx'});
 }
 fs.writeFileSync(component,updated);fs.writeFileSync(css,style);
}catch(error){
 fs.copyFileSync(path.join(backup,'ShopComingSoon.tsx'),component);
 fs.copyFileSync(path.join(backup,'shop-coming-soon.css'),css);
 if(fs.existsSync(dir))fs.rmSync(dir,{recursive:true});
 throw error;
}
console.log('Las cuatro fotos de campana estan instaladas. La tienda sigue cerrada. Respaldo: '+backup);