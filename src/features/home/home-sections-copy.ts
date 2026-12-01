import type { Locale } from "@/features/i18n/locale";

interface MethodStep {
  eyebrow: string;
  copy: string;
}

interface Stat {
  value: string;
  label: string;
}

interface WeddingVideoCopy {
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  caption: string;
}

interface VideoPlayerCopy {
  play: string;
  close: string;
}

interface FeaturedVideosCopy {
  eyebrow: string;
  title: string;
  captions: string[];
  player: VideoPlayerCopy;
}

export interface HomeSectionsCopy {
  gridTitle: string;
  aboutCv: string;
  method: {
    eyebrow: string;
    title: string;
    lead: string;
    body: string;
    steps: MethodStep[];
    cta: string;
  };

  stats: {
    ariaLabel: string;
    items: Stat[];
  };
  featuredIn: {
    title: string;
  };
  weddingVideo: WeddingVideoCopy;
  featuredVideos: FeaturedVideosCopy;
  reviews: {
    eyebrow: string;
    title: string;
    intro: string;
    cta: string;
    newlyweds: string;
  };
  faq: {
    intro: string;
  };
  imageAlts: {
    hero: string;
    heroSecondary: string;
    art: string;
    veil: string;
    about: string;
    method: string;
  };
}

export const HOME_SECTIONS_COPY: Record<Locale, HomeSectionsCopy> = {
  it: {
    gridTitle: "MOMENTI VERI, composti con eleganza",
    aboutCv: "Leggi il curriculum (PDF)",
    method: {
      eyebrow: "Il mio metodo",
      title: "IL METODO Fusion",
      lead: "L'eleganza della moda, la naturalezza del reportage.",
      body: "È per questo che le vostre fotografie avranno la cura di un editoriale e la verità di un racconto. Un modo di lavorare costruito in anni di reportage e di fotografia d'autore, pensato per chi desidera immagini belle e insieme autentiche.",
      steps: [
        {
          eyebrow: "Una regia invisibile",
          copy: "Vi guido solo quando serve: una luce, un gesto, un punto in cui fermarvi. Poi mi faccio da parte e lascio accadere la giornata. Per gran parte del tempo non vi accorgerete nemmeno che ci sono.",
        },
        {
          eyebrow: "Il tempo della pellicola",
          copy: "Un rullino ha trentasei scatti, e questo cambia il modo in cui guardo una stanza. Non inseguo la fotografia giusta: la aspetto.",
        },
        {
          eyebrow: "Pellicola e digitale, insieme",
          copy: "Ogni matrimonio lo fotografo su pellicola e in digitale. Non dovete scegliere: la pellicola porta il carattere, il digitale racconta tutto il resto della giornata.",
        },
      ],
      cta: "Leggi tutto il metodo",
    },

    reviews: {
      eyebrow: "Le parole degli sposi",
      title: "Le recensioni, una per una",
      intro: "Storie vere, raccontate con le parole di chi le ha vissute.",
      cta: "Tutte le recensioni",
      newlyweds: "Sposi",
    },
    faq: {
      intro:
        "Le risposte che cercate prima ancora di scrivere: come lavoriamo, gli incontri, le trasferte, i tempi di consegna. Sei in anteprima qui, tutte nella pagina FAQ.",
    },
    stats: {
      ariaLabel: "Numeri e riconoscimenti",
      items: [
        { value: "40+", label: "Riconoscimenti internazionali" },
        { value: "QEP", label: "Qualified European Photographer" },
        { value: "Dal 2012", label: "Matrimoni in Italia e in Austria" },
        { value: "25", label: "Matrimoni l'anno, non di più" },
      ],
    },
    featuredIn: {
      title: "Pubblicato su",
    },
    weddingVideo: {
      eyebrow: "WEDDING FILM",
      title: "Creazione di un video di matrimonio personalizzato",
      text: "Un film che nasce da voi: le vostre parole, i vostri gesti, la luce del giorno che vi appartiene. Nessuna formula precostituita, solo una storia raccontata con il vostro sguardo.",
      cta: "Richiedi un wedding film",
      caption: "Video di matrimonio editato da Stefano Lunardi",
    },
    featuredVideos: {
      eyebrow: "STEFANO LUNARDI",
      title: "VIDEO IN EVIDENZA",
      captions: ["Video reel wedding 2026", "Wedding video V+L", "Cristina e Nicolo wedding movie"],
      player: {
        play: "Riproduci video",
        close: "Chiudi il video",
      },
    },
    imageAlts: {
      hero: "Fotografia di matrimonio fine art — Stefano Lunardi",
      heroSecondary: "Fotografia d'arte — Stefano Lunardi",
      art: "Fotografia d'arte — opera esposta in galleria, Stefano Lunardi",
      veil: "Coppia in bianco e nero che cammina — fotografia fine art di matrimonio, Stefano Lunardi",
      about: "Stefano Lunardi, fotografo di matrimoni fine art, con la sua macchina fotografica",
      method: "Coppia in bianco e nero che cammina — fotografia fine art di matrimonio, Stefano Lunardi",
    },
  },

  es: {
    gridTitle: "MOMENTOS REALES, compuestos con elegancia",
    aboutCv: "Ver el currículum (PDF)",
    method: {
      eyebrow: "Mi método",
      title: "EL MÉTODO Fusion",
      lead: "La elegancia de la moda, la naturalidad del reportaje.",
      body: "Por eso vuestras fotografías tendrán el cuidado de un editorial y la verdad de una historia. Una forma de trabajar construida durante años de reportaje y fotografía de autor, pensada para quien desea imágenes bellas y, al mismo tiempo, auténticas.",
      steps: [
        {
          eyebrow: "Una dirección invisible",
          copy: "Os guío solo cuando hace falta: una luz, un gesto, un punto donde deteneros. Después me aparto y dejo que el día suceda. Casi no notaréis que estoy ahí.",
        },
        {
          eyebrow: "El tiempo de la película",
          copy: "Un carrete tiene treinta y seis disparos, y eso cambia la forma en que miro una sala. No persigo la foto correcta: la espero.",
        },
        {
          eyebrow: "Película y digital, juntos",
          copy: "Cada boda la fotografo en película y en digital. No tenéis que elegir: la película aporta el carácter y el digital cuenta el resto del día.",
        },
      ],
      cta: "Lee todo sobre el método",
    },

    reviews: {
      eyebrow: "Las palabras de los novios",
      title: "Las reseñas, una por una",
      intro: "Historias reales, contadas con las palabras de quienes las vivieron.",
      cta: "Ver todas las reseñas",
      newlyweds: "Novios",
    },
    faq: {
      intro:
        "Las respuestas que buscáis antes incluso de escribir: cómo trabajo, los encuentros, los desplazamientos, los plazos de entrega. Seis aquí, todas en la página de FAQ.",
    },
    stats: {
      ariaLabel: "Cifras y reconocimientos",
      items: [
        { value: "40+", label: "Reconocimientos internacionales" },
        { value: "QEP", label: "Fotógrafo europeo cualificado" },
        { value: "Desde 2012", label: "Bodas en Italia y Austria" },
        { value: "25", label: "Bodas al año, no más" },
      ],
    },
    featuredIn: {
      title: "Publicado en",
    },
    weddingVideo: {
      eyebrow: "WEDDING FILM",
      title: "La creación de un vídeo de boda personalizado",
      text: "Un filme que nace de vosotros: vuestras palabras, vuestros gestos, la luz del día que os pertenece. Ninguna fórmula preestablecida, solo una historia contada con vuestra mirada.",
      cta: "Solicitar un wedding film",
      caption: "Vídeo de boda editado por Stefano Lunardi",
    },
    featuredVideos: {
      eyebrow: "STEFANO LUNARDI",
      title: "VÍDEOS DESTACADOS",
      captions: ["Video reel wedding 2026", "Wedding video V+L", "Cristina e Nicolo wedding movie"],
      player: {
        play: "Reproducir vídeo",
        close: "Cerrar vídeo",
      },
    },
    imageAlts: {
      hero: "Fotografía de boda fine art — Stefano Lunardi",
      heroSecondary: "Fotografía de arte — Stefano Lunardi",
      art: "Fotografía de arte — obra expuesta en galería, Stefano Lunardi",
      veil: "Pareja en blanco y negro caminando — fotografía de boda fine art, Stefano Lunardi",
      about: "Stefano Lunardi, fotógrafo de bodas fine art, con su cámara",
      method: "Pareja en blanco y negro caminando — fotografía de boda fine art, Stefano Lunardi",
    },
  },

  en: {
    gridTitle: "REAL MOMENTS, composed with elegance",
    aboutCv: "View CV (PDF)",
    method: {
      eyebrow: "My method",
      title: "THE Fusion METHOD",
      lead: "Fashion's elegance, reportage's honesty.",
      body: "That is why your photographs will have the care of an editorial and the truth of a story. A way of working built over years of reportage and fine-art photography, made for people who want images that are beautiful and genuine at once.",
      steps: [
        {
          eyebrow: "An invisible direction",
          copy: "I only guide you when it matters: a light, a gesture, a place to pause. Then I step aside and let the day happen. Most of the time you won't even notice I'm there.",
        },
        {
          eyebrow: "The pace of film",
          copy: "A roll holds thirty-six frames, and that changes how I look at a room. I don't chase the right photograph: I wait for it.",
        },
        {
          eyebrow: "Film and digital, together",
          copy: "I photograph every wedding on both film and digital. You don't have to choose: film brings the character, digital tells the rest of the day.",
        },
      ],
      cta: "Read the whole method",
    },

    reviews: {
      eyebrow: "Words from the newlyweds",
      title: "The reviews, one by one",
      intro: "Real stories, told in the words of the people who lived them.",
      cta: "Read all reviews",
      newlyweds: "Newlyweds",
    },
    faq: {
      intro:
        "The answers you look for before you even write: how I work, the meetings, the travel, the delivery times. Six here, all of them on the FAQ page.",
    },
    stats: {
      ariaLabel: "Numbers and awards",
      items: [
        { value: "40+", label: "International awards" },
        { value: "QEP", label: "Qualified European Photographer" },
        { value: "Since 2012", label: "Weddings in Italy and Austria" },
        { value: "25", label: "Weddings a year, no more" },
      ],
    },
    featuredIn: {
      title: "Featured in",
    },
    weddingVideo: {
      eyebrow: "WEDDING FILM",
      title: "Creating a personalized wedding video",
      text: "A film made from you: your words, your gestures, the light of a day that belongs to you. No ready-made formula, only a story told through your own way of seeing.",
      cta: "Request a wedding film",
      caption: "Wedding film edited by Stefano Lunardi",
    },
    featuredVideos: {
      eyebrow: "STEFANO LUNARDI",
      title: "FEATURED VIDEOS",
      captions: ["Video reel wedding 2026", "Wedding video V+L", "Cristina e Nicolo wedding movie"],
      player: {
        play: "Play video",
        close: "Close video",
      },
    },
    imageAlts: {
      hero: "Fine-art wedding photograph — Stefano Lunardi",
      heroSecondary: "Fine-art photograph — Stefano Lunardi",
      art: "Fine-art photograph — work exhibited in a gallery, Stefano Lunardi",
      veil: "Black-and-white couple walking — fine-art wedding photograph, Stefano Lunardi",
      about: "Stefano Lunardi, fine-art wedding photographer, with his camera",
      method: "Black-and-white couple walking — fine-art wedding photograph, Stefano Lunardi",
    },
  },

  de: {
    gridTitle: "ECHTE MOMENTE, mit Eleganz komponiert",
    aboutCv: "Lebenslauf ansehen (PDF)",
    method: {
      eyebrow: "Meine Methode",
      title: "DIE Fusion-METHODE",
      lead: "Die Eleganz der Mode, die Natürlichkeit des Reportage-Stils.",
      body: "Deshalb bekommen Ihre Fotos die Sorgfalt eines Editorials und die Wahrheit einer Geschichte. Eine Arbeitsweise, die über Jahre in Reportage und künstlerischer Fotografie gewachsen ist – für Menschen, die Bilder möchten, die zugleich schön und echt sind.",
      steps: [
        {
          eyebrow: "Unsichtbare Regie",
          copy: "Ich führe Sie nur, wenn es nötig ist: ein Licht, eine Geste, ein Punkt zum Innehalten. Danach trete ich zur Seite und lasse den Tag geschehen. Die meiste Zeit merken Sie gar nicht, dass ich da bin.",
        },
        {
          eyebrow: "Die Zeit des Films",
          copy: "Eine Rolle hat sechsunddreißig Aufnahmen – und das verändert, wie ich einen Raum ansehe. Ich jage nicht das richtige Foto: ich warte darauf.",
        },
        {
          eyebrow: "Film und Digital, zusammen",
          copy: "Jede Hochzeit fotografier ich auf Film und digital. Sie müssen sich nicht entscheiden: der Film bringt den Charakter, das Digitalfoto erzählt den Rest des Tages.",
        },
      ],
      cta: "Die ganze Methode lesen",
    },

    reviews: {
      eyebrow: "Worte der Brautpaare",
      title: "Die Rezensionen, eine nach der anderen",
      intro: "Echte Geschichten, erzählt mit den Worten derer, die sie erlebt haben.",
      cta: "Alle Rezensionen lesen",
      newlyweds: "Brautpaar",
    },
    faq: {
      intro:
        "Die Antworten, die Sie suchen, bevor Sie überhaupt schreiben: wie ich arbeite, die Treffen, die Anreise, die Lieferzeiten. Sechs hier, alle auf der FAQ-Seite.",
    },
    stats: {
      ariaLabel: "Zahlen und Auszeichnungen",
      items: [
        { value: "40+", label: "Internationale Auszeichnungen" },
        { value: "QEP", label: "Qualified European Photographer" },
        { value: "Seit 2012", label: "Hochzeiten in Italien und Österreich" },
        { value: "25", label: "Hochzeiten pro Jahr, nicht mehr" },
      ],
    },
    featuredIn: {
      title: "Veröffentlicht in",
    },
    weddingVideo: {
      eyebrow: "WEDDING FILM",
      title: "Die Erstellung eines individuellen Hochzeitsvideos",
      text: "Ein Film, der aus Ihnen entsteht: Ihre Worte, Ihre Gesten, das Licht eines Tages, der Ihnen gehört. Keine vorgefertigte Formel – nur eine Geschichte, erzählt mit Ihrem Blick.",
      cta: "Ein Hochzeitsvideo anfragen",
      caption: "Hochzeitsfilm, geschnitten von Stefano Lunardi",
    },
    featuredVideos: {
      eyebrow: "STEFANO LUNARDI",
      title: "VIDEOS IM FOKUS",
      captions: ["Video reel wedding 2026", "Wedding video V+L", "Cristina e Nicolo wedding movie"],
      player: {
        play: "Video abspielen",
        close: "Video schließen",
      },
    },
    imageAlts: {
      hero: "Fine-Art-Hochzeitsfoto — Stefano Lunardi",
      heroSecondary: "Kunstfoto — Stefano Lunardi",
      art: "Kunstfoto — in einer Galerie ausgestelltes Werk, Stefano Lunardi",
      veil: "Schwarz-weißes Paar beim Spaziergang — Fine-Art-Hochzeitsfoto, Stefano Lunardi",
      about: "Stefano Lunardi, Fine-Art-Hochzeitsfotograf, mit seiner Kamera",
      method: "Schwarz-weißes Paar beim Spaziergang — Fine-Art-Hochzeitsfoto, Stefano Lunardi",
    },
  },
};

/** The CMS stores the Italian source string; a translated overlay may replace it. */
export function localizedGridTitle(locale: Locale, cmsTitle: string): string {
  const fallback = HOME_SECTIONS_COPY[locale].gridTitle;
  if (!cmsTitle) return fallback;
  if (locale === "it") return cmsTitle;
  return cmsTitle === HOME_SECTIONS_COPY.it.gridTitle ? fallback : cmsTitle;
}
