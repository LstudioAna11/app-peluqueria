// L'Studio Ana - Completa tu experiencia. Ejecutar desde la raíz del proyecto.
const fs = require('node:fs');
const ts = require('typescript');
const files = ['src/App.tsx', 'src/ServiceAddons.tsx', 'src/portalCatalogLabels.tsx'];
const original = Object.fromEntries(files.map(p => [p, fs.readFileSync(p, 'utf8')]));
const marker = 'lst-completa-experiencia-v1';
if (original[files[2]].includes(marker)) {
  if (!original[files[0]].includes('experienceCopy(catalogLanguage).catalog') || !original[files[1]].includes('experienceCopy(language, recommendation)')) throw Error('Instalación parcial detectada. No se ha cambiado nada.');
  console.log('COMPLETA TU EXPERIENCIA YA ESTÁ INSTALADO.'); process.exit(0);
}
const next = {...original};
function replaceOnce(s, a, b, label) {
  if (s.split(a).length !== 2) throw Error('No coincide '+label+'. No se ha modificado ningún archivo.');
  return s.replace(a, () => b);
}
let app = original[files[0]];
app = replaceOnce(app, "import { catalogLabel, catalogPrice } from './portalCatalogLabels';", "import { catalogLabel, catalogPrice, experienceCopy } from './portalCatalogLabels';", 'importación del catálogo');
const oldButton = `              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" onClick={() => { setViewServiceDetail(null); setCurrentScreen('catalogBooking'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="lst-cta-full" style={{ flex: 1, background: '#322A25', color: '#FFF8EE', border: '1px solid rgba(255, 248, 238, 0.16)' }}>{catalogUi('addAnother')}</button>`;
const newButton = `              {/* lst-completa-experiencia-v1: un único botón principal; acceso al catálogo conservado */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <button type="button" onClick={() => { setViewServiceDetail(null); setCurrentScreen('catalogBooking'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} style={{ background: 'none', border: 'none', color: '#E4C687', cursor: 'pointer', fontSize: 13, textDecoration: 'underline', textUnderlineOffset: 4, minHeight: 44, alignSelf: 'center', padding: '8px 12px' }}>{experienceCopy(catalogLanguage).catalog}</button>`;
app = replaceOnce(app, oldButton, newButton, 'botones de la ficha de servicio');
next[files[0]] = app;
let addons = original[files[1]];
addons = replaceOnce(addons, "import { catalogLabel, catalogPrice } from './portalCatalogLabels';", "import { Sparkles } from 'lucide-react';\nimport { catalogLabel, catalogPrice, experienceCopy, type ExperienceKind } from './portalCatalogLabels';", 'importación de complementos');
const logic = `    // Sugerencias basadas en complementos realmente ofrecidos, sin cambiar su selección.
    const normalize = (value: string) => value.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();
    const nameOf = (sub: SubService) => normalize([sub.name, sub.bookingName, catalog.find(cat => cat.subservices.some(entry => entry.id === sub.id))?.title].filter(Boolean).join(' '));
    const remainingOptions = options.filter(sub => !chosen.some(item => item.sub.id === sub.id));
    const hasStyling = remainingOptions.some(sub => sub.isStylingService === true || /peinad|\\bbrushing\\b|\\bblow.?dry\\b/.test(nameOf(sub)));
    const hasShine = remainingOptions.some(sub => /\\bbrillo\\b|\\bgloss\\b|\\bshine\\b/.test(normalize([sub.name, sub.bookingName].filter(Boolean).join(' '))));
    const ownerName = nameOf(owner);
    let recommendation: ExperienceKind = 'general';
    if (/mechas|balayage|iluminacion|reflejos/.test(ownerName) && hasShine) recommendation = 'shine';
    else if (hasStyling) {
      if (/color|raices|mechas|balayage|tinte|iluminacion/.test(ownerName)) recommendation = 'color';
      else if (/\\bcorte|cambio de look/.test(ownerName)) recommendation = 'cut';
      else if (/tratamiento|ritual|hidratacion|reparacion/.test(ownerName)) recommendation = 'treatment';
      else recommendation = 'styling';
    }
    const experience = experienceCopy(language, recommendation);

`;
addons = replaceOnce(addons, '    if (!required) return <details key={group.id} className="lst-addon-optional">', logic+'    if (!required) return <details key={group.id} className="lst-addon-optional">', 'panel opcional');
addons = replaceOnce(addons, "<strong>{l('addMore')}</strong>", '<Sparkles size={17} color="#E4C687" aria-hidden="true"/><strong style={{color:"#E4C687"}}>{experience.title}</strong>', 'título del panel');
addons = replaceOnce(addons, "<small>{l('optionalServicesHint')}</small>", '<small style={{lineHeight:1.5}}>{experience.hint}</small>', 'texto del panel');
next[files[1]] = addons;
next[files[2]] += "\n// lst-completa-experiencia-v1\nconst experienceLabels: Record<string, readonly string[]> = {\n  \"es\": [\n    \"Completa tu experiencia\",\n    \"Personaliza tu cita con los servicios complementarios que prefieras.\",\n    \"Añade tu peinado para disfrutar de un acabado profesional.\",\n    \"Completa tu color con un peinado.\",\n    \"Dale el toque final a tu corte con un peinado.\",\n    \"Completa tu tratamiento con un acabado profesional.\",\n    \"Realza tu color con un tratamiento de brillo.\",\n    \"Ver todos los servicios\"\n  ],\n  \"en\": [\n    \"Complete your experience\",\n    \"Personalise your visit with the optional services you prefer.\",\n    \"Add a blow-dry or styling for a professional finish.\",\n    \"Complete your colour with a styled finish.\",\n    \"Give your haircut the finishing touch with styling.\",\n    \"Complete your treatment with a professional finish.\",\n    \"Enhance your colour with a shine treatment.\",\n    \"View all services\"\n  ],\n  \"fr\": [\n    \"Complétez votre expérience\",\n    \"Personnalisez votre visite avec les services complémentaires de votre choix.\",\n    \"Ajoutez un coiffage pour une finition professionnelle.\",\n    \"Complétez votre couleur avec un coiffage.\",\n    \"Apportez la touche finale à votre coupe avec un coiffage.\",\n    \"Complétez votre soin avec une finition professionnelle.\",\n    \"Sublimez votre couleur avec un soin brillance.\",\n    \"Voir tous les services\"\n  ],\n  \"it\": [\n    \"Completa la tua esperienza\",\n    \"Personalizza la visita con i servizi complementari che preferisci.\",\n    \"Aggiungi una piega per un risultato professionale.\",\n    \"Completa il tuo colore con una piega.\",\n    \"Dai il tocco finale al taglio con una piega.\",\n    \"Completa il trattamento con una finitura professionale.\",\n    \"Valorizza il colore con un trattamento illuminante.\",\n    \"Vedi tutti i servizi\"\n  ],\n  \"pt\": [\n    \"Complete a sua experiência\",\n    \"Personalize a sua visita com os serviços complementares que preferir.\",\n    \"Adicione um penteado para um acabamento profissional.\",\n    \"Complete a sua coloração com um penteado.\",\n    \"Dê o toque final ao corte com um penteado.\",\n    \"Complete o tratamento com um acabamento profissional.\",\n    \"Realce a cor com um tratamento de brilho.\",\n    \"Ver todos os serviços\"\n  ],\n  \"de\": [\n    \"Vervollständige dein Erlebnis\",\n    \"Gestalte deinen Besuch mit optionalen Zusatzleistungen.\",\n    \"Ergänze deinen Termin mit einem professionellen Styling.\",\n    \"Ergänze deine Haarfarbe mit einem Styling.\",\n    \"Gib deinem Haarschnitt mit einem Styling den letzten Schliff.\",\n    \"Ergänze deine Pflege mit einem professionellen Finish.\",\n    \"Bringe deine Haarfarbe mit einer Glanzpflege zum Strahlen.\",\n    \"Alle Leistungen ansehen\"\n  ],\n  \"nl\": [\n    \"Maak je ervaring compleet\",\n    \"Personaliseer je bezoek met extra behandelingen naar keuze.\",\n    \"Voeg styling toe voor een professionele afwerking.\",\n    \"Maak je haarkleur compleet met styling.\",\n    \"Geef je knipbeurt de finishing touch met styling.\",\n    \"Maak je behandeling af met een professionele finish.\",\n    \"Laat je haarkleur stralen met een glansbehandeling.\",\n    \"Bekijk alle diensten\"\n  ],\n  \"pl\": [\n    \"Dopełnij swoją wizytę\",\n    \"Dopasuj wizytę, wybierając dodatkowe usługi.\",\n    \"Dodaj stylizację dla profesjonalnego wykończenia.\",\n    \"Uzupełnij koloryzację stylizacją.\",\n    \"Dopełnij strzyżenie stylizacją.\",\n    \"Dopełnij zabieg profesjonalnym wykończeniem.\",\n    \"Podkreśl kolor zabiegiem nabłyszczającym.\",\n    \"Zobacz wszystkie usługi\"\n  ],\n  \"cs\": [\n    \"Doplňte svůj zážitek\",\n    \"Přizpůsobte si návštěvu doplňkovými službami podle svého výběru.\",\n    \"Přidejte styling pro profesionální výsledek.\",\n    \"Doplňte barvení stylingem.\",\n    \"Dodejte střihu finální vzhled stylingem.\",\n    \"Doplňte péči profesionální úpravou.\",\n    \"Zvýrazněte barvu leskovou péčí.\",\n    \"Zobrazit všechny služby\"\n  ],\n  \"nb\": [\n    \"Gjør opplevelsen komplett\",\n    \"Tilpass besøket med valgfrie tilleggstjenester.\",\n    \"Legg til styling for en profesjonell finish.\",\n    \"Fullfør fargen med styling.\",\n    \"Gi klippen siste finish med styling.\",\n    \"Fullfør behandlingen med en profesjonell finish.\",\n    \"Fremhev fargen med en glansbehandling.\",\n    \"Se alle tjenester\"\n  ],\n  \"sv\": [\n    \"Gör upplevelsen komplett\",\n    \"Anpassa besöket med valfria tilläggstjänster.\",\n    \"Lägg till styling för en professionell finish.\",\n    \"Komplettera färgen med styling.\",\n    \"Ge klippningen en sista finish med styling.\",\n    \"Komplettera behandlingen med en professionell finish.\",\n    \"Framhäv färgen med en glansbehandling.\",\n    \"Visa alla tjänster\"\n  ],\n  \"ar\": [\n    \"أكملي تجربتك\",\n    \"خصصي زيارتك باختيار الخدمات الإضافية التي تفضلينها.\",\n    \"أضيفي تصفيف الشعر للحصول على لمسة احترافية.\",\n    \"أكملي لون شعرك بتصفيف مناسب.\",\n    \"أضيفي اللمسة النهائية لقصة شعرك بالتصفيف.\",\n    \"أكملي علاج الشعر بلمسة احترافية.\",\n    \"عززي لون شعرك بعلاج اللمعان.\",\n    \"عرض جميع الخدمات\"\n  ]\n};\nexport type ExperienceKind = 'general' | 'styling' | 'color' | 'cut' | 'treatment' | 'shine';\nexport function experienceCopy(language: string, kind: ExperienceKind = 'general') {\n  const text = experienceLabels[language] || experienceLabels.es;\n  const hints: Record<ExperienceKind, number> = { general: 1, styling: 2, color: 3, cut: 4, treatment: 5, shine: 6 };\n  return { title: text[0], hint: text[hints[kind]], catalog: text[7] };\n}\n";
// Validar todos los archivos antes de escribir, sin alterar ningún otro cambio.
for (const [path, source] of Object.entries(next)) {
  const result = ts.transpileModule(source, {fileName:path, compilerOptions:{jsx:ts.JsxEmit.ReactJSX, target:ts.ScriptTarget.ES2020, module:ts.ModuleKind.ESNext}, reportDiagnostics:true});
  const errors = (result.diagnostics || []).filter(d=>d.category===ts.DiagnosticCategory.Error);
  if (errors.length) throw Error(path+': '+errors.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' ')).join('\n')+'\nNo se ha modificado nada.');
}
const backup = 'respaldo-completa-experiencia-'+Date.now();
fs.mkdirSync(backup);
for (const path of files) fs.writeFileSync(backup+'/'+path.split('/').pop()+'.bak',original[path]);
try { for (const path of files) fs.writeFileSync(path,next[path]); }
catch(e) { for(const path of files) fs.writeFileSync(path,original[path]); throw e; }
console.log('COMPLETA TU EXPERIENCIA INSTALADO. Respaldo: '+backup);
console.log('Ejecuta npm run build y prueba en Preview antes de publicar.');