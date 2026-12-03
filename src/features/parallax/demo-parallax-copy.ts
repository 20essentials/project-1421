import type { Locale } from "@/features/i18n/locale";

export interface DemoSceneCopy {
  collection: string;
  title: string;
  text: string;
  alt: string;
}

export interface DemoParallaxCopy {
  seoTitle: string;
  seoDescription: string;
  page: {
    eyebrow: string;
    title: string;
    intro: string;
  };
  railLabel: string;
  sceneLabel: string;
  scroll: string;
  outro: {
    eyebrow: string;
    title: string;
    text: string;
    cta: string;
  };
  scenes: DemoSceneCopy[];
}

export const DEMO_PARALLAX_COPY: Record<Locale, DemoParallaxCopy> = {
  it: {
    seoTitle: "Dimostrazione — Stefano Lunardi",
    seoDescription:
      "Sette immagini del portfolio in una sequenza parallax: scorri e ogni scatto diventa una scena.",
    page: {
      eyebrow: "Dimostrazione · 07 scene",
      title: "Il portfolio, in movimento",
      intro:
        "Sette immagini dal portfolio di Stefano Lunardi, una dopo l'altra. Scorri: lo sfondo si muove più lento del testo e ogni scatto diventa una scena.",
    },
    railLabel: "Vai a una scena della dimostrazione",
    sceneLabel: "Scena",
    scroll: "Scorri",
    outro: {
      eyebrow: "Fine della dimostrazione",
      title: "Ora tocca a te",
      text: "Le storie complete, divise per collezione, ti aspettano nel portfolio.",
      cta: "Apri il portfolio",
    },
    scenes: [
      {
        collection: "Artistiche matrimoni",
        title: "Il primo sguardo",
        text: "Prima delle parole, c'è un gesto. Un velo che si muove, una luce che lo incontra: il matrimonio raccontato come immagine.",
        alt: "Fotografia di matrimonio della collezione Artistiche matrimoni",
      },
      {
        collection: "Autentiche e naturali",
        title: "L'attimo vero",
        text: "Le emozioni non si posano. Si colgono mentre accadono, senza pose e senza rumore.",
        alt: "Fotografia di matrimonio della collezione Autentiche e naturali",
      },
      {
        collection: "Eleganti e iconiche",
        title: "Dall'alto",
        text: "Un cambio di prospettiva trasforma la folla in una geometria e una giornata in un ricordo.",
        alt: "Fotografia aerea della collezione Eleganti e iconiche",
      },
      {
        collection: "Autentiche e naturali",
        title: "La luce tra le mani",
        text: "Ogni fotografia è una piccola promessa: trattenere ciò che altrimenti scivolerebbe via.",
        alt: "Fotografia di matrimonio della collezione Autentiche e naturali",
      },
      {
        collection: "Artistiche matrimoni",
        title: "Composizione",
        text: "Linee, silenzi e sguardi. Ciò che conta resta dentro un quadro, anche quando la scena si muove.",
        alt: "Ritratto della collezione Artistiche matrimoni",
      },
      {
        collection: "Eleganti e iconiche",
        title: "Venezia, controluce",
        text: "Acqua, pietra e riflessi: la città diventa lo specchio di una storia che continua.",
        alt: "Fotografia aerea della collezione Eleganti e iconiche",
      },
      {
        collection: "Autentiche e naturali",
        title: "Ciò che resta",
        text: "Quando la festa finisce, restano le immagini. Ed è lì che la memoria comincia.",
        alt: "Fotografia di matrimonio della collezione Autentiche e naturali",
      },
    ],
  },

  es: {
    seoTitle: "Demostración — Stefano Lunardi",
    seoDescription:
      "Siete imágenes del portfolio en una secuencia parallax: desplázate y cada foto se convierte en una escena.",
    page: {
      eyebrow: "Demostración · 07 escenas",
      title: "El portfolio, en movimiento",
      intro:
        "Siete imágenes del portfolio de Stefano Lunardi, una detrás de otra. Desplázate: el fondo se mueve más despacio que el texto y cada foto se convierte en una escena.",
    },
    railLabel: "Ir a una escena de la demostración",
    sceneLabel: "Escena",
    scroll: "Desplázate",
    outro: {
      eyebrow: "Fin de la demostración",
      title: "Ahora te toca a ti",
      text: "Las historias completas, divididas por colecciones, te esperan en el portfolio.",
      cta: "Abrir el portfolio",
    },
    scenes: [
      {
        collection: "Matrimonios artísticos",
        title: "La primera mirada",
        text: "Antes de las palabras, hay un gesto. Un velo que se mueve, una luz que lo encuentra: el matrimonio contado como imagen.",
        alt: "Fotografía de boda de la colección Matrimonios artísticos",
      },
      {
        collection: "Auténticos y naturales",
        title: "El momento verdadero",
        text: "Las emociones no se detienen. Se capturan mientras suceden, sin poses y sin ruido.",
        alt: "Fotografía de boda de la colección Auténticos y naturales",
      },
      {
        collection: "Elegantes e icónicos",
        title: "Desde arriba",
        text: "Un cambio de perspectiva convierte a la gente en geometría y un día en un recuerdo.",
        alt: "Fotografía aérea de la colección Elegantes e icónicos",
      },
      {
        collection: "Auténticos y naturales",
        title: "La luz entre las manos",
        text: "Cada fotografía es una pequeña promesa: retener lo que de otro modo se escaparía.",
        alt: "Fotografía de boda de la colección Auténticos y naturales",
      },
      {
        collection: "Matrimonios artísticos",
        title: "Composición",
        text: "Líneas, silencios y miradas. Lo que importa se queda dentro de un cuadro, aunque la escena se mueva.",
        alt: "Retrato de la colección Matrimonios artísticos",
      },
      {
        collection: "Elegantes e icónicos",
        title: "Venecia, contraluz",
        text: "Agua, piedra y reflejos: la ciudad se convierte en el espejo de una historia que continúa.",
        alt: "Fotografía aérea de la colección Elegantes e icónicos",
      },
      {
        collection: "Auténticos y naturales",
        title: "Lo que queda",
        text: "Cuando la fiesta termina, quedan las imágenes. Y es ahí donde empieza la memoria.",
        alt: "Fotografía de boda de la colección Auténticos y naturales",
      },
    ],
  },

  en: {
    seoTitle: "Demonstration — Stefano Lunardi",
    seoDescription:
      "Seven portfolio images in a parallax sequence: scroll and every shot becomes a scene.",
    page: {
      eyebrow: "Demonstration · 07 scenes",
      title: "The portfolio, in motion",
      intro:
        "Seven images from Stefano Lunardi's portfolio, one after another. Scroll: the background moves more slowly than the text and every shot becomes a scene.",
    },
    railLabel: "Go to a scene in the demonstration",
    sceneLabel: "Scene",
    scroll: "Scroll",
    outro: {
      eyebrow: "End of the demonstration",
      title: "Now it's your turn",
      text: "The complete stories, divided by collection, are waiting for you in the portfolio.",
      cta: "Open the portfolio",
    },
    scenes: [
      {
        collection: "Artistic weddings",
        title: "The first glance",
        text: "Before the words, there is a gesture. A veil moving, light finding it: a wedding told as an image.",
        alt: "Wedding photograph from the Artistic weddings collection",
      },
      {
        collection: "Authentic and natural",
        title: "The real moment",
        text: "Emotions don't stand still. They are caught as they happen, with no posing and no noise.",
        alt: "Wedding photograph from the Authentic and natural collection",
      },
      {
        collection: "Elegant and iconic",
        title: "From above",
        text: "A change of perspective turns a crowd into geometry and a day into a memory.",
        alt: "Aerial photograph from the Elegant and iconic collection",
      },
      {
        collection: "Authentic and natural",
        title: "Light in their hands",
        text: "Every photograph is a small promise: holding on to what would otherwise slip away.",
        alt: "Wedding photograph from the Authentic and natural collection",
      },
      {
        collection: "Artistic weddings",
        title: "Composition",
        text: "Lines, silences and glances. What matters stays inside a frame, even as the scene moves.",
        alt: "Portrait from the Artistic weddings collection",
      },
      {
        collection: "Elegant and iconic",
        title: "Venice, backlit",
        text: "Water, stone and reflections: the city becomes the mirror of a story that goes on.",
        alt: "Aerial photograph from the Elegant and iconic collection",
      },
      {
        collection: "Authentic and natural",
        title: "What remains",
        text: "When the celebration ends, the images remain. And that is where memory begins.",
        alt: "Wedding photograph from the Authentic and natural collection",
      },
    ],
  },

  de: {
    seoTitle: "Demonstration — Stefano Lunardi",
    seoDescription:
      "Sieben Portfolio-Bilder in einer Parallax-Folge: scrolle und jedes Bild wird zur Szene.",
    page: {
      eyebrow: "Demonstration · 07 Szenen",
      title: "Das Portfolio in Bewegung",
      intro:
        "Sieben Bilder aus dem Portfolio von Stefano Lunardi, eines nach dem anderen. Scrolle: Der Hintergrund bewegt sich langsamer als der Text und jedes Bild wird zur Szene.",
    },
    railLabel: "Zu einer Szene der Demonstration springen",
    sceneLabel: "Szene",
    scroll: "Scrollen",
    outro: {
      eyebrow: "Ende der Demonstration",
      title: "Jetzt bist du dran",
      text: "Die vollständigen Geschichten, nach Kollektionen geordnet, warten im Portfolio auf dich.",
      cta: "Portfolio öffnen",
    },
    scenes: [
      {
        collection: "Künstlerische Hochzeiten",
        title: "Der erste Blick",
        text: "Vor den Worten gibt es eine Geste. Ein Schleier, der sich bewegt, ein Licht, das ihn findet: eine Hochzeit als Bild erzählt.",
        alt: "Hochzeitsfoto aus der Kollektion Künstlerische Hochzeiten",
      },
      {
        collection: "Authentisch und natürlich",
        title: "Der echte Moment",
        text: "Gefühle bleiben nicht stehen. Sie werden eingefangen, während sie passieren – ohne Posen, ohne Lärm.",
        alt: "Hochzeitsfoto aus der Kollektion Authentisch und natürlich",
      },
      {
        collection: "Elegant und ikonisch",
        title: "Von oben",
        text: "Ein Wechsel der Perspektive verwandelt die Menge in Geometrie und einen Tag in eine Erinnerung.",
        alt: "Luftaufnahme aus der Kollektion Elegant und ikonisch",
      },
      {
        collection: "Authentisch und natürlich",
        title: "Licht in den Händen",
        text: "Jedes Foto ist ein kleines Versprechen: festhalten, was sonst entgleiten würde.",
        alt: "Hochzeitsfoto aus der Kollektion Authentisch und natürlich",
      },
      {
        collection: "Künstlerische Hochzeiten",
        title: "Komposition",
        text: "Linien, Stille und Blicke. Was zählt, bleibt im Bild, auch wenn die Szene sich bewegt.",
        alt: "Porträt aus der Kollektion Künstlerische Hochzeiten",
      },
      {
        collection: "Elegant und ikonisch",
        title: "Venedig, gegen das Licht",
        text: "Wasser, Stein und Spiegelungen: die Stadt wird zum Spiegel einer Geschichte, die weitergeht.",
        alt: "Luftaufnahme aus der Kollektion Elegant und ikonisch",
      },
      {
        collection: "Authentisch und natürlich",
        title: "Was bleibt",
        text: "Wenn das Fest vorbei ist, bleiben die Bilder. Und genau da beginnt die Erinnerung.",
        alt: "Hochzeitsfoto aus der Kollektion Authentisch und natürlich",
      },
    ],
  },
};
