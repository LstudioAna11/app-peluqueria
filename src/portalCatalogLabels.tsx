const labelKeys = ['medium', 'long', 'extraLong', 'soft', 'full', 'softLight', 'fullLight', 'softExplanation', 'fullExplanation', 'compare', 'exampleNote', 'packageIncluded', 'optional', 'required', 'selected', 'addMore', 'chooseStyling', 'completeSelection', 'chooseOptionFirst', 'noOptions', 'included', 'chargedSeparately', 'notNeeded', 'addon', 'noDry', 'select', 'from', 'selection', 'addAnother', 'optionalServicesHint', 'viewOptions', 'hideOptions'] as const;
type CatalogLabel = typeof labelKeys[number];

const labels: Record<string, readonly string[]> = {
  es: ["Medio","Largo","Extralargo","Sutil","Completa","Iluminación sutil","Iluminación completa","Menos mechas, con luz en zonas seleccionadas y un resultado suave.","Más mechas y mayor cobertura para un resultado más luminoso.","Ver la diferencia","Imágenes orientativas. El resultado depende del cabello y del diagnóstico previo. FULL indica más iluminación, no necesariamente un tono más claro.","Incluido en el pack","Opcional","Obligatorio","Seleccionado","Añadir más servicios","Elige tu peinado","Completa la selección obligatoria","Selecciona al menos una opción para poder elegir fecha y hora.","No hay opciones. Contacta con el Studio para completar la cita.","Incluido en precio y duración","Se cobra aparte","No necesario","Complemento","Sin secado","Seleccionar","Desde","Tu selección","Añadir otro servicio", "Abre una categoría para ver qué puedes añadir a tu cita.", "Ver opciones", "Ocultar opciones"],
  en: ["Medium","Long","Extra-long","Subtle","Full","Subtle highlights","Full highlights","Fewer highlights brighten selected areas for a soft result.","More highlights and greater coverage give a brighter overall result.","See the difference","Examples only. Results depend on your hair and assessment. FULL means more coverage, not necessarily a lighter shade.","Included in the package","Optional","Required","Selected","Add more services","Choose your styling","Complete the required selection","Select at least one option before choosing a date and time.","No options available. Contact the studio to complete your appointment.","Included in price and duration","Charged separately","Not needed","Add-on","No drying","Select","From","Your selection","Add another service", "Open a category to see what you can add to your appointment.", "View options", "Hide options"],
  fr: ["Mi-longs","Longs","Très longs","Discrète","Complète","Éclaircissement discret","Éclaircissement complet","Moins de mèches, placées sur certaines zones, pour un résultat doux.","Plus de mèches et une couverture plus large pour davantage de luminosité.","Voir la différence","Photos indicatives. Le résultat dépend des cheveux et du bilan. FULL signifie davantage de mèches, pas forcément une nuance plus claire.","Compris dans le forfait","Facultatif","Obligatoire","Sélectionné","Ajouter des prestations","Choisir votre coiffage","Complétez la sélection obligatoire","Choisissez au moins une option avant de sélectionner la date et l’heure.","Aucune option disponible. Contactez le salon pour compléter le rendez-vous.","Compris dans le prix et la durée","Facturé à part","Non nécessaire","Complément","Sans séchage","Choisir","À partir de","Votre sélection","Ajouter une prestation", "Ouvrez une catégorie pour voir ce que vous pouvez ajouter à votre rendez-vous.", "Voir les options", "Masquer les options"],
  it: ["Medi","Lunghi","Extra lunghi","Delicata","Completa","Schiaritura delicata","Schiaritura completa","Meno mèches, nelle zone selezionate, per un risultato delicato.","Più mèches e maggiore copertura per un risultato luminoso.","Vedi la differenza","Immagini indicative. Il risultato dipende dai capelli e dalla valutazione. FULL indica una copertura maggiore, non necessariamente un tono più chiaro.","Incluso nel pacchetto","Facoltativo","Obbligatorio","Selezionato","Aggiungi altri servizi","Scegli la piega","Completa la selezione obbligatoria","Seleziona almeno un’opzione prima di scegliere data e ora.","Nessuna opzione disponibile. Contatta lo studio per completare l’appuntamento.","Incluso nel prezzo e nella durata","Addebitato a parte","Non necessario","Extra","Senza asciugatura","Seleziona","Da","La tua selezione","Aggiungi un altro servizio", "Apri una categoria per vedere cosa puoi aggiungere al tuo appuntamento.", "Vedi le opzioni", "Nascondi le opzioni"],
  pt: ["Médio","Comprido","Extra comprido","Subtil","Completa","Iluminação subtil","Iluminação completa","Menos madeixas, em zonas selecionadas, para um resultado suave.","Mais madeixas e maior cobertura para um resultado mais luminoso.","Vê a diferença","Imagens indicativas. O resultado depende do cabelo e da avaliação. FULL significa maior cobertura, não necessariamente um tom mais claro.","Incluído no pacote","Opcional","Obrigatório","Selecionado","Adicionar mais serviços","Escolhe o penteado","Completa a seleção obrigatória","Escolhe pelo menos uma opção antes da data e hora.","Sem opções disponíveis. Contacta o estúdio para completar a marcação.","Incluído no preço e na duração","Cobrado à parte","Não necessário","Complemento","Sem secagem","Selecionar","A partir de","A tua seleção","Adicionar outro serviço", "Abre uma categoria para ver o que podes adicionar à tua marcação.", "Ver opções", "Ocultar opções"],
  de: ["Mittellang","Lang","Extralang","Dezent","Komplett","Dezente Aufhellung","Komplette Aufhellung","Weniger Strähnen in ausgewählten Partien für ein sanftes Ergebnis.","Mehr Strähnen und grössere Abdeckung für ein leuchtenderes Ergebnis.","Unterschied ansehen","Beispielbilder. Das Ergebnis hängt vom Haar und der Beurteilung ab. FULL bedeutet mehr Abdeckung, nicht unbedingt einen helleren Ton.","Im Paket enthalten","Optional","Erforderlich","Ausgewählt","Weitere Leistungen hinzufügen","Styling auswählen","Pflichtauswahl vervollständigen","Wähle zuerst mindestens eine Option, dann Datum und Uhrzeit.","Keine Optionen verfügbar. Kontaktiere das Studio, um den Termin zu vervollständigen.","In Preis und Dauer enthalten","Wird separat berechnet","Nicht erforderlich","Zusatzleistung","Ohne Trocknen","Auswählen","Ab","Deine Auswahl","Weitere Leistung hinzufügen", "Öffne eine Kategorie, um zu sehen, was du zu deinem Termin hinzufügen kannst.", "Optionen anzeigen", "Optionen ausblenden"],
  nl: ["Middellang","Lang","Extra lang","Subtiel","Volledig","Subtiele highlights","Volledige highlights","Minder highlights in geselecteerde zones voor een zacht resultaat.","Meer highlights en bredere dekking voor een helderder resultaat.","Bekijk het verschil","Voorbeeldfoto’s. Het resultaat hangt af van je haar en de beoordeling. FULL betekent meer dekking, niet per se een lichtere tint.","Inbegrepen in het pakket","Optioneel","Verplicht","Geselecteerd","Meer behandelingen toevoegen","Kies je styling","Vul je verplichte keuze aan","Kies minstens één optie voordat je een datum en tijd kiest.","Geen opties beschikbaar. Neem contact op met de studio om je afspraak af te ronden.","Inbegrepen in prijs en duur","Apart berekend","Niet nodig","Extra behandeling","Zonder drogen","Selecteren","Vanaf","Je selectie","Nog een behandeling toevoegen", "Open een categorie om te zien wat je aan je afspraak kunt toevoegen.", "Opties bekijken", "Opties verbergen"],
  pl: ["Średnie","Długie","Bardzo długie","Subtelne","Pełne","Subtelne rozjaśnienie","Pełne rozjaśnienie","Mniej pasemek w wybranych partiach dla delikatnego efektu.","Więcej pasemek i większe pokrycie dla jaśniejszego efektu.","Zobacz różnicę","Zdjęcia poglądowe. Efekt zależy od włosów i oceny. FULL oznacza większe pokrycie, niekoniecznie jaśniejszy odcień.","W pakiecie","Opcjonalne","Wymagane","Wybrane","Dodaj więcej usług","Wybierz stylizację","Uzupełnij wymagany wybór","Wybierz co najmniej jedną opcję przed wyborem terminu.","Brak opcji. Skontaktuj się z salonem, aby dokończyć rezerwację.","Wliczone w cenę i czas","Dodatkowo płatne","Niewymagane","Usługa dodatkowa","Bez suszenia","Wybierz","Od","Twój wybór","Dodaj kolejną usługę", "Otwórz kategorię, aby zobaczyć, co możesz dodać do wizyty.", "Pokaż opcje", "Ukryj opcje"],
  cs: ["Střední","Dlouhé","Velmi dlouhé","Jemné","Kompletní","Jemné prosvětlení","Kompletní prosvětlení","Méně pramínků ve vybraných partiích pro jemný výsledek.","Více pramínků a větší pokrytí pro zářivější výsledek.","Zobrazit rozdíl","Ilustrační snímky. Výsledek závisí na vlasech a posouzení. FULL znamená více pramínků, ne nutně světlejší odstín.","Součást balíčku","Volitelné","Povinné","Vybráno","Přidat další služby","Vyber styling","Dokonči povinný výběr","Před výběrem data a času zvol alespoň jednu možnost.","Žádné možnosti nejsou k dispozici. Pro dokončení rezervace kontaktuj studio.","V ceně a délce služby","Účtuje se zvlášť","Není potřeba","Doplňková služba","Bez sušení","Vybrat","Od","Tvůj výběr","Přidat další službu", "Otevřete kategorii a podívejte se, co můžete přidat k návštěvě.", "Zobrazit možnosti", "Skrýt možnosti"],
  nb: ["Mellomlangt","Langt","Ekstra langt","Diskré","Full","Diskré lysning","Full lysning","Færre striper i utvalgte partier gir et mykt resultat.","Flere striper og større dekning gir et lysere uttrykk.","Se forskjellen","Eksempelbilder. Resultatet avhenger av håret og vurderingen. FULL betyr større dekning, ikke nødvendigvis en lysere nyanse.","Inkludert i pakken","Valgfritt","Påkrevd","Valgt","Legg til flere tjenester","Velg styling","Fullfør det påkrevde valget","Velg minst ett alternativ før du velger dato og tid.","Ingen alternativer tilgjengelig. Kontakt studioet for å fullføre bestillingen.","Inkludert i pris og varighet","Koster ekstra","Ikke nødvendig","Tilleggstjeneste","Uten tørking","Velg","Fra","Ditt valg","Legg til en tjeneste til", "Åpne en kategori for å se hva du kan legge til i timen din.", "Vis alternativer", "Skjul alternativer"],
  sv: ["Mellanlångt","Långt","Extra långt","Diskret","Full","Diskret uppljusning","Full uppljusning","Färre slingor på utvalda ställen för ett mjukt resultat.","Fler slingor och större täckning för ett ljusare resultat.","Se skillnaden","Exempelbilder. Resultatet beror på håret och bedömningen. FULL innebär större täckning, inte nödvändigtvis en ljusare nyans.","Ingår i paketet","Valfritt","Obligatoriskt","Valt","Lägg till fler tjänster","Välj styling","Slutför det obligatoriska valet","Välj minst ett alternativ innan du väljer datum och tid.","Inga alternativ finns. Kontakta studion för att slutföra bokningen.","Ingår i pris och tid","Debiteras separat","Behövs inte","Tilläggstjänst","Utan torkning","Välj","Från","Ditt val","Lägg till en tjänst till", "Öppna en kategori för att se vad du kan lägga till i din bokning.", "Visa alternativ", "Dölj alternativ"],
  ar: ["متوسط","طويل","طويل جدًا","ناعمة","كاملة","إشراق ناعم","إشراق كامل","خصل أقل في مناطق مختارة لنتيجة ناعمة.","خصل أكثر وتغطية أوسع لإشراق أكبر.","شاهدي الفرق","صور تقريبية. النتيجة حسب الشعر والتقييم. FULL تعني تغطية أوسع ولا تعني بالضرورة درجة أفتح.","مشمول في الباقة","اختياري","إلزامي","تم الاختيار","إضافة خدمات أخرى","اختاري التصفيف","أكملي الاختيار الإلزامي","اختاري خيارًا واحدًا على الأقل قبل تحديد التاريخ والوقت.","لا توجد خيارات متاحة. تواصلي مع الصالون لإكمال الموعد.","مشمول في السعر والمدة","برسوم منفصلة","غير مطلوب","خدمة إضافية","دون تجفيف","اختيار","ابتداءً من","اختياراتكِ","إضافة خدمة أخرى", "افتحي إحدى الفئات لمعرفة ما يمكنك إضافته إلى موعدك.", "عرض الخيارات", "إخفاء الخيارات"],
};

