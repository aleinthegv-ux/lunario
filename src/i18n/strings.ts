import type { CountryCode } from '../lib/calendar';

export type Lang = 'it' | 'en' | 'fr' | 'es';

export const LANG_META: Record<Lang, { label: string; locale: string; country: CountryCode }> = {
  it: { label: 'IT', locale: 'it-IT', country: 'IT' },
  en: { label: 'EN', locale: 'en-GB', country: 'GB' },
  fr: { label: 'FR', locale: 'fr-FR', country: 'FR' },
  es: { label: 'ES', locale: 'es-ES', country: 'ES' },
};

export interface Strings {
  pageTitle: string;
  brand: string;
  languageLabel: string;
  sectionLayouts: string;
  sectionPhotos: string;
  sectionTypography: string;
  sectionGridStyle: string;
  sectionGridPaper: string;

  tplWorkshop: string;
  tplEditorial: string;
  tplSwiss: string;

  gridClassic: string;
  gridMinimal: string;
  gridStrip: string;

  pairingMilano: string;
  pairingZurigo: string;
  pairingParigi: string;

  addPhotos: string;
  dropWellHint: string;
  dropFrameHint: string;
  photoAlt: string;
  usedThisMonth: string;

  density: string;
  margin: string;
  grain: string;
  binding: string;
  bindingSpiral: string;
  bindingEyelet: string;
  bindingNone: string;
  perforation: string;
  weekNumbers: string;
  holidays: string;
  mondayStart: string;
  year: string;
  prevYear: string;
  nextYear: string;

  inspectPrint: string;
  printSheet: string;
  exitInspect: string;
  studioToggle: string;
  close: string;

  inspectorPhoto: string;
  inspectorDay: string;
  inspectorPaper: string;

  filterLabel: string;
  filterOriginal: string;
  filterWarm: string;
  filterBw: string;
  filterFaded: string;
  zoom: string;
  resetCrop: string;
  removePhoto: string;
  replacePhoto: string;

  dayNote: string;
  dayNotePlaceholder: string;
  markDay: string;
  dayPhoto: string;
  uploadDayPhoto: string;
  removeDayPhoto: string;
  accentTone: string;
  publicHoliday: string;
  paperTint: string;

  tintCotton: string;
  tintLinen: string;
  tintIvory: string;
  tintEcru: string;
  tintMist: string;

  accentCamel: string;
  accentMustard: string;
  accentSage: string;
  accentSienna: string;
  accentInk: string;

  weekAbbr: string;
  monthNavAria: string;
  calendarPageAria: string;
  paperMarginAria: string;
  photoFrameAria: string;
}

