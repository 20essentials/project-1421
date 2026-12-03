// Landing "sposi" copy — one structure, four authored locales (en/es/it/de).
// The landing is a conversion page: every string here is final copy, not a label
// lookup from SiteChrome. Dynamic content (form, FAQ, reviews, portfolio images)
// keeps coming from the dashboard apps; only this narration is code-owned.
import { DEFAULT_LOCALE, type Locale } from "@/features/i18n/locale";

export interface LandingMenuAnchor {
  /** Target section id (without "#"). */
  id: string;
  label: string;
}

export interface LandingStep {
  n: string;
  title: string;
  text: string;
}

export interface LandingCopy {
  menu: {
    anchors: LandingMenuAnchor[];
    skip: string;
    cta: string;
    openMenu: string;
    closeMenu: string;
    fullMenuAria: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    sub: string;
    cta: string;
  };
  stefano: {
    eyebrow: string;
    title: string;
    body: string[];
    stats: { value: string; label: string }[];
  };
  message: {
    quote: string;
    author: string;
  };
  metodo: {
    eyebrow: string;
    title: string;
    steps: LandingStep[];
  };
  portfolio: {
    eyebrow: string;
    title: string;
    intro: string;
    cta: string;
    lightboxClose: string;
  };
  recensioni: {
    eyebrow: string;
    title: string;
    cta: string;
  };
  faq: {
    eyebrow: string;
    title: string;
  };
  final: {
    title: string;
    text: string;
    privacyPrefix: string;
    privacyLinkLabel: string;
    privacySuffix: string;
    privacyError: string;
  };
  /** Minimal landing footer: an invitation to the full site. */
  invite: {
    text: string;
    linkLabel: string;
  };
}

/** The reviews (ids from features/reviews) quoted in the recensioni section, per locale. */
export const LANDING_REVIEW_IDS: Record<Locale, number[]> = {
  en: [6, 2, 10],
  it: [1, 3, 4],
  es: [6, 2, 10],
  de: [6, 2, 10],
};

/** FAQ slugs (features/faq) quoted in the FAQ section, per locale, in display order. */
export const LANDING_FAQ_SLUGS: Record<Locale, string[]> = {
  en: [
    "dove-lavori-come",
    "parli-tedesco-e",
    "quanti-matrimoni-fai",
    "quanto-costa-un",
    "ci-incontriamo-prima",
    "non-siamo-a-nostro",
  ],
  it: [
    "dove-lavori-come",
    "parli-tedesco-e",
    "quanti-matrimoni-fai",
    "quanto-costa-un",
    "ci-incontriamo-prima",
    "non-siamo-a-nostro",
  ],
  es: [
    "dove-lavori-come",
    "parli-tedesco-e",
    "quanti-matrimoni-fai",
    "quanto-costa-un",
    "ci-incontriamo-prima",
    "non-siamo-a-nostro",
  ],
  de: [
    "dove-lavori-come",
    "parli-tedesco-e",
    "quanti-matrimoni-fai",
    "quanto-costa-un",
    "ci-incontriamo-prima",
    "non-siamo-a-nostro",
  ],
};

/** Section ids — also the anchor targets of the floating menu. */
export const LANDING_SECTION_IDS = {
  stefano: "stefano",
  metodo: "metodo",
  portfolio: "portfolio",
  recensioni: "recensioni",
  faq: "faq",
  modulo: "modulo",
} as const;

const ANCHOR_IDS = [
  LANDING_SECTION_IDS.stefano,
  LANDING_SECTION_IDS.metodo,
  LANDING_SECTION_IDS.portfolio,
  LANDING_SECTION_IDS.recensioni,
  LANDING_SECTION_IDS.faq,
] as const;

