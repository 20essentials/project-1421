# Problemas de traducción resueltos en el clon (yo-stefanolunardi) y cómo aplicarlos aquí

> Este repo (`stefanolunardi-photographer`) comparte código con el clon
> `C:\Users\amoil\Desktop\yo-stefanolunardi`. Allí se resolvieron los problemas de
> traducción que aquí quedaban pendientes. Este documento lista cada problema, la
> solución aplicada y cómo portarla a este repo.
>
> Referencias de commits en el clon: `b5a4ad6` (UI blog + taxonomía), `90de053`
> (legal + location). Verificado con `astro check` 0/0/0, tests unitarios y
> consola limpia.

---

## 1. UI del blog hardcodeada (inglés/italiano en todos los idiomas)

**Síntoma**: en es/en/de la página de post y el feed mostraban cadenas fijas en
inglés o italiano: "min read", "Comments", "Like", "views", "Be the first to
comment.", y el heading de posts relacionados siempre en italiano.

**Causa raíz**: `src/pages/blog/[...slug].astro:146` usa
`label("relatedPosts", "Altri racconti")`, pero la clave `relatedPosts` **no
existe** en el schema de SiteChrome (135 campos) → el `label()` cae siempre al
fallback italiano. El resto de cadenas están hardcodeadas en los componentes.

**Solución** (port directo, mismos archivos aquí):

- Copiar **`src/features/blog/blog-ui-copy.ts`** tal cual (nuevo módulo, ~160
  líneas): copy por locale del heading relacionado, sufijo de lectura, fila de
  engagement (views/comments/likes/Like/Liked) y todo el island de comentarios.
  El italiano conserva las cadenas actuales (diseño base).
- Aplicar los cambios de `b5a4ad6` en: `posts-core.ts` (postMetaLine acepta un
  segundo parámetro `minRead`, retrocompatible), `feed.tsx`,
  `blog-feed-view.tsx` (PostCard/PostByline con prop `ui`),
  `comments-view.tsx` (prop `ui` en vez de cadenas fijas),
  `post-like-button.tsx` (prop `ui`), `blog/[...slug].astro` (heading usa
  `labels["relatedPosts"] || ui.relatedPosts`), `index.astro` (meta line de las
  tarjetas), `blog/category/[slug].astro`, `blog/tag/[slug].astro`.
- Test: `tests/unit/blog-ui-copy.test.ts`.

## 2. Categorías y tags del blog sin traducir ("Consigli", "Il metodo"…)

**Síntoma**: los chips del feed y las pills de tags muestran el nombre italiano
en todos los idiomas (también en el sitio en vivo).

**Por qué no se crearon variantes por idioma**: los posts de todos los idiomas
referencian las categorías base (`categoryIds` idénticos); crear copias por
idioma duplica los chips y rompe los conteos del feed (la variante queda con
`postCount: 0`). Probado y descartado con evidencia.

**Solución**: traducción en render por slug estable — copiar
**`src/features/blog/taxonomy-labels.ts`** (mapa de 5 categorías + 9 tags
italianos) y usar `categoryLabel()` / `tagLabel()` en `feed.tsx`,
`blog/[...slug].astro`, `blog/category/[slug].astro` y `blog/tag/[slug].astro`
(heading + `<title>`). Slug desconocido → cae al valor guardado; el italiano
siempre muestra el valor del dashboard. Test: `tests/unit/taxonomy-labels.test.ts`.

## 3. Línea legal hardcodeada (todas las páginas legales + impressum)

**Síntoma**: "Per richieste, chiarimenti o esercizio dei propri diritti…" en
todos los idiomas.

**Solución**: `src/features/legal/legal-page.astro` — mapa local
`CLOSING_NOTE: Record<Locale, string>` + `currentLocale(Astro.url, headers)`.
Ver commit `90de053` del clon (diff de 13 líneas, portable tal cual).

## 4. CTA de location hardcodeado

**Síntoma**: "La vostra location non è in lista? Scrivetemi" + botón
"Scrivetemi" en todos los idiomas.

**Solución**: `src/pages/location.astro` — mapas `NOT_LISTED` y `WRITE_CTA`
por locale. Ver `90de053`.

## 5. Excerpt en italiano del post EN "Pre-wedding o post-wedding?"

**Síntoma**: el post EN de ese grupo muestra el extracto en italiano (el
original italiano se perdió; solo sobrevivió ese string). **Este repo también lo
tiene** — en el clon ya está corregido en vivo.

**Solución aplicada** (API, ya viva en el clon): `PATCH
https://www.wixapis.com/blog/v3/draft-posts/{postId}` con
`{ draftPost: { excerpt: "Pre-Wedding and Post-Wedding: why the most beautiful
photos happen when you stop thinking about the camera, always." }, action:
"UPDATE_PUBLISH" }` — todo cambio a un post publicado va por el draft con el
**mismo id** y `UPDATE_PUBLISH` publica en la misma llamada.

## 6. Falta el post italiano del grupo "Pre-wedding o post-wedding?"

