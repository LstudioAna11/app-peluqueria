const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
const files = ['src/PortalFeatures.tsx', 'src/StudioNewsAdmin.tsx'];
const marker = '/* lst-news-article-dark-v1 */';
const css = `
      ${marker}
      .lst-news .lst-news-article,
      .lst-news .lst-news-portal .lst-news-article {
        background: #2A211D;
        color: #F3EBDD;
        border-color: #8A6B43;
      }
      .lst-news .lst-news-article .lst-news-cover,
      .lst-news .lst-news-portal .lst-news-article .lst-news-cover {
        background: #2A211D;
      }
      .lst-news .lst-news-article h3,
      .lst-news .lst-news-portal .lst-news-article h3 { color: #E4C687; }
      .lst-news .lst-news-article small { color: #D5B98C; }
      .lst-news .lst-news-article .lst-news-lead { color: #E4D1B4; }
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
    const updated = original.slice(0, styleEnd) + css + original.slice(styleEnd);
    changes.push({relative, filename, original, updated});
  }
  if (!changes.length) { console.log('El fondo oscuro de novedades ya está instalado.'); process.exit(0); }
  const backup = path.join(root, 'respaldo-fondo-avisos-' + Date.now());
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
  console.log('INSTALADO: fondo marrón oscuro, títulos dorados y texto crema en los avisos.');
  console.log('Copia de seguridad: ' + path.basename(backup));
  console.log('Ejecuta npm run build y comprueba la vista previa.');
} catch (e) { console.error('NO INSTALADO: ' + e.message); process.exitCode = 1; }