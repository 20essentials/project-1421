// Static per-locale UI copy for the blog surfaces the CMS labels don't cover (SiteChrome has no
// keys for these): the related-posts heading, the "min read" meta suffix, the engagement row and
// the comments/likes islands. Italian keeps the shipped strings ("min read", "Comments"…) because
// that is the base design; es/en/de are translated. A locale with no entry falls back to Italian.
import { DEFAULT_LOCALE, type Locale } from "@/features/i18n/locale";

export interface BlogUiCopy {
  /** Heading above the related-posts cards ("Altri racconti"). */
  relatedPosts: string;
  /** Meta-line suffix after the minutes ("4 min read"). */
  minRead: string;
  /** Engagement-row and byline count units, singular/plural. */
  viewsOne: string;
  viewsMany: string;
  commentsOne: string;
  commentsMany: string;
  likesOne: string;
  likesMany: string;
  like: string;
  liked: string;
  /** Comments island. */
  commentsHeading: string;
  sortLabel: string;
  newestFirst: string;
  oldestFirst: string;
  writeComment: string;
  writeReply: string;
  submitComment: string;
  cancel: string;
  delete: string;
  reply: string;
  beFirst: string;
  signInToComment: string;
  signInLink: string;
  /** Prefix before the parent author's name ("replying to Maria"). */
  replyingTo: string;
  awaitingApproval: string;
  commentDeleted: string;
  loadMoreComments: string;
  loading: string;
  /** "Show {n} replies" — {n} placeholder, singular/plural templates. */
  showReplyOne: string;
  showReplyMany: string;
  showMoreReplies: string;
}

const en: BlogUiCopy = {
  relatedPosts: "More stories",
  minRead: "min read",
  viewsOne: "view",
  viewsMany: "views",
  commentsOne: "comment",
  commentsMany: "comments",
  likesOne: "like",
  likesMany: "likes",
  like: "Like",
  liked: "Liked",
  commentsHeading: "Comments",
  sortLabel: "Sort",
  newestFirst: "Newest first",
  oldestFirst: "Oldest first",
  writeComment: "Write a comment…",
  writeReply: "Write a reply…",
  submitComment: "Post",
  cancel: "Cancel",
  delete: "Delete",
  reply: "Reply",
  beFirst: "Be the first to comment.",
  signInToComment: "to comment on this post.",
  signInLink: "Sign in",
  replyingTo: "replying to",
  awaitingApproval: "Awaiting approval",
  commentDeleted: "This comment was deleted.",
  loadMoreComments: "Load more comments",
  loading: "Loading…",
  showReplyOne: "Show {n} reply",
  showReplyMany: "Show {n} replies",
  showMoreReplies: "Show more replies",
};

const it: BlogUiCopy = {
  ...en,
  relatedPosts: "Altri racconti",
};

const es: BlogUiCopy = {
  relatedPosts: "Más historias",
  minRead: "min de lectura",
  viewsOne: "visualización",
  viewsMany: "visualizaciones",
  commentsOne: "comentario",
  commentsMany: "comentarios",
  likesOne: "me gusta",
  likesMany: "me gusta",
  like: "Me gusta",
  liked: "Ya te gusta",
  commentsHeading: "Comentarios",
  sortLabel: "Ordenar",
  newestFirst: "Más recientes primero",
  oldestFirst: "Más antiguos primero",
  writeComment: "Escribe un comentario…",
  writeReply: "Escribe una respuesta…",
  submitComment: "Publicar",
  cancel: "Cancelar",
  delete: "Eliminar",
  reply: "Responder",
  beFirst: "Sé el primero en comentar.",
  signInToComment: "para comentar en este post.",
  signInLink: "Inicia sesión",
  replyingTo: "respondiendo a",
  awaitingApproval: "Pendiente de aprobación",
  commentDeleted: "Este comentario fue eliminado.",
  loadMoreComments: "Cargar más comentarios",
  loading: "Cargando…",
  showReplyOne: "Mostrar {n} respuesta",
  showReplyMany: "Mostrar {n} respuestas",
  showMoreReplies: "Mostrar más respuestas",
};

const de: BlogUiCopy = {
  relatedPosts: "Weitere Geschichten",
  minRead: "Min. Lesezeit",
  viewsOne: "Aufruf",
  viewsMany: "Aufrufe",
  commentsOne: "Kommentar",
  commentsMany: "Kommentare",
  likesOne: "Mal gefällt",
  likesMany: "Mal gefällt",
  like: "Gefällt mir",
  liked: "Gefällt dir",
  commentsHeading: "Kommentare",
  sortLabel: "Sortieren",
  newestFirst: "Neueste zuerst",
  oldestFirst: "Älteste zuerst",
  writeComment: "Schreibe einen Kommentar…",
  writeReply: "Schreibe eine Antwort…",
  submitComment: "Veröffentlichen",
  cancel: "Abbrechen",
  delete: "Löschen",
  reply: "Antworten",
  beFirst: "Sei der Erste, der kommentiert.",
  signInToComment: "um diesen Beitrag zu kommentieren.",
  signInLink: "Anmelden",
  replyingTo: "antwortet auf",
  awaitingApproval: "Warten auf Freigabe",
  commentDeleted: "Dieser Kommentar wurde gelöscht.",
  loadMoreComments: "Weitere Kommentare laden",
  loading: "Laden…",
  showReplyOne: "{n} Antwort anzeigen",
  showReplyMany: "{n} Antworten anzeigen",
  showMoreReplies: "Weitere Antworten anzeigen",
};

export const BLOG_UI: Record<Locale, BlogUiCopy> = { it, es, en, de };

export function blogUi(locale?: Locale | null): BlogUiCopy {
  return (locale && BLOG_UI[locale]) || BLOG_UI[DEFAULT_LOCALE];
}