**Síntoma**: el grupo `translationId 12badf35` tiene de/es/en pero **ninguna
versión italiana** (ni publicada ni como borrador) — el visitante italiano no ve
el post. En el clon ya está creado y publicado.

**Solución aplicada** (reproducible aquí):
1. `POST /blog/v3/multilingual/draft/{postIdDelPostEs}` con
   `{ "language": "it", "fieldsets": ["URL"] }` → crea el borrador italiano
   (copia el contenido, comparte `translationId`).
2. `GET /blog/v3/draft-posts/{nuevoId}?fieldsets=RICH_CONTENT` → recorrer los
   nodos en orden y reemplazar los 25 bloques de texto por la traducción
   italiana (la lista de textos originales está en `scripts/out/es-post-texts.txt`
   del clon; la traducción usada quedó registrada en esa misma sesión).
3. `PATCH /blog/v3/draft-posts/{nuevoId}` con título "Pre-wedding o
   post-wedding?", excerpt italiano, `richContent` traducido, `categoryIds` y
   `tagIds` restaurados (los del post ES) — primero `action: "UPDATE"` y, tras
   verificar, `action: "UPDATE_PUBLISH"`.

## 7. Portfolio sin traducir (nada traducido, ni aquí ni en el clon original)

**Estado del clon**: ya traducido (contenido nuevo — mejor que este repo). Para
igualar aquí, crear los mismos 24 contenidos vía
`POST /translation-content/v1/bulk/contents/create` contra ESTE sitio, usando
los schemaIds y entityIds de ESTE sitio (los schemaIds coinciden con el clon;
los entityIds se comprueban y mapean desde el contenido base `it`):

| Colección/Proyecto | it (base) | es | en | de |
| --- | --- | --- | --- | --- |
| Artistiche matrimoni | Ritratti d'autore e scatti d'emozione dai matrimoni. | Bodas artísticas / Retratos de autor e instantáneas cargadas de emoción de las bodas. | Artistic weddings / Author-style portraits and emotional shots from the weddings. | Künstlerische Hochzeiten / Porträts mit künstlerischer Handschrift und emotionale Aufnahmen der Hochzeiten. |
| Autentiche e naturali | Candid shot e momenti rubati: emozioni reali, luce corretta. | Auténticas y naturales / Fotos espontáneas y momentos robados: emociones reales, luz verdadera. | Authentic and natural / Candid shots and stolen moments: real emotions, true light. | Authentisch und natürlich / Spontane Aufnahmen und eingefangene Momente: echte Emotionen, stimmiges Licht. |
| Eleganti e iconiche | Ritratti editoriali, aeree e luoghi iconici. | Elegantes e icónicas / Retratos editoriales, tomas aéreas y lugares icónicos. | Elegant and iconic / Editorial portraits, aerial views and iconic places. | Elegant und ikonisch / Editorial-Porträts, Luftaufnahmen und ikonische Orte. |
| Foto artistiche non matrimoni | Fine art, ritratti e fotografia d'autore fuori dal matrimonio. | Fotografía artística más allá de las bodas / Fine art, retratos y fotografía de autor fuera del día de la boda. | Artistic photography beyond weddings / Fine art, portraits and author photography beyond the wedding day. | Künstlerische Fotografie jenseits der Hochzeiten / Fine Art, Porträts und Fotografie mit künstlerischer Handschrift abseits des Hochzeitstages. |

Los 4 proyectos además llevan la descripción "Galleria di N fotografie."
traducida (Galería de N fotografías. / Gallery of N photographs. / Galerie mit
N Fotografien.). Los proyectos comparten título con su colección. Los schemas
en este sitio: collections `8dd16bd2…`, projects `6f03f8b5…` (GLOBAL,
appId `d90652a2-f5a1-4c7c-84c4-d4cdcc41f130`); field keys `title` y
`description`; cada campo va como
`{ id, textValue, published: true, updatedBy: "USER", schemaFieldKey, index }`.
**Scripts reutilizables**: `scripts/out/fetch-cms-translations.mjs`,
`copy-cms-translations.mjs` y `verify-cms-translations.mjs` del clon (mintean
su token con `npx -y @wix/cli@latest token --site <siteId>`).

## 8. FAQ: 1 pregunta + 2 respuestas sin traducción es (paridad, no bug)

En ESTE sitio tampoco existen esas traducciones es ("Chi è Stefano Lunardi?" y
dos respuestas más). El clon quedó en paridad — nada inventado. Si se quiere
completar aquí, crear el contenido es que falte para esos entityIds.

## 9. Reseñas — decisión explícita: NO traducir

Las reseñas son voces reales de clientes en su idioma original; el sitio
originales las mantiene así y lo explica con una nota. **No tocar.**

---

## Verificación usada en el clon (reproducible aquí)

- `scripts/out/audit-locales.mjs` (del clon): recorre cada ruta en es/en/de,
  compara el texto renderizado contra la base italiana y lista las fugas.
- Browsers: verificar heading, meta line, engagement row y comentarios en
  `/es/blog/...` y `/de/blog/...`; consola sin errores/warnings.
- `astro check` debe terminar 0 errores / 0 warnings / 0 hints.
