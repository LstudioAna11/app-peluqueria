const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
const files = ['src/PortalFeatures.tsx', 'src/StudioNewsAdmin.tsx'];
const previousMarker = '/* lst-news-article-dark-v1 */';
const marker = '/* lst-news-article-chocolate-v2 */';
const css = `
      ${marker}
      .lst-news .lst-news-article,
      .lst-news .lst-news-portal .lst-news-article {
        background: #4B3026;
        color: #F3EBDD;
        border-color: #B68B58;
      }
      .lst-news .lst-news-article .lst-news-cover,
      .lst-news .lst-news-portal .lst-news-article .lst-news-cover {
        background: #4B3026;
      }
      .lst-news .lst-news-article h3,
      .lst-news .lst-news-portal .lst-news-article h3 { color: #F0CE91; }
      .lst-news .lst-news-article small { color: #E7C99A; }
      .lst-news .lst-news-article .lst-news-lead { color: #F0DCC2; }
      .lst-news .lst-news-article .lst-news-body { color: #F3EBDD; }
`;
try {
  if (!fs.existsSync(path.join(root, 'package.json'))) throw new Error('Ejecuta el instalador junto a package.json en el proyecto L’Studio Ana.');
  const changes = [];
  for (const relative of files) {
    const filename = path.join(root, relative);
    const original = fs.readFileSync(filename, 'utf8');
    if (original.includes(marker)) continue;
    if (!original.includes('className="lst-news-article"')) throw new Error('No se reconoce el componente en ' + relative);
    const needle = '.lst-news-portal .lst-news-article h3';
    const pos = original.indexOf(needle);
    if (pos < 0) throw new Error('No se reconoce el estilo en ' + relative);
    const styleStart = original.lastIndexOf('<style>{`', pos);
    const styleEnd = original.indexOf('`}</style>', pos);
    if (styleStart < 0 || styleEnd < 0 || original.indexOf('`}</style>', styleStart) !== styleEnd) throw new Error('Bloque de estilo incompatible en ' + relative);
    let updated;
    if (original.includes(previousMarker)) {
      const previousStart = original.indexOf(previousMarker);
      if (previousStart < styleStart || previousStart > styleEnd || !original.slice(previousStart, styleEnd).includes('.lst-news .lst-news-article .lst-news-body { color: #F3EBDD; }')) throw new Error('No se reconoce el parche anterior en ' + relative);
      const previousEnd = original.indexOf('.lst-news .lst-news-article .lst-news-body { color: #F3EBDD; }', previousStart) + '.lst-news .lst-news-article .lst-news-body { color: #F3EBDD; }'.length;
      updated = original.slice(0, previousStart) + css + original.slice(previousEnd);
    } else {
      updated = original.slice(0, styleEnd) + css + original.slice(styleEnd);
    }
    changes.push({relative, filename, original, updated});
  }
  if (!changes.length) { console.log('El fondo chocolate de novedades ya está instalado.'); process.exit(0); }
  const backup = path.join(root, 'respaldo-chocolate-avisos-' + Date.now());
  for (const c of changes) {
    const dest = path.join(backup, c.relative);
    fs.mkdirSync(path.dirname(dest), {recursive: true});
    fs.writeFileSync(dest, c.original);
  }
  const written = [];
  try {
    for (const c of changes) { written.push(c); fs.writeFileSync(c.filename, c.updated); }
  } catch (e) {
    for (const c of written) fs.writeFileSync(c.filename, c.original);
    throw e;
  }
  console.log('INSTALADO: fondo chocolate cálido, títulos dorados y texto crema en los avisos.');
  console.log('Copia de seguridad: ' + path.basename(backup));
  console.log('Ejecuta npm run build y comprueba la vista previa.');
} catch (e) { console.error('NO INSTALADO: ' + e.message); process.exitCode = 1; }