export const STRINGS: Record<Lang, Strings> = {
  it: {
    pageTitle: 'Lunario — Calendari da parete',
    brand: 'Lunario',
    languageLabel: 'Lingua',
    sectionLayouts: 'Impaginazioni',
    sectionPhotos: 'Provini',
    sectionTypography: 'Tipografia',
    sectionGridStyle: 'Stile griglia',
    sectionGridPaper: 'Carta e griglia',

    tplWorkshop: 'Officina classica',
    tplEditorial: 'Editoriale a pieno formato',
    tplSwiss: 'Griglia svizzera',

    gridClassic: 'Classica',
    gridMinimal: 'Minimale',
    gridStrip: 'Lineare',

    pairingMilano: 'Milano',
    pairingZurigo: 'Zurigo',
    pairingParigi: 'Parigi',

    addPhotos: 'Aggiungi foto',
    dropWellHint: 'Trascina qui le stampe o sfoglia',
    dropFrameHint: 'Trascina qui una fotografia',
    photoAlt: 'Stampa fotografica',
    usedThisMonth: 'In uso questo mese',

    density: 'Densità griglia',
    margin: 'Respiro margini',
    grain: 'Grana carta',
    binding: 'Rilegatura',
    bindingSpiral: 'Spirale',
    bindingEyelet: 'Occhiello',
    bindingNone: 'Senza',
    perforation: 'Linea di strappo',
    weekNumbers: 'Numeri settimana',
    holidays: 'Festività nazionali',
    mondayStart: 'Inizio da lunedì',
    year: 'Anno',
    prevYear: 'Anno precedente',
    nextYear: 'Anno successivo',

    inspectPrint: 'Ispeziona stampa',
    printSheet: 'Stampa',
    exitInspect: 'Esci',
    studioToggle: 'Studio',
    close: 'Chiudi',

    inspectorPhoto: 'Fotografia',
    inspectorDay: 'Giorno',
    inspectorPaper: 'Carta e toni',

    filterLabel: 'Finitura',
    filterOriginal: 'Originale',
    filterWarm: 'Pellicola calda',
    filterBw: 'B&N editoriale',
    filterFaded: 'Lino sbiadito',
    zoom: 'Ingrandimento',
    resetCrop: 'Ripristina taglio',
    removePhoto: 'Rimuovi dalla pagina',
    replacePhoto: 'Sostituisci',

    dayNote: 'Ricorrenza o nota',
    dayNotePlaceholder: 'Es. Apertura studio',
    markDay: 'Evidenzia questo giorno',
    dayPhoto: 'Foto di sfondo',
    uploadDayPhoto: 'Carica foto',
    removeDayPhoto: 'Rimuovi foto',
    accentTone: 'Tono d’accento',
    publicHoliday: 'Festività',
    paperTint: 'Tinta della carta',

    tintCotton: 'Cotone',
    tintLinen: 'Lino',
    tintIvory: 'Avorio',
    tintEcru: 'Ecru',
    tintMist: 'Nebbia',

    accentCamel: 'Cammello',
    accentMustard: 'Senape',
    accentSage: 'Salvia',
    accentSienna: 'Terra di Siena',
    accentInk: 'Inchiostro',

    weekAbbr: 'Sett.',
    monthNavAria: 'Scelta del mese',
    calendarPageAria: 'Foglio del calendario',
    paperMarginAria: 'Margine del foglio',
    photoFrameAria: 'Cornice fotografica',
  },

  en: {
    pageTitle: 'Lunario — Wall Calendars',
    brand: 'Lunario',
    languageLabel: 'Language',
    sectionLayouts: 'Layout Archetypes',
    sectionPhotos: 'Photo Well',
    sectionTypography: 'Typography',
    sectionGridStyle: 'Grid Style',
    sectionGridPaper: 'Grid & Paper',

    tplWorkshop: 'Classic Workshop',
    tplEditorial: 'Full-Bleed Editorial',
    tplSwiss: 'Swiss Brutalist Grid',

    gridClassic: 'Classic',
    gridMinimal: 'Minimal',
    gridStrip: 'Linear',

    pairingMilano: 'Milano',
    pairingZurigo: 'Zurigo',
    pairingParigi: 'Parigi',

    addPhotos: 'Add photos',
    dropWellHint: 'Drop prints here or browse',
    dropFrameHint: 'Drop a photograph here',
    photoAlt: 'Photographic print',
    usedThisMonth: 'Used this month',

    density: 'Grid density',
    margin: 'Margin breathing room',
    grain: 'Paper grain',
    binding: 'Binding',
    bindingSpiral: 'Spiral',
    bindingEyelet: 'Eyelet',
    bindingNone: 'None',
    perforation: 'Tear-off perforation',
    weekNumbers: 'Week numbers',
    holidays: 'Public holidays',
    mondayStart: 'Week starts Monday',
    year: 'Year',
    prevYear: 'Previous year',
    nextYear: 'Next year',

    inspectPrint: 'Inspect Print',
    printSheet: 'Print',
    exitInspect: 'Exit',
    studioToggle: 'Studio',
    close: 'Close',

    inspectorPhoto: 'Photograph',
    inspectorDay: 'Day',
    inspectorPaper: 'Paper & Tones',

    filterLabel: 'Tone',
    filterOriginal: 'Original',
    filterWarm: 'Warm film',
    filterBw: 'Editorial B&W',
    filterFaded: 'Faded linen',
    zoom: 'Zoom',
    resetCrop: 'Reset crop',
    removePhoto: 'Remove from page',
    replacePhoto: 'Replace',

    dayNote: 'Anniversary or note',
    dayNotePlaceholder: 'e.g. Studio opening',
    markDay: 'Mark this day',
    dayPhoto: 'Background photo',
    uploadDayPhoto: 'Upload photo',
    removeDayPhoto: 'Remove photo',
    accentTone: 'Accent tone',
    publicHoliday: 'Holiday',
    paperTint: 'Paper tint',

    tintCotton: 'Cotton',
    tintLinen: 'Linen',
    tintIvory: 'Ivory',
    tintEcru: 'Ecru',
    tintMist: 'Mist',

    accentCamel: 'Camel',
    accentMustard: 'Mustard',
    accentSage: 'Sage',
    accentSienna: 'Sienna',
    accentInk: 'Ink',

    weekAbbr: 'Wk',
    monthNavAria: 'Month navigation',
    calendarPageAria: 'Calendar sheet',
    paperMarginAria: 'Paper margin',
    photoFrameAria: 'Photograph frame',
  },

  fr: {
    pageTitle: 'Lunario — Calendriers muraux',
    brand: 'Lunario',
    languageLabel: 'Langue',
    sectionLayouts: 'Mises en page',
    sectionPhotos: 'Planche contact',
    sectionTypography: 'Typographie',
    sectionGridStyle: 'Style de grille',
    sectionGridPaper: 'Grille et papier',

    tplWorkshop: 'Officine classique',
    tplEditorial: 'Éditorial pleine page',
    tplSwiss: 'Grille suisse',

    gridClassic: 'Classique',
    gridMinimal: 'Minimale',
    gridStrip: 'Linéaire',

    pairingMilano: 'Milano',
    pairingZurigo: 'Zurigo',
    pairingParigi: 'Parigi',

    addPhotos: 'Ajouter des photos',
    dropWellHint: 'Déposez vos tirages ou parcourez',
    dropFrameHint: 'Déposez une photographie ici',
    photoAlt: 'Tirage photographique',
    usedThisMonth: 'Utilisée ce mois',

    density: 'Densité de grille',
    margin: 'Marges et respiration',
    grain: 'Grain du papier',
    binding: 'Reliure',
    bindingSpiral: 'Spirale',
    bindingEyelet: 'Œillet',
    bindingNone: 'Aucune',
    perforation: 'Ligne de découpe',
    weekNumbers: 'Numéros de semaine',
    holidays: 'Jours fériés',
    mondayStart: 'Semaine dès lundi',
    year: 'Année',
    prevYear: 'Année précédente',
    nextYear: 'Année suivante',

    inspectPrint: "Inspecter l'impression",
    printSheet: 'Imprimer',
    exitInspect: 'Quitter',
    studioToggle: 'Studio',
    close: 'Fermer',

    inspectorPhoto: 'Photographie',
    inspectorDay: 'Jour',
    inspectorPaper: 'Papier et tons',

    filterLabel: 'Rendu',
    filterOriginal: 'Original',
    filterWarm: 'Pellicule chaude',
    filterBw: 'N&B éditorial',
    filterFaded: 'Lin délavé',
    zoom: 'Zoom',
    resetCrop: 'Réinitialiser le cadrage',
    removePhoto: 'Retirer de la page',
    replacePhoto: 'Remplacer',

    dayNote: 'Note ou anniversaire',
    dayNotePlaceholder: 'ex. Vernissage studio',
    markDay: 'Marquer ce jour',
    dayPhoto: 'Photo de fond',
    uploadDayPhoto: 'Importer une photo',
    removeDayPhoto: 'Retirer la photo',
    accentTone: "Couleur d'accent",
    publicHoliday: 'Jour férié',
    paperTint: 'Teinte du papier',

    tintCotton: 'Coton',
    tintLinen: 'Lin',
    tintIvory: 'Ivoire',
    tintEcru: 'Écru',
    tintMist: 'Brume',

    accentCamel: 'Camel',
    accentMustard: 'Moutarde',
    accentSage: 'Sauge',
    accentSienna: 'Terre de Sienne',
    accentInk: 'Encre',

    weekAbbr: 'Sem.',
    monthNavAria: 'Navigation mensuelle',
    calendarPageAria: 'Feuillet du calendrier',
    paperMarginAria: 'Marge du papier',
    photoFrameAria: 'Cadre photographique',
  },

  es: {
    pageTitle: 'Lunario — Calendarios de pared',
    brand: 'Lunario',
    languageLabel: 'Idioma',
    sectionLayouts: 'Arquetipos de diseño',
    sectionPhotos: 'Mesa de copias',
    sectionTypography: 'Tipografía',
    sectionGridStyle: 'Estilo de retícula',
    sectionGridPaper: 'Retícula y papel',

    tplWorkshop: 'Taller clásico',
    tplEditorial: 'Editorial a sangre',
    tplSwiss: 'Retícula suiza',

    gridClassic: 'Clásica',
    gridMinimal: 'Minimal',
    gridStrip: 'Lineal',

    pairingMilano: 'Milano',
    pairingZurigo: 'Zurigo',
    pairingParigi: 'Parigi',

    addPhotos: 'Añadir fotos',
    dropWellHint: 'Suelta copias aquí o explora',
    dropFrameHint: 'Suelta una fotografía aquí',
    photoAlt: 'Copia fotográfica',
    usedThisMonth: 'En uso este mes',

    density: 'Densidad de retícula',
    margin: 'Márgenes',
    grain: 'Grano del papel',
    binding: 'Encuadernación',
    bindingSpiral: 'Espiral',
    bindingEyelet: 'Ojal',
    bindingNone: 'Sin',
    perforation: 'Línea de corte',
    weekNumbers: 'Números de semana',
    holidays: 'Festivos nacionales',
    mondayStart: 'Semana desde lunes',
    year: 'Año',
    prevYear: 'Año anterior',
    nextYear: 'Año siguiente',

    inspectPrint: 'Inspeccionar impresión',
    printSheet: 'Imprimir',
    exitInspect: 'Salir',
    studioToggle: 'Estudio',
    close: 'Cerrar',

    inspectorPhoto: 'Fotografía',
    inspectorDay: 'Día',
    inspectorPaper: 'Papel y tonos',

    filterLabel: 'Acabado',
    filterOriginal: 'Original',
    filterWarm: 'Película cálida',
    filterBw: 'B&N editorial',
    filterFaded: 'Lino suave',
    zoom: 'Ampliación',
    resetCrop: 'Restablecer encuadre',
    removePhoto: 'Quitar de la página',
    replacePhoto: 'Sustituir',

    dayNote: 'Nota o aniversario',
    dayNotePlaceholder: 'ej. Inauguración estudio',
    markDay: 'Destacar este día',
    dayPhoto: 'Foto de fondo',
    uploadDayPhoto: 'Subir foto',
    removeDayPhoto: 'Quitar foto',
    accentTone: 'Tono de acento',
    publicHoliday: 'Festivo',
    paperTint: 'Tinte del papel',

    tintCotton: 'Algodón',
    tintLinen: 'Lino',
    tintIvory: 'Marfil',
    tintEcru: 'Crudo',
    tintMist: 'Niebla',

    accentCamel: 'Camello',
    accentMustard: 'Mostaza',
    accentSage: 'Salvia',
    accentSienna: 'Tierra siena',
    accentInk: 'Tinta',

    weekAbbr: 'Sem.',
    monthNavAria: 'Navegación mensual',
    calendarPageAria: 'Lámina del calendario',
    paperMarginAria: 'Margen del papel',
    photoFrameAria: 'Marco fotográfico',
  },
};