const EN: LandingCopy = {
  menu: {
    anchors: ANCHOR_IDS.map((id, i) => ({
      id,
      label: ["Stefano", "The method", "Portfolio", "Reviews", "FAQ"][i],
    })),
    skip: "Skip to content",
    cta: "Check availability",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    fullMenuAria: "Landing menu",
  },
  hero: {
    eyebrow: "Wedding photographer in Italy",
    title: "Your wedding, told with truth and elegance",
    sub: "I photograph the real emotions of your day with a discreet, natural presence — so you can live every moment and keep it forever.",
    cta: "Check availability",
  },
  stefano: {
    eyebrow: "Who I am",
    title: "Hi, I'm Stefano Lunardi.",
    body: [
      "For over fourteen years I have photographed weddings across Italy and Europe with a quiet, editorial eye: reportage throughout the day, plus one short, carefully directed portrait session in the best light.",
      "I shoot digital and medium-format film, I speak fluent English and I work with international couples, wedding planners and luxury venues. One photographer, one vision — from the first call to the final album.",
    ],
    stats: [
      { value: "2012", label: "photographing weddings since" },
      { value: "400+", label: "weddings documented" },
      { value: "12", label: "countries" },
      { value: "25", label: "weddings a year, maximum" },
    ],
  },
  message: {
    quote: "The most beautiful photographs are the ones that let you feel the moment all over again.",
    author: "Stefano Lunardi",
  },
  metodo: {
    eyebrow: "The method",
    title: "A clear way of working.",
    steps: [
      { n: "01", title: "We meet.", text: "A video call to talk about your day, your venue and what matters most to you." },
      { n: "02", title: "Planning.", text: "I study your venue, its light and the timeline, and coordinate with your planner so the day flows effortlessly." },
      { n: "03", title: "The wedding day.", text: "Discreet reportage all day long, with one short editorial portrait session at the best light." },
      { n: "04", title: "Delivery.", text: "A private online gallery with carefully edited images, and handcrafted Italian fine art albums." },
    ],
  },
  portfolio: {
    eyebrow: "Portfolio",
    title: "Every frame is a painting.",
    intro: "Real moments, editorial portraits and aerials from weddings in Italy and abroad.",
    cta: "View the full portfolio",
    lightboxClose: "Close",
  },
  recensioni: {
    eyebrow: "Reviews",
    title: "What couples say",
    cta: "Read all the reviews",
  },
  faq: {
    eyebrow: "FAQ",
    title: "The questions you always ask me",
  },
  final: {
    title: "If your day deserves to be photographed like this, write to me.",
    text: "I reply personally within 48 hours. I take a maximum of 25 weddings a year.",
    privacyPrefix: "I have read the ",
    privacyLinkLabel: "privacy policy",
    privacySuffix: ".",
    privacyError: "You must accept the privacy policy to send your request.",
  },
  invite: { text: "Looking for more stories?", linkLabel: "Explore the full site" },
};

const IT: LandingCopy = {
  menu: {
    anchors: ANCHOR_IDS.map((id, i) => ({
      id,
      label: ["Stefano", "Il metodo", "Portfolio", "Recensioni", "FAQ"][i],
    })),
    skip: "Salta al contenuto",
    cta: "Verifica disponibilità",
    openMenu: "Apri menu",
    closeMenu: "Chiudi menu",
    fullMenuAria: "Menu della pagina",
  },
  hero: {
    eyebrow: "Fotografo di matrimoni in Italia",
    title: "Il tuo matrimonio, raccontato con verità ed eleganza",
    sub: "Fotografo le emozioni vere del vostro giorno con una presenza discreta e naturale — per lasciarvi vivere ogni momento e custodirlo per sempre.",
    cta: "Verifica disponibilità",
  },
  stefano: {
    eyebrow: "Chi sono",
    title: "Ciao, sono Stefano Lunardi.",
    body: [
      "Da oltre quattordici anni fotografo matrimoni in Italia e in Europa con uno sguardo editoriale e discreto: reportage per tutta la giornata e un breve momento di ritratti curati, nella luce migliore.",
      "Scatto in digitale e in pellicola medio formato, parlo inglese e lavoro con coppie internazionali, wedding planner e location di lusso. Un solo fotografo, una sola visione — dalla prima chiamata all'album finale.",
    ],
    stats: [
      { value: "2012", label: "fotografo matrimoni dal" },
      { value: "400+", label: "matrimoni raccontati" },
      { value: "12", label: "paesi" },
      { value: "25", label: "matrimoni l'anno, al massimo" },
    ],
  },
  message: {
    quote: "Le fotografie più belle sono quelle che ti fanno rivivere l'emozione.",
    author: "Stefano Lunardi",
  },
  metodo: {
    eyebrow: "Il metodo",
    title: "Un modo di lavorare chiaro.",
    steps: [
      { n: "01", title: "Ci conosciamo.", text: "Una videochiamata per parlare del vostro giorno, della location e di ciò che conta di più per voi." },
      { n: "02", title: "Pianificazione.", text: "Studio la location, la luce e i tempi, e mi coordino con il wedding planner perché la giornata scorra senza intoppi." },
      { n: "03", title: "Il giorno del matrimonio.", text: "Reportage discreto per tutta la giornata e un breve momento di ritratti editoriali nella luce migliore." },
      { n: "04", title: "Consegna.", text: "Una gallery online privata con le fotografie curate una a una, e album fine art artigianali italiani." },
    ],
  },
  portfolio: {
    eyebrow: "Portfolio",
    title: "Ogni fotogramma è un dipinto.",
    intro: "Momenti veri, ritratti editoriali e aeree da matrimoni in Italia e nel mondo.",
    cta: "Vedi tutto il portfolio",
    lightboxClose: "Chiudi",
  },
  recensioni: {
    eyebrow: "Recensioni",
    title: "Cosa dicono gli sposi",
    cta: "Leggi tutte le recensioni",
  },
  faq: {
    eyebrow: "FAQ",
    title: "Le domande che mi fate sempre",
  },
  final: {
    title: "Se il vostro giorno merita fotografie così, scrivetemi.",
    text: "Rispondo personalmente entro 48 ore. Accetto al massimo 25 matrimoni l'anno.",
    privacyPrefix: "Ho letto l'",
    privacyLinkLabel: "informativa privacy",
    privacySuffix: ".",
    privacyError: "Devi accettare l'informativa privacy per inviare la richiesta.",
  },
  invite: { text: "Vuoi conoscere tutte le storie?", linkLabel: "Esplora il sito completo" },
};