export function catalogLabel(language: string, key: CatalogLabel): string {
  return (labels[language] || labels.es)[labelKeys.indexOf(key)];
}

export function catalogPrice(price: string, language: string): string {
  return language === 'es' ? price : price.replace(/^desde\b/i, catalogLabel(language, 'from'));
}

// lst-completa-experiencia-v1
const experienceLabels: Record<string, readonly string[]> = {
  "es": [
    "Completa tu experiencia",
    "Personaliza tu cita con los servicios complementarios que prefieras.",
    "Añade tu peinado para disfrutar de un acabado profesional.",
    "Completa tu color con un peinado.",
    "Dale el toque final a tu corte con un peinado.",
    "Completa tu tratamiento con un acabado profesional.",
    "Realza tu color con un tratamiento de brillo.",
    "Ver todos los servicios"
  ],
  "en": [
    "Complete your experience",
    "Personalise your visit with the optional services you prefer.",
    "Add a blow-dry or styling for a professional finish.",
    "Complete your colour with a styled finish.",
    "Give your haircut the finishing touch with styling.",
    "Complete your treatment with a professional finish.",
    "Enhance your colour with a shine treatment.",
    "View all services"
  ],
  "fr": [
    "Complétez votre expérience",
    "Personnalisez votre visite avec les services complémentaires de votre choix.",
    "Ajoutez un coiffage pour une finition professionnelle.",
    "Complétez votre couleur avec un coiffage.",
    "Apportez la touche finale à votre coupe avec un coiffage.",
    "Complétez votre soin avec une finition professionnelle.",
    "Sublimez votre couleur avec un soin brillance.",
    "Voir tous les services"
  ],
  "it": [
    "Completa la tua esperienza",
    "Personalizza la visita con i servizi complementari che preferisci.",
    "Aggiungi una piega per un risultato professionale.",
    "Completa il tuo colore con una piega.",
    "Dai il tocco finale al taglio con una piega.",
    "Completa il trattamento con una finitura professionale.",
    "Valorizza il colore con un trattamento illuminante.",
    "Vedi tutti i servizi"
  ],
  "pt": [
    "Complete a sua experiência",
    "Personalize a sua visita com os serviços complementares que preferir.",
    "Adicione um penteado para um acabamento profissional.",
    "Complete a sua coloração com um penteado.",
    "Dê o toque final ao corte com um penteado.",
    "Complete o tratamento com um acabamento profissional.",
    "Realce a cor com um tratamento de brilho.",
    "Ver todos os serviços"
  ],
  "de": [
    "Vervollständige dein Erlebnis",
    "Gestalte deinen Besuch mit optionalen Zusatzleistungen.",
    "Ergänze deinen Termin mit einem professionellen Styling.",
    "Ergänze deine Haarfarbe mit einem Styling.",
    "Gib deinem Haarschnitt mit einem Styling den letzten Schliff.",
    "Ergänze deine Pflege mit einem professionellen Finish.",
    "Bringe deine Haarfarbe mit einer Glanzpflege zum Strahlen.",
    "Alle Leistungen ansehen"
  ],
  "nl": [
    "Maak je ervaring compleet",
    "Personaliseer je bezoek met extra behandelingen naar keuze.",
    "Voeg styling toe voor een professionele afwerking.",
    "Maak je haarkleur compleet met styling.",
    "Geef je knipbeurt de finishing touch met styling.",
    "Maak je behandeling af met een professionele finish.",
    "Laat je haarkleur stralen met een glansbehandeling.",
    "Bekijk alle diensten"
  ],
  "pl": [
    "Dopełnij swoją wizytę",
    "Dopasuj wizytę, wybierając dodatkowe usługi.",
    "Dodaj stylizację dla profesjonalnego wykończenia.",
    "Uzupełnij koloryzację stylizacją.",
    "Dopełnij strzyżenie stylizacją.",
    "Dopełnij zabieg profesjonalnym wykończeniem.",
    "Podkreśl kolor zabiegiem nabłyszczającym.",
    "Zobacz wszystkie usługi"
  ],
  "cs": [
    "Doplňte svůj zážitek",
    "Přizpůsobte si návštěvu doplňkovými službami podle svého výběru.",
    "Přidejte styling pro profesionální výsledek.",
    "Doplňte barvení stylingem.",
    "Dodejte střihu finální vzhled stylingem.",
    "Doplňte péči profesionální úpravou.",
    "Zvýrazněte barvu leskovou péčí.",
    "Zobrazit všechny služby"
  ],
  "nb": [
    "Gjør opplevelsen komplett",
    "Tilpass besøket med valgfrie tilleggstjenester.",
    "Legg til styling for en profesjonell finish.",
    "Fullfør fargen med styling.",
    "Gi klippen siste finish med styling.",
    "Fullfør behandlingen med en profesjonell finish.",
    "Fremhev fargen med en glansbehandling.",
    "Se alle tjenester"
  ],
  "sv": [
    "Gör upplevelsen komplett",
    "Anpassa besöket med valfria tilläggstjänster.",
    "Lägg till styling för en professionell finish.",
    "Komplettera färgen med styling.",
    "Ge klippningen en sista finish med styling.",
    "Komplettera behandlingen med en professionell finish.",
    "Framhäv färgen med en glansbehandling.",
    "Visa alla tjänster"
  ],
  "ar": [
    "أكملي تجربتك",
    "خصصي زيارتك باختيار الخدمات الإضافية التي تفضلينها.",
    "أضيفي تصفيف الشعر للحصول على لمسة احترافية.",
    "أكملي لون شعرك بتصفيف مناسب.",
    "أضيفي اللمسة النهائية لقصة شعرك بالتصفيف.",
    "أكملي علاج الشعر بلمسة احترافية.",
    "عززي لون شعرك بعلاج اللمعان.",
    "عرض جميع الخدمات"
  ]
};
export type ExperienceKind = 'general' | 'styling' | 'color' | 'cut' | 'treatment' | 'shine';
export function experienceCopy(language: string, kind: ExperienceKind = 'general') {
  const text = experienceLabels[language] || experienceLabels.es;
  const hints: Record<ExperienceKind, number> = { general: 1, styling: 2, color: 3, cut: 4, treatment: 5, shine: 6 };
  return { title: text[0], hint: text[hints[kind]], catalog: text[7] };
}
