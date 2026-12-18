const fs=require("node:fs"),path=require("node:path");
async function main(){
 const root=fs.existsSync("src/ShopComingSoon.tsx")?"src":".",file=path.join(root,"ShopComingSoon.tsx"),css=path.join(root,"shop-coming-soon.css");
 const a=fs.readFileSync(file,"utf8"),b=fs.readFileSync(css,"utf8");
 const needle="{brand.files.map(path => <ProductPhoto key={path} path={path}/>)}",anchor="function BrandCard({ brand }: { brand: typeof brands[number] }) {";
 if(a.includes("lst-shop-campaign-v2")){console.log("La portada ya esta actualizada.");return;}
 if(a.split(needle).length!==2||a.split(anchor).length!==2||!b.includes(".lst-shop-brand-art img"))throw Error("Version de tienda no reconocida. No se modifico nada.");
 const urls={
 balmain:"https://www.hisopartyofficial.com/backend/web/uploads/images/202410/1/12518/cd0f8dbf955880c2b0561dbdd9dc7cc8.jpg",
 authentic:"https://images.squarespace-cdn.com/content/v1/5d52feb1aa6f990001929012/90017299-e563-4d35-af0b-c9b3009c2e69/ABC_Replenish_RL_25_001.jpg",
 blondme:"https://www.johnbeerens.com/cdn/shop/files/4067971081984_07.jpg?v=1738317501&width=2000",
 stmnt:"https://images.squarespace-cdn.com/content/v1/699edb4bb686904b236435ec/1772018517543-44V7DBCCX4JL2Z46JNK2/STMNT_STYLE_III.jpg"};
 const dir="public/shop-campaign";
 if(fs.existsSync(dir))throw Error("La carpeta de fotos ya existe. No se modifico nada.");
 const photos=await Promise.all(Object.entries(urls).map(async([name,url])=>{
   try{
     const res=await fetch(url,{signal:AbortSignal.timeout(10000)});
     if(!res.ok)throw Error("HTTP "+res.status);
     const data=Buffer.from(await res.arrayBuffer());
     const ext=data[0]===255&&data[1]===216?"jpg":data.toString("ascii",0,4)==="RIFF"&&data.toString("ascii",8,12)==="WEBP"?"webp":null;
     if(!ext||data.length>5000000||data.length<1000)throw Error("Imagen no valida");
     return {name,url,data,ext};
   }catch{return {name,url};}
 }));
 const map=Object.fromEntries(photos.map(p=>[p.name,p.data?"shop-campaign/"+p.name+"."+p.ext:p.url]));
 const next=a.replace(anchor,"const campaignPhotos = "+JSON.stringify(map)+";\n"+anchor+"\n  const [campaignFailed, setCampaignFailed] = useState(false);").replace(needle,'{campaignFailed ? brand.files.map(path => <ProductPhoto key={path} path={path}/>) : <img className="lst-shop-photo" src={campaignPhotos[brand.id].startsWith("https:") ? campaignPhotos[brand.id] : import.meta.env.BASE_URL + campaignPhotos[brand.id]} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setCampaignFailed(true)} />}')+"\n// lst-shop-campaign-v2\n";
 const styles=b+"\n/* lst-shop-campaign-v2 */\n.lst-shop-brand-art{padding:0!important;gap:0;aspect-ratio:4/3;min-height:0;overflow:hidden}.lst-shop-brand-art img.lst-shop-photo{display:block;width:100%;height:100%;max-height:none;object-fit:cover;object-position:center 60%;border-radius:0}\n";
 const backup=fs.mkdtempSync("respaldo-fotos-tienda-");
 fs.copyFileSync(file,path.join(backup,"ShopComingSoon.tsx"));fs.copyFileSync(css,path.join(backup,"shop-coming-soon.css"));
 try{fs.mkdirSync(dir);for(const p of photos)if(p.data)fs.writeFileSync(path.join(dir,p.name+"."+p.ext),p.data);fs.writeFileSync(file,next);fs.writeFileSync(css,styles);}
 catch(e){fs.copyFileSync(path.join(backup,"ShopComingSoon.tsx"),file);fs.copyFileSync(path.join(backup,"shop-coming-soon.css"),css);fs.rmSync(dir,{recursive:true,force:true});throw e;}
 console.log("Portada actualizada. Fotos guardadas: "+photos.filter(p=>p.data).length+"/4. Las restantes se muestran por enlace de campana si esta disponible. Pedidos cerrados.");
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