const ES: LandingCopy = {
  menu: {
    anchors: ANCHOR_IDS.map((id, i) => ({
      id,
      label: ["Stefano", "El método", "Portfolio", "Opiniones", "FAQ"][i],
    })),
    skip: "Ir al contenido",
    cta: "Comprobar disponibilidad",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    fullMenuAria: "Menú de la página",
  },
  hero: {
    eyebrow: "Fotógrafo de bodas en Italia",
    title: "Vuestra boda, contada con verdad y elegancia",
    sub: "Fotografío las emociones reales de vuestro día con una presencia discreta y natural — para que viváis cada momento y lo conservéis para siempre.",
    cta: "Comprobar disponibilidad",
  },
  stefano: {
    eyebrow: "Quién soy",
    title: "Hola, soy Stefano Lunardi.",
    body: [
      "Desde hace más de catorce años fotografío bodas en Italia y Europa con una mirada editorial y discreta: reportaje durante todo el día y un breve momento de retratos cuidados, con la mejor luz.",
      "Trabajo en digital y en película de formato medio, hablo inglés y colaboro con parejas internacionales, wedding planners y lugares de lujo. Un solo fotógrafo, una sola visión: desde la primera llamada hasta el álbum final.",
    ],
    stats: [
      { value: "2012", label: "fotografiando bodas desde" },
      { value: "400+", label: "bodas documentadas" },
      { value: "12", label: "países" },
      { value: "25", label: "bodas al año, como máximo" },
    ],
  },
  message: {
    quote: "Las fotografías más bellas son las que te hacen revivir el momento.",
    author: "Stefano Lunardi",
  },
  metodo: {
    eyebrow: "El método",
    title: "Una forma de trabajar clara.",
    steps: [
      { n: "01", title: "Nos conocemos.", text: "Una videollamada para hablar de vuestro día, del lugar y de lo que más os importa." },
      { n: "02", title: "Planificación.", text: "Estudio el lugar, su luz y los tiempos, y me coordino con vuestro planner para que todo fluya sin contratiempos." },
      { n: "03", title: "El día de la boda.", text: "Reportaje discreto durante todo el día y un breve momento de retratos editoriales con la mejor luz." },
      { n: "04", title: "Entrega.", text: "Una galería online privada con las fotografías editadas una a una, y álbumes fine art hechos a mano por artesanos italianos." },
    ],
  },
  portfolio: {
    eyebrow: "Portfolio",
    title: "Cada fotograma es un cuadro.",
    intro: "Momentos reales, retratos editoriales y tomas aéreas de bodas en Italia y en el mundo.",
    cta: "Ver el portfolio completo",
    lightboxClose: "Cerrar",
  },
  recensioni: {
    eyebrow: "Opiniones",
    title: "Lo que dicen los novios",
    cta: "Leer todas las opiniones",
  },
  faq: {
    eyebrow: "FAQ",
    title: "Las preguntas que siempre me hacéis",
  },
  final: {
    title: "Si vuestro día merece fotografiarse así, escribidme.",
    text: "Respondo personalmente en 48 horas. Acepto un máximo de 25 bodas al año.",
    privacyPrefix: "He leído la ",
    privacyLinkLabel: "política de privacidad",
    privacySuffix: ".",
    privacyError: "Debéis aceptar la política de privacidad para enviar la solicitud.",
  },
  invite: { text: "¿Quieres ver todas las historias?", linkLabel: "Descubre el sitio completo" },
};

