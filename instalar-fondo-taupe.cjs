const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
const files = ['src/PortalFeatures.tsx', 'src/StudioNewsAdmin.tsx'];
const marker = '/* lst-news-article-taupe-v3 */';
const endMarker = '/* fin lst-news-article-taupe-v3 */';
const css = `
      ${marker}
      .lst-news .lst-news-article,
      .lst-news .lst-news-portal .lst-news-article,
      .lst-news-admin .lst-news-preview .lst-news-article,
      .lst-news-admin .lst-news-client-preview .lst-news-article {
        background: #B8AA9E;
        color: #302720;
        border-color: #99836A;
      }
      .lst-news .lst-news-article .lst-news-cover,
      .lst-news .lst-news-portal .lst-news-article .lst-news-cover { background: #B8AA9E; }
      .lst-news .lst-news-article h3,
      .lst-news .lst-news-portal .lst-news-article h3,
      .lst-news-admin .lst-news-preview .lst-news-article h3 { color: #533B27; }
      .lst-news .lst-news-article small,
      .lst-news-admin .lst-news-preview .lst-news-article small,
      .lst-news-admin .lst-news-client-preview .lst-news-article small { color: #594B40; }
      .lst-news .lst-news-article .lst-news-lead { color: #302720; }
      .lst-news .lst-news-article .lst-news-body,
      .lst-news-admin .lst-news-client-preview .lst-news-article .lst-news-body { color: #302720; }
      ${endMarker}
`;
try {
  if (!fs.existsSync(path.join(root,'package.json'))) throw new Error('Ejecuta desde la carpeta que contiene package.json.');
  const changes = [];
  for (const relative of files) {
    const filename = path.join(root,relative);
    const original = fs.readFileSync(filename,'utf8');
    if (!original.includes('className="lst-news-article"')) throw new Error('Componente no reconocido: '+relative);
    const pos = original.indexOf('.lst-news-portal .lst-news-article h3');
    if (pos<0) throw new Error('Estilo no reconocido: '+relative);
    const start = original.lastIndexOf('<style>{`',pos);
    const end = original.indexOf('`}</style>',pos);
    if (start<0 || end<0 || original.indexOf('`}</style>',start)!==end) throw new Error('Bloque incompatible: '+relative);
    let style = original.slice(start,end);
    // Remove only the precisely delimited prior installers, preserving other rules.
    style = style.replace(/\/\* lst-news-article-(?:dark-v1|chocolate-v2) \*\/[\s\S]*?\.lst-news \.lst-news-article \.lst-news-body \{ color: #F3EBDD; \}/g,'');
    if (style.includes(marker)) {
      const a=style.indexOf(marker), b=style.indexOf(endMarker,a);
      if(b<0) throw new Error('Parche taupe incompleto: '+relative);
      style=style.slice(0,a)+style.slice(b+endMarker.length);
    }
    if (style.includes('/* lst-news-article-dark-v1 */') || style.includes('/* lst-news-article-chocolate-v2 */')) throw new Error('Parche anterior no reconocido: '+relative);
    if (original.includes(marker) && !original.includes(endMarker)) throw new Error('Parche incompleto: '+relative);
    // Appending at the end of the component CSS preserves unrelated styles.
    const updated = original.slice(0,start)+style.trimEnd()+css+original.slice(end);
    if (original.includes(marker) && !original.includes('/* lst-news-article-dark-v1 */') && !original.includes('/* lst-news-article-chocolate-v2 */') && original.includes(css.trim())) continue;
    if(updated!==original) changes.push({relative,filename,original,updated});
  }
  if (!changes.length) {console.log('El fondo taupe ya está instalado.'); process.exit(0);}
  const backup=path.join(root,'respaldo-taupe-avisos-'+Date.now());
  for(const c of changes){const dest=path.join(backup,c.relative);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,c.original);}
  const written=[];
  try {for(const c of changes){written.push(c);fs.writeFileSync(c.filename,c.updated);}} catch(e){for(const c of written)fs.writeFileSync(c.filename,c.original);throw e;}
  console.log('INSTALADO: fondo taupe, texto chocolate y títulos dorado envejecido.');
  console.log('Copia de seguridad: '+path.basename(backup));
  console.log('Ejecuta npm run build y revisa Preview.');
} catch(e){console.error('NO INSTALADO: '+e.message);process.exitCode=1;}