const DE: LandingCopy = {
  menu: {
    anchors: ANCHOR_IDS.map((id, i) => ({
      id,
      label: ["Stefano", "Die Methode", "Portfolio", "Stimmen", "FAQ"][i],
    })),
    skip: "Zum Inhalt springen",
    cta: "Verfügbarkeit anfragen",
    openMenu: "Menü öffnen",
    closeMenu: "Menü schließen",
    fullMenuAria: "Menü der Seite",
  },
  hero: {
    eyebrow: "Hochzeitsfotograf in Italien",
    title: "Eure Hochzeit, erzählt mit Wahrheit und Eleganz",
    sub: "Ich fotografiere die echten Emotionen eures Tages mit einer ruhigen, natürlichen Präsenz — damit ihr jeden Moment leben und für immer behalten könnt.",
    cta: "Verfügbarkeit anfragen",
  },
  stefano: {
    eyebrow: "Wer ich bin",
    title: "Hallo, ich bin Stefano Lunardi.",
    body: [
      "Seit über vierzehn Jahren fotografiere ich Hochzeiten in Italien und Europa mit einem ruhigen, editoriellen Blick: Reportage über den ganzen Tag und einen kurzen, sorgfältig gestalteten Portraitmoment im besten Licht.",
      "Ich arbeite digital und mit Mittelformatfilm, spreche fließend Englisch und begleite internationale Paare, Hochzeitsplaner und Luxusvenues. Ein Fotograf, eine Bildsprache — vom ersten Anruf bis zum fertigen Album.",
    ],
    stats: [
      { value: "2012", label: "Hochzeitsfotograf seit" },
      { value: "400+", label: "dokumentierte Hochzeiten" },
      { value: "12", label: "Länder" },
      { value: "25", label: "Hochzeiten pro Jahr, maximal" },
    ],
  },
  message: {
    quote: "Die schönsten Fotografien sind die, mit denen man den Moment noch einmal fühlen kann.",
    author: "Stefano Lunardi",
  },
  metodo: {
    eyebrow: "Die Methode",
    title: "Eine klare Art zu arbeiten.",
    steps: [
      { n: "01", title: "Wir lernen uns kennen.", text: "Ein Videoanruf über euren Tag, eure Location und das, was euch am wichtigsten ist." },
      { n: "02", title: "Planung.", text: "Ich studiere Location, Licht und Zeitplan und stimme mich mit eurem Planner ab, damit alles reibungslos läuft." },
      { n: "03", title: "Der Hochzeitstag.", text: "Diskrete Reportage über den ganzen Tag und ein kurzer, editorieller Portraitmoment im besten Licht." },
      { n: "04", title: "Lieferung.", text: "Eine private Online-Galerie mit sorgfältig bearbeiteten Bildern und handgefertigten italienischen Fine-Art-Alben." },
    ],
  },
  portfolio: {
    eyebrow: "Portfolio",
    title: "Jedes Bild ist ein Gemälde.",
    intro: "Echte Momente, editorielle Porträts und Luftaufnahmen von Hochzeiten in Italien und darüber hinaus.",
    cta: "Zum kompletten Portfolio",
    lightboxClose: "Schließen",
  },
  recensioni: {
    eyebrow: "Stimmen",
    title: "Was Paare sagen",
    cta: "Alle Rezensionen lesen",
  },
  faq: {
    eyebrow: "FAQ",
    title: "Die Fragen, die ihr mir immer stellt",
  },
  final: {
    title: "Wenn euer Tag so fotografiert werden verdient, schreibt mir.",
    text: "Ich antworte persönlich innerhalb von 48 Stunden. Ich nehme maximal 25 Hochzeiten pro Jahr an.",
    privacyPrefix: "Ich habe die ",
    privacyLinkLabel: "Datenschutzerklärung",
    privacySuffix: " gelesen.",
    privacyError: "Ihr müsst die Datenschutzerklärung akzeptieren, um die Anfrage zu senden.",
  },
  invite: { text: "Mehr Geschichten entdecken?", linkLabel: "Zur ganzen Website" },
};

export const LANDING_COPY: Record<Locale, LandingCopy> = { en: EN, it: IT, es: ES, de: DE };

export function landingCopy(locale: Locale): LandingCopy {
  return LANDING_COPY[locale] ?? LANDING_COPY[DEFAULT_LOCALE];
}
