# Plan: clonar `stefanolunardi-photographer` en un nuevo Wix Managed Headless

> Documento de ejecución. Cada llamada Wix que se escriba durante la ejecución debe
> salir de los skills instalados (`.agents/skills/wix-manage`, `wix-headless-kit`,
> `wix-docs`) o del código ya desplegado en este repo. **No se inventan URLs, paths,
> bodies, field keys ni enum values.** Si un endpoint no aparece en una recipe o en
> la documentación leída en la sesión, se busca primero con `wix-docs` y solo
> después se escribe. Los endpoints que aparecen aquí están citados con su origen.

---

## 1. Objetivo y estado actual

Crear un proyecto Wix Managed Headless **nuevo** (nueva carpeta, nuevo `siteId`, nuevo
`appId`, nueva URL pública) que sea una copia funcional de este repo, con backend
propio y sin depender de media, IDs ni configuración del sitio original.

- Repo fuente (intacto): `C:\Users\amoil\Desktop\stefanolunardi-photographer`
- **Sitio fuente en vivo (tras la transferencia): `https://stefano-lunardi-direzionale-0f0b.wix-site-host.com/`**
  - Las URLs antiguas `…d960960gm-0f09.wix-site-host.com` que aparecen en
    `docs/wix-platform-issues.md` y `docs/opengraph-to.md` son **históricas**; son
    el registro de lo que se hizo, no el sitio que hay que consultar ahora.
  - El `siteId` de la fuente **no se asume**: se resuelve antes de empezar (§3.1).
- Destino: carpeta nueva, p. ej. `C:\Users\amoil\Desktop\stefano-lunardi-managed`.
- Resultado: mismo frontend, contenido duplicado, traducciones duplicadas, SEO
  duplicado, media re-subido con URLs del sitio destino.

**Fuera de alcance:** `C:\Users\amoil\Desktop\clone-headless`, el dashboard duplicado
creado antes, y cualquiera de sus IDs, configs, `.env`, secrets, media o backend.
Ese trabajo fue una exploración previa; este plan no lo reutiliza.

**No se hace release** como parte del plan (§12).

---

## 2. Reglas de oro

1. **Leer antes de escribir.** Todo contenido se exporta primero del sitio fuente a
   un directorio de trabajo temporal (`C:\Users\amoil\AppData\Local\Temp\opencode\clone-export\`)
   y desde ahí se alimenta el destino. Nada de "crear y ver qué sale".
2. **Un token por sitio, nunca en disco.** `npx -y @wix/cli@latest token --site <SITE_ID>`
   se minta en la misma línea de cada comando (patrón de `AGENTS.md` / wix-manage).
   No se guarda en `.env`, `/tmp`, ni en el repo. Sin `Authorization` ni
   `wix-site-id` pegados en un archivo.
3. **IDs de plataforma ≠ IDs de sitio.** Los appDefId de Blog/Forms/Portfolio/FAQ/
   CMS-Translation/Multilingual son constantes de Wix y se conservan o se resuelven
   en el destino; **nunca se copian el `siteId` ni el `appId` del repo fuente**
   (`b24dc2d0-f24b-4d97-b733-550f7c321876` / `8f9365b2-3cfc-480d-a2a7-305f65915cdc`).
4. **Escritura = Get + merge + Set.** Las APIs de SEO y CMS reemplazan conjuntos
   completos; se preservan tags/field metadata existentes. Nunca se reintenta una
   llamada fallida sin haber leído el error.
5. **Verificación real.** Cada fase termina con una lectura de vuelta y una prueba
   concreta. "Debería estar bien" no es evidencia.
6. **Sin secretos en el repo.** `.env.local`, tokens y claves no se copian ni se
   commitean.

---

## 3. Fase 0 — inventario, acceso y arranque del proyecto destino

### 3.1 Resolver la fuente antes de tocar nada

| Dato                          | Cómo se obtiene                                                                                                                                                      | Por qué                                     |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| URL pública fuente            | Dada por el usuario: `https://stefano-lunardi-direzionale-0f0b.wix-site-host.com/`                                                                                   | Base de todas las lecturas en vivo          |
| `SOURCE_SITE_ID`              | **Confirmado** el 2026-11-30 con `GetSiteContext`: `b24dc2d0-f24b-4d97-b733-550f7c321876`; su URL es exactamente la fuente indicada y coincide con `wix.config.json` | El token se minte con ese ID                |
| `SOURCE_APP_ID`               | **Confirmado**: `8f9365b2-3cfc-480d-a2a7-305f65915cdc` (`wix.config.json`)                                                                                           | Solo para lectura/contexto                  |
| `DEST_SITE_ID`, `DEST_APP_ID` | `wix.config.json` nuevo tras `init`; deben diferir de los de arriba                                                                                                  | Tokens y rewire                             |
| Excluido                      | `Stefano Lunardi Copy` → `2b705b8e-2edc-4531-8032-13cc1c3edfd2`, `https://stefano-lunardi-copy-d960960gm-1409.wix-site-host.com/`                                    | Dashboard duplicado previo: no se reutiliza |

### 3.2 Copia del repo

Copiar el repo fuente a la carpeta destino **excluyendo**:

- `wix.config.json`, `.env.local`, `.wix/`, `dist/`, `coverage/`, `node_modules/`
- `.git/` (si se quiere historial limpio; decidirlo antes de copiar)
- `C:\Users\amoil\Desktop\clone-headless` (nunca se copia)
- El dashboard duplicado `Stefano Lunardi Copy` (`2b705b8e-…`, §3.1): nunca se usa como fuente ni como destino

### 3.3 Bootstrap destino

Desde la carpeta destino, en orden:

1. `CI=1 npm create @wix/new@latest init`
2. Verificar `wix.config.json`: `siteId` y `appId` distintos a los del repo fuente.
3. `npm install --ignore-scripts`
4. `npx @wix/cli@latest whoami` (sesión CLI válida)
5. `TOKEN=$(npx @wix/cli@latest token --site "$DEST_SITE_ID")` — en línea, nunca en archivo.
6. Headers de todas las llamadas REST: `Authorization: Bearer $TOKEN`,
   `wix-site-id: $DEST_SITE_ID`, `Content-Type: application/json`.
7. Configurar `PUBLIC_SITE_URL` (quizá `.env.example:11` y `astro.config.mjs:53-61`)
   con la URL pública **destino**; canonical/OG/sitemap de `layout.astro:70-81`
   usan esa variable o `x-wix-forwarded-url`.
8. Mantener `src/wix/config.ts` con `WIX_CLIENT_ID = null` (auth ambient).

### 3.4 Apps e idiomas del destino

1. Leer apps instaladas con dynamic context:
   `POST https://www.wixapis.com/_api/dynamic-context/v1/dynamic-context/markdown`,
   body `{ "siteId": "<DEST_SITE_ID>" }` (endpoint ya usado en el plan anterior;
   reconfirmar en wix-docs antes de ejecutar).
2. Instalar lo que falte, resolviendo IDs de instalación en el **destino**:
   - Blog `14bcded7-0066-7c35-14d7-466cb3f09103` (`wix-headless-kit/templates/blog/seed/seed-blog.mjs:29`)
   - Forms `225dd912-7dea-4738-8688-4b8c6955ffc2` (`…/forms/seed/seed-forms.mjs:35`)
   - Portfolio `d90652a2-f5a1-4c7c-84c4-d4cdcc41f130` (`…/portfolio/seed/seed-portfolio.mjs:30`)
   - FAQ `14c92d28-031e-7910-c9a8-a670011e062d` (`src/features/faq/faq.ts`)
   - Multilingual `14d84998-ae09-1abf-c6fc-3f3cace5bf19`
     (`.agents/skills/wix-manage/references/app-installation/install-wix-apps.md:173-180`)
   - CMS / Published Content: `e593b0bd-b783-45b8-97c2-873d42aacaf4`
     (`src/features/i18n/published-content-core.ts:1`) es un appDefId de Wix;
     **no es el `appId` del sitio** y no se sustituye por él.
3. Habilitar multilingüe (misma recipe, líneas 182-186):
   `POST https://www.wixapis.com/locale-settings/v2/settings/mode` con
   `{ "multilingualModeEnabled": true }`.
4. Repetir el ajuste que el sitio fuente necesitó (§6.4):
   `autoSwitch: false` en `PATCH https://www.wixapis.com/locale-settings/v2/settings`
   (registrado en `docs/wix-platform-issues.md:198-205`). **Leer el body exacto en
   wix-docs antes de escribirlo**; el repo no guarda ese payload.
5. Borrar solo sample data obvio del install. No borrar contenido real sin aprobación.

**Gate 0:** `wix.config.json` destino tiene IDs nuevos; apps requeridas presentes;
multilingüe activo; `GET /locale-settings/v2/settings` devuelve `autoSwitch: false`.

---

## 4. Fase 1 — exportar la fuente (congelar evidencia)

Antes de mutar el destino, exportar a `clone-export/` (fuente única para todo lo
siguiente):

| Export              | Origen                                                                                                                                                                                                                       | Contenido                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `site-info.json`    | sitio fuente en vivo                                                                                                                                                                                                         | displayName, email, teléfono, moneda, país, zona horaria (`src/features/site-info/site-info.ts:18-24`)         |
| `cms.json`          | `GET /wix-data/v2/collections/{id}` + `/items/query` por cada una de las 22 colecciones + `SiteChrome`                                                                                                                       | schema completo (revision, displayName, field metadata, permisos, plugins) y el item real, **no solo el seed** |
| `translations.json` | `POST /translation-published-content/v3/published-contents/query` por entidad y locale                                                                                                                                       | ver §7                                                                                                         |
| `blog.json`         | `POST /blog/v3/posts/query` con fieldsets `RICH_CONTENT,CONTENT_TEXT,SEO,REFERENCE_ID,INTERNAL_ID` (`src/features/blog/posts-core.ts:31`) + categorías/tags por **query**, nunca por slug (`docs/wix-platform-issues.md §4`) | 5 posts reales, Ricos, SEO tags, autor, covers                                                                 |
| `portfolio.json`    | `GET /portfolio/v1/collections`, `/projects`, items                                                                                                                                                                          | 2 colecciones, 4 proyectos, 18 items                                                                           |
| `forms.json`        | `GET /form-schema-service/v4/forms?namespace=wix.form_app.form`                                                                                                                                                              | 2 formularios, esquemas reales                                                                                 |
| `faq.json`          | `/faq/v2/categories/query`, `/faq/v2/question-entries/query`                                                                                                                                                                 | 2 categorías, 22 preguntas con respuesta real                                                                  |
| `seo.json`          | `/promote/seo/v1/site-seo-tags`, `/item-seo-tags/STATIC_PAGE/…` (List + Get), `/blog/v3/…` SEO                                                                                                                               | title/description/OG/Twitter por ítem                                                                          |
| `robots-llms.json`  | `GET /promote-seo-robots-server/v2/robots` y `/llms`                                                                                                                                                                         | texto actual, secciones de Wix                                                                                 |
| `media-map.json`    | ver §5                                                                                                                                                                                                                       | URL antigua → bytes/ID/URL nueva                                                                               |

Endpoints de lectura anteriores están en las recipes de
`.agents/skills/wix-headless-kit/templates/*/seed/read-site.mjs` y
`.agents/skills/wix-manage/references/`; ** copiar el path de ahí**, no de memoria.

**Gate 1:** ningún archivo de `clone-export/` contiene tokens; todos los JSON tienen
IDs y valores reales del sitio transferido; se registró el número de entidades por
tipo para comparar al final.

---

## 5. Fase 2 — media primero

El clon debe dejar de depender de URLs del sitio original. `docs/images-sitemap.txt`
registra 283 mapeos `public/<path> -> <wixstatic URL>`; los IDs siguen siendo
`600582_*`, pero hay que verificar que siguen sirviendo tras la transferencia.

### 5.1 Inventario exacto (medido en este repo)

- 392 ocurrencias de URLs `wixstatic.com` (379 `static.*`, 13 `video.*`).
- 315 URLs absolutas únicas; 328 IDs únicos de media/video/shape;
  8 valores únicos de `wix:image://`; 6 IDs de vídeo reales.
- `images-sitemap.txt`: 355 líneas, 287 URLs Wix, extensiones AVIF 225 / JPG 64 /
  PNG 18 / sin extensión 8 / SVG 1 / PDF 1.
- El PDF del CV apunta al host del sitio original:
  `src/pages/index.astro:39-40` →
  `https://b24dc2d0-f24b-4d97-b733-550f7c321876.usrfiles.com/ugd/600582_87e7a91d884146588e5c7172eae587be.pdf`.
- No quedan imágenes de contenido en `public/`; solo `favicon.ico`, `favicon.svg`,
  `site.webmanifest`, `.well-known/ard.json`, el PDF y el manifest.

Fuentes a escanear (no solo las del plan anterior):
`docs/images-sitemap.txt`, `docs/opengraph-to.md`, `docs/wix-platform-issues.md`,
`seed/*.json`, `src/**`, `scripts/set-site-seo-tags.mjs`, `public/site.webmanifest`,
`tests/**`.

### 5.2 Subida

1. **Bytes propios antes que import remoto.** Si el archivo original existe en
   `public/` o en el área temporal, convertir a AVIF (`sharp` quality ~55-70;
   PNG con alpha y SVG se conservan) y subir al Media Manager destino con el
   flujo de dos pasos documentado en
   `.agents/skills/wix-manage/references/media/upload-media-to-wix.md` y
   `.agents/skills/wix-headless-kit/templates/shared/seed/images.mjs:84-106`:
   - `POST https://www.wixapis.com/site-media/v1/files/generate-upload-url`,
     body `{ "mimeType": "image/avif", "fileName": "name.avif" }`
   - `PUT <uploadUrl>` con los bytes y el `Content-Type` correcto.
2. Si solo se tiene la URL externa:
   `POST https://www.wixapis.com/site-media/v1/files/import` con
   `{ "url": "<oldUrl>", "mimeType": "<mime>", "displayName": "<name>" }`
   (`images.mjs:174-179`). Si bloquea: descargar bytes y usar el paso 1.
3. Esperar `READY` con
   `GET https://www.wixapis.com/site-media/v1/files/get-file-by-id?fileId=<newId>`
   (10 intentos × 3 s en `scripts/set-site-seo-tags.mjs:22-28`). `FAILED` = parar.
4. Construir `media-map.json`: `oldUrl | oldId -> { newId, newUrl }`, incluidos
   vídeos, shapes (SVG), favicons, OG image y PDF.

### 5.3 Reemplazo

Aplicar el mapa en **todas** estas capas:

- `src/**`: `layout.astro`, `header.astro`, `camera-hero.astro`,
  `wedding-film-sections.astro`, `artistic-parallax.astro`, `pages/index.astro`,
  `pages/404.astro`, `shared/award-seals.ts` (10 logos),
  `shared/featured-in-logos.ts` (8 logos), `shared/media.ts`, `wix/media.ts`,
  `blog/*-core.ts`, `portfolio/portfolio-core.ts`, `Pages` de detalle.
- `seed/single-item-pages-plan.json` y los items del CMS destino (paso 2 de §6).
- `scripts/set-site-seo-tags.mjs:7,33` (OG `FILE_ID` y URL) y `docs/opengraph-to.md`.
- Favicons: `layout.astro:232-235`, `404.astro:31-34`, `public/site.webmanifest:5-6`.
- PDF del CV en `index.astro:39-40` → URL `usrfiles.com` del destino.
- `tests/**` fixtures que contengan IDs antiguos.

Los helpers `imgSrc`/`imgSrcSet` (`src/wix/media.ts:27-70`, `src/shared/media.ts:27-70`)
aceptan URL absoluta, ID pelado, `wix:image://` y objectos `{image:{id,url}}`; el
reemplazo debe aplicarse **antes** de pasar el valor al helper. `astro.config.mjs:45-47`
solo permite `static.wixstatic.com`; no cambiar esa config.

**Gate 2:** `rg '600582_|469e72_|usrfiles\.com' <destino>` solo encuentra referencias
en `docs/` históricos y en `clone-export/`; ninguna en `src/`, `seed/` ni `scripts/`
activos. Todos los IDs del mapa están `READY`.

---

## 6. Fase 3 — CMS: 22 colecciones single-item + `SiteChrome`

### 6.1 Lo que hay que crear

`seed/single-item-pages-plan.json` tiene **22 colecciones**, cada una con un plugin
`{ "type": "SINGLE_ITEM", "singleItemOptions": {} }` y **un item**. Total 195 fields:
`TEXT 147`, `RICH_TEXT 17`, `IMAGE 31`. (El plan anterior decía 84 campos en `Home`;
**es 103**: 73 TEXT + 30 IMAGE, incluidos los 16 pares `gridImageNN`/`gridAltNN`.)

| id                   | campos | id                           |  campos |
| -------------------- | -----: | ---------------------------- | ------: |
| `IlMetodo`           |      4 | `TerminiDiUtilizzo`          |       5 |
| `ChiSono`            |      4 | `CookiePolicy`               |       5 |
| `Contatti`           |      3 | `ResiERimborsi`              |       5 |
| `FineArt`            |      4 | `ProtezioneDati`             |       5 |
| `Location`           |      4 | `AccordoUtente`              |       5 |
| `Investimento`       |      4 | `AvvisoLegale`               |       5 |
| `Awards`             |      4 | `Home`                       | **103** |
| `Recensioni`         |      3 | `NotFound`                   |       4 |
| `TerminiECondizioni` |      5 | `LegalIndex`                 |       3 |
| `Privacy`            |      5 | `ManifestoSoberaniaDigitale` |       5 |
| `Accessibilita`      |      5 | `CartaAccordoPrivacy`        |       5 |

**Además, `SiteChrome`** (no está en el seed): `SITE_CHROME_COLLECTION_ID` y
`SITE_CHROME_ITEM_ID = "SINGLE_ITEM_ID"` en
`src/features/site-chrome/site-chrome-core.ts:4-5`, con ~145 labels
(`navPortfolio`, `seoTitle`, `seoDescription`, `blogTitle`, `faqTitle`,
`portfolioTitle`, textos de consentimiento, etc.). Se exporta del sitio fuente y se
crea igual que las demás: es la fuente de los títulos/descripciones de varias rutas.

No clonar `seed/site-content-plan.json`: es el plan legacy con sufijos `titleIt`,
`titleEn`, `seoTitleIt`, `seoDescriptionEn`… que **ningún código actual lee**
(ver commit `9d0e81a`). Los textos traducidos no viven ahí (§7).

### 6.2 Esquema y permisos

Endpoint (recipe local
`.agents/skills/wix-manage/references/cms/cms-schema-management.md:48-71`):

`POST https://www.wixapis.com/wix-data/v2/collections`

```json
{
  "collection": {
    "id": "Contatti",
    "displayName": "Contatti",
    "fields": [
      { "key": "eyebrow", "displayName": "Eyebrow", "type": "TEXT" },
      { "key": "title", "displayName": "Title", "type": "TEXT" },
      { "key": "intro", "displayName": "Intro", "type": "TEXT" }
    ],
    "plugins": [{ "type": "SINGLE_ITEM", "singleItemOptions": {} }],
    "permissions": {
      "read": "ANYONE",
      "insert": "ADMIN",
      "update": "ADMIN",
      "remove": "ADMIN"
    }
  }
}
```

- Los `key` y el orden salen del export del sitio fuente, no del seed si el live
  tiene field metadata adicional (`displayName` en italiano por sección, `revision`).
- `read: ANYONE` es obligatorio para el frontend (`src/wix/cms/items.ts:51-54`).
- `PATCH` de permisos falla con `WDE0075`; usar el full-replace
  `PUT /wix-data/v2/collections` con `revision` y **toda** la metadata del GET
  (`cms-schema-management.md:151-187`).

### 6.3 Orden de campos (regla AGENTS.md)

Cada colección `SINGLE_ITEM`, incluida `SiteChrome`, debe listar los campos en el
orden en que aparecen en la UI. Se deriva del `.astro` que los renderiza, no del
schema ni de listas TS. Orden exacto de `Home` en el seed:

```
eyebrow,title,intro,heroImage,heroImage2,heroCta,heroCta2,slide2Image,
slide2Eyebrow,slide2Title,slide2Intro,slide2Cta,slide3Image,slide3Eyebrow,
slide3Title,slide3Intro,slide3Cta,aboutImage,aboutIntro,aboutText1,aboutText2,
aboutCta,aboutCta2,arteEyebrow,arteTitle,arteIntro,arteSingulartLabel,
arteSingulartCta,singulartLogo,arteLunagalleryLabel,arteLunagalleryCta,
lunagalleryLogo,manifestoQuote,manifestoText,manifestoWelcome,fvEyebrow,
fvTitle,fvText,fvVideoUrl,fvPoster,fvCta,fvCaption,gridEyebrow,gridTitle,
gridCta,parallaxEyebrow,parallaxTitle,parallaxLine,storiesEyebrow,
storiesTitle,storiesCta,awardsEyebrow,awardsTitle,awardsText,awardLogo1..6,
awardsCta,quoteText,quoteSource,quoteCta,faqEyebrow,faqTitle,faqCta,
ctaEyebrow,ctaTitle,ctaText,ctaButton,gridImage01,gridAlt01,...,gridImage16,gridAlt16
```

Verificaciones de la regla: `src/features/legal/legal-page.astro:15-23` (legal:
`eyebrow → title → intro → version → bodyHtml`), `src/pages/index.astro:96-140`
(hero → gallery → film) y el orden de render del resto de secciones.

### 6.4 Datos

1. Insertar un item por colección con
   `POST https://www.wixapis.com/wix-data/v2/bulk/items/insert`:
   `{ "dataCollectionId": "<id>", "dataItems": [{ "data": { ... } }], "returnEntity": true }`
   (`cms-data-items-crud.md:154-187`). Los valores vienen del **export live**, que
   puede diferir del seed (el dashboard se edita).
2. `Home` tiene dos campos sin valor en el seed (`ctaEyebrow`, `ctaText`); copiar lo que
   tenga el live y no inventar texto.
3. Los 17 `body` son `RICH_TEXT` con HTML (`<h2>…`), no Ricos: copiar verbatim,
   incluidos enlaces externos (`singulart.com`, `artlunagallery.com`).
4. **Pass 2 de imágenes:** las 31 `IMAGE` guardan URLs planas `static.wixstatic.com`,
   no descriptores `wix:image://`; además `Home.fvVideoUrl` es TEXT pero contiene
   una URL de `video.wixstatic.com`. Leer item → merge con `media-map.json` →
   `PUT https://www.wixapis.com/wix-data/v2/items/{itemId}` con el record completo
   (`cms-data-items-crud.md:254-273`: reemplaza todo; si falta un field se borra).
5. Verificar con `POST /wix-data/v2/items/query` y comparar contra `cms.json`.

**Gate 3:** 23 colecciones (22 + `SiteChrome`) con un item cada una; permisos
correctos; orden de fields igual al export; 0 URLs de media antiguas en los items.

---

## 7. Fase 4 — traducciones: 4 idiomas por campo textual

Este es el punto que el plan anterior omitía. **No hay sufijos `_it`/`_en` en el
CMS actual.** Cada campo textual tiene un valor base en el item (`it`, DEFAULT_LOCALE)
y hasta **tres registros publicados más** (`es`, `en`, `de`) en la API de
Published Content de Wix Multilingual. Es decir: **4 variantes de contenido textual**
por campo traducible.

### 7.1 Cómo se leen (código fuente, no memoria)

- `src/features/i18n/locale.ts:1-5`: `LOCALES = ["it","es","en","de"]`,
  `DEFAULT_LOCALE = "it"`; regionales `it-IT/es-ES/en-US/de-DE` y OG `it_IT`… (`7-19`).
- `src/features/i18n/published-content.ts:14`:
  `POST /translation-published-content/v3/published-contents/query`.
- `published-content.ts:28-29`: para `it` **no se llama** a la API; se usa el item base.
- `published-content-core.ts:43-63` — filtro exacto:

```json
{
  "query": {
    "filter": {
      "schemaKey.appId": { "$eq": "<appId>" },
      "schemaKey.entityType": { "$eq": "<entityType>" },
      "schemaKey.scope": { "$eq": "SITE" },
      "entityId": { "$eq": "<id del item>" },
      "locale": { "$eq": "es" }
    }
  }
}
```

- `published-content-core.ts:5-29` — un field puede traer `textValue`,
  `richContent`, `image`, `video` o `document`, en `field.value[key]` o en
  `field[key]`. La clave a superponer es `schemaFieldKey`.
- `published-content-core.ts:65-89` — `sequenceIds` de longitud 1 → array ordenado
  por índice 1-based; longitud > 1 → clave compuesta `key#l1|l2` (ej.
  `details()-label`, `details()-text` en portfolio).
- `published-content-core.ts:105-115` — overlay shallow: solo redefine claves presentes.

### 7.2 Mapa de entidades traducidas

| Contenido                                                 | `entityType`                                                                               | scope    | appId                                  |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------ | -------- | -------------------------------------- |
| `SiteChrome` y las 22 colecciones (`Home`, `IlMetodo`, …) | id de la colección                                                                         | `SITE`   | `e593b0bd-b783-45b8-97c2-873d42aacaf4` |
| Posts del blog                                            | `wix.blog.v4.DraftPost`                                                                    | `GLOBAL` | `14bcded7-0066-7c35-14d7-466cb3f09103` |
| Categorías / preguntas FAQ                                | `wix.faq.category.v2.Category`, `wix.faq.questionentry.v2.QuestionEntry`                   | `GLOBAL` | `14c92d28-031e-7910-c9a8-a670011e062d` |
| Colecciones / proyectos portfolio                         | `com.wixpress.portfolio.collections.Collection`, `com.wixpress.portfolio.projects.Project` | `GLOBAL` | `d90652a2-f5a1-4c7c-84c4-d4cdcc41f130` |

Matización importante: el blog solo expone `title` en su schema de traducción; los
cuerpos se quedan en el idioma principal (`src/features/blog/posts.ts:46-49`).

### 7.3 Procedimiento

1. Exportar del sitio fuente, para cada entidad y cada locale en `["es","en","de"]`,
   el array completo de `fields` con `schemaFieldKey`, valor y `sequenceIds`.
2. Crear primero las entidades destino (§6, §8, §9): los registros de traducción se
   asocian por `entityId` al **ID generado en el destino**, nunca al ID fuente.
3. Escribir las traducciones en el destino con el endpoint que corresponda según
   la documentación oficial de Published Content. **El repo no contiene ningún
   script que escriba traducciones**: solo las lee. Antes de escribir, abrir
   `wix-docs` y confirmar método/body de creación o actualización; no deducirlo del
   body de query. Si no hay write público, documentar el bloqueo y hacer la carga
   desde el dashboard de Multilingual.
4. Verificar reconsultando los 3 locales por entidad y comparando field por field
   contra `translations.json`. `it` se verifica en el item CMS/base, no en la API.

**Gate 4:** para las 4 locales y cada una de las 23 colecciones + blog/FAQ/portfolio,
los valores efectivos (base + overlay) coinciden con la fuente. Cero campos con
U+FFFD o texto sin traducir donde la fuente tenga traducción.

---

## 8. Fase 5 — Blog

### 8.1 Real vs demo

- **5 posts reales** (IDs del sitio fuente en `scripts/post-seed-update.mjs:26-31`):
  `a825707f-5ae3-4886-b198-2a520341e242`,
  `731b6337-a874-4e2c-8ffa-18845f11b7ef`,
  `50d795e2-feca-49a8-819e-51f28afca1bd`,
  `ae86c2c3-a2bf-4782-b423-cf4b4ebfb6ec`,
  `a663f313-cc75-462a-9751-4fbff13a2803`.
  Su contenido íntegro **no está en el repo**: `scripts/extract-wp-posts.mjs` leía
  HTML guardado en `%TEMP%\opencode\posts-extracted.json`, hoy ausente. Por eso el
  §4 exporta los posts del sitio **transferido** antes de seguir. Si la API no
  devuelve `richContent`, la fuente es el HTML renderizado de los 5 slugs.
- **No crear** los 3 posts demo de `seed/blog-plan.json` (títulos en
  `scripts/post-seed-update.mjs:79-85`).

### 8.2 Creación

1. Obtener `memberId` real del destino:
   `GET https://www.wixapis.com/members/v1/members?fieldsets=PUBLIC&paging.limit=1`
   (`templates/blog/seed/seed-blog.mjs:119-127`). Sin `memberId`, publicar falla
   con `400 Missing post owner information`.
2. Categorías/tags desde `scripts/build-blog-plan.mjs:112-126`:
   categorías `Consigli`, `Metodo & Filosofia`, `Video`; 10 tags (`foto di gruppo`,
   `fotografo di matrimonio`, `bianco e nero`, `fine art`, `fotografia candid`,
   `stile editoriale`, `pre-wedding`, `post-wedding`, `video wedding`, `wedding film`).
   Endpoints `POST /blog/v3/categories`, `POST /blog/v3/tags` (`seed-blog.mjs:186-196`).
3. Crear drafts con `POST /blog/v3/bulk/draft-posts/create` (`seed-blog.mjs:137-150`).
   `richContent` en formato **Ricos**, no HTML (helpers en `build-blog-plan.mjs:21-110`).
4. Publicar con `PATCH /blog/v3/draft-posts/update`,
   body `{ "draftPosts": [...], "action": "UPDATE_PUBLISH" }`
   (`scripts/post-seed-update.mjs:56-69`; recipe
   `.agents/skills/wix-manage/references/blog/find-and-update-blog-posts.md`).
   Incluir `seoSlug`, `excerpt`, `language: "it"`, `firstPublishedDate` del export;
   si el retry falla por ese campo, repetir sin él (comportamiento ya registrado).
5. Covers con los nuevos IDs de media (`seed-blog.mjs:198-225`).
6. SEO de cada post: copiar los tags del item SEO del fuente al
   destino (§10). `seoTitle`/`seoDescription` se parsean de `seoData` en
   `src/features/blog/posts-core.ts:185-195,247-248`; `SEO_DESCRIPTION_MAX = 500`.
7. Verificar con `POST /blog/v3/posts/query` y visitar 5 detalle + categorías/tags.
   Las categorías/tags se resuelven por query filter, **nunca** por
   `/categories/slugs/{slug}` (docs `wix-platform-issues.md §4`).

**Gate 5:** 5 posts publicados con bodies Ricos, slugs/excerpt/fecha/SEO/cover
idénticos a la fuente; 0 posts demo; categorías y tags navegables en las 4 locales.

---

## 9. Fase 6 — Portfolio, Forms, FAQ

### Portfolio

`seed/portfolio-plan.json`: 2 colecciones (`Autentiche e naturali`, `Eleganti e
iconiche`), 4 proyectos (`Venezia` 3 items, `Il velo` 7, `Hotel Excelsior, Venezia` 5,
`Aeree` 3) = 18 items. Orden: colecciones → proyectos con `collectionIds` reales →
items con `imagePath`/`coverImagePath` ya remapeados. Endpoints en
`templates/portfolio/seed/seed-portfolio.mjs:86-159`; verificar con
`GET /portfolio/v1/collections` y `/projects`. Consumidores:
`pages/portfolio.astro`, `pages/portfolio/[slug].astro`, `pages/projects/[slug].astro`,
`sitemap-full.xml.ts`, `llms.txt.ts`.

### Forms

`seed/forms-plan.json`: `Heart to Heart` (7 fields: Nome, Cognome, Email, Data del
matrimonio, Location, Come vi siete conosciuti, Messaggio) y `Newsletter` (Nome, Email).
Crear con `POST /form-schema-service/v4/forms` (`templates/forms/seed/seed-forms.mjs:517`)
y verificar con el GET del namespace (`:402`).

**Ojo:** el seed dice `Location` = `["Italia","Austria","Altra destination"]`, pero
el form real fue PATCHado a la lista completa de países con nombres en italiano
(`scripts/generate-country-picker.mjs:1-6`). Exportar el esquema vivo; no copiar el seed.

IDs a reemplazar tras crear: `NEWSLETTER_FORM_ID` (`src/app/layout.astro:41`) y
`FORM_ID` (`src/pages/contatti.astro:11`). `FORMS_APP_ID` en
`src/features/forms/forms.ts:28` es appDefId de Wix, no el ID del sitio.

### FAQ

`seed/faq-plan.json`: 2 categorías (`Domande essenziali` 14 preguntas,
`Domande profonde` 8) = 22 preguntas con respuesta inline. Endpoints en
`templates/faq/seed/seed-faq.mjs:138-212`; verificar con query (`:262-280`). Las
traducciones de preguntas/respuestas van en §7 con `entityType` `wix.faq.*`.

**Gate 6:** mismos counts que la fuente; formularios envían (o al menos validan)
sin errores; FAQ y portfolio renderizan en las 4 locales.

---

## 10. Fase 7 — SEO, títulos, meta descriptions y metadatos

El plan anterior no los mencionaba. Hay **tres capas** que hay que clonar por
separado; confundirlas es lo que produce títulos duplicados o sobrescritos.

### 10.1 Mapa de fuente de verdad

| Capa                | Dónde está                                                                                                                                                                                                                          | Qué clonar                                                                                                                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard / SEO API | Item SEO Tags `STATIC_PAGE`, Blog post/category                                                                                                                                                                                     | `title`, `meta description`, `og:*`, `twitter:*` publicados. Es lo que manda en producción para páginas estáticas (`src/app/layout.astro:31-39,93`; fallback solo en DEV o `headFallback`). |
| Site-wide SEO tags  | `GET/PATCH /promote/seo/v1/site-seo-tags`                                                                                                                                                                                           | OG image, `twitter:card`, etc.                                                                                                                                                              |
| Código / CMS        | `SiteChrome` (`seoTitle`, `seoDescription`, `blogTitle`, `blogDescription`, `portfolioTitle`, `portfolioDescription`, `faqTitle`…), `Home.title`/`intro`, y los `title`/`intro` de cada colección; defaults en `layout.astro:82-89` | Valores de fallback y títulos de las rutas dinámicas (`headFallback`).                                                                                                                      |

Ejemplos verificados:

- Home dashboard (registrado en `docs/opengraph-to.md:55-57`):
  title `Stefano Lunardi | Fotografo di Matrimoni`;
  description `Matrimoni come opere d'arte, non come catene di montaggio. Destination wedding tra Italia e Austria: ogni scatto racconta una storia da ricordare.`; `og:locale=it_IT`; `twitter:card=summary_large_image`.
  **Reescritura ASCII obligatoria** (`.opencode/commands/configure-seo-copy.md`):
  título 50-60 chars, descripción 140-160 chars, sin acentos, comillas curvas,
  em dash, U+FFFD ni emoji; verificar con `/[^\x20-\x7E]/` → 0 coincidencias.
  El sitio fuente ya tuvo que reescribir `è` por `racconta una storia` (`docs/wix-platform-issues.md §12`).
- `/` pasa `title={heroContent.title}` y `description={heroContent.intro}` (`src/pages/index.astro:146`).
- `/recensioni` y `/legal` usan `content.title`/`content.intro` (`recensioni.astro:80`, `legal/index.astro:32`).
- `/blog`, `/portfolio`, `/faq` usan labels de `SiteChrome` con fallback hardcoded
  (`blog.astro:28`, `portfolio.astro:19`, `faq.astro:32-44`).
- `/blog/[...slug]` y `/blog/category/[slug]` son ITEM pages con `wixMetadata` y
  `SEO.Tags` (`blog/[...slug].astro:64,86-94`, `category/[slug].astro:53-57`).
  **No existe** tipo SEO de item para blog tag, portfolio collection ni project:
  esas rutas usan `<SiteLayout headFallback …>` (`tag/[slug].astro:42`,
  `portfolio/[slug].astro:37`, `projects/[slug].astro:29`). No inventar `wixMetadata` ahí.

### 10.2 Procedimiento

1. **Site SEO tags destino:** GET → merge (preservar `tags`, no `resolvedTags`) →
   `PATCH https://www.wixapis.com/promote/seo/v1/site-seo-tags` con
   `{ "siteSeoTags": { "tags": [...] }, "fieldMask": "tags" }`
   (`scripts/set-site-seo-tags.mjs:29-41`; recipe
   `.agents/skills/wix-manage/references/seo/manage-seo-tags.md:322-333`).
   Solo metas: `title`, `link`, `script` van en Item SEO Tags, nunca aquí (`65-75`).
2. **Item SEO Tags de las páginas estáticas:** List para descubrir los `itemId`
   reales del destino (emparejar por canonical URL; no asumir `${siteId}_HOME`) →
   Get → merge → `PATCH https://www.wixapis.com/promote/seo/v1/item-seo-tags/STATIC_PAGE/<itemId>`
   con `{ "itemSeoTags": { "tags": [...] }, "fieldMask": "tags", "publish": true }`
   (`manage-seo-tags.md:126-177`). Un solo Set con `publish: true`; no draft + publish
   separados. Escritura solo en el idioma principal dejar `language` sin setear (`:457-459`).
3. **OG image:** re-subir la imagen 1200×630 al Media Manager destino (§5) y
   actualizar `FILE_ID` + URL en `scripts/set-site-seo-tags.mjs:7,33`. Conservar
   `og:image:alt`, `og:image:type`, `twitter:site`, `twitter:creator`.
4. **Canonical / hreflang:** conservar `localizedCanonicalPath()` en
   `src/features/i18n/localized-path.ts:45-54`, los alternates de
   `layout.astro:70-81` y `x-default`. `/it/…` redirige 301 a path sin prefijo;
   italiano es canónico (`docs/wix-platform-issues.md §6`). Con `autoSwitch: false`
   los bots reciben italiano en `/`.
5. **robots / llms / sitemap:** Wix es dueño de `/robots.txt`, `/llms.txt`,
   `/sitemap.xml` (`docs/wix-platform-issues.md §5`). Mantener `/sitemap-full.xml`
   (`src/pages/sitemap-full.xml.ts`, 25 paths estáticos + posts/categories/tags/
   portfolio) y re-PUT. Los _Method API Endpoint_ confirmados usan el host
   `promote-seo-robots-server`; los ejemplos de esas mismas páginas muestran
   `promote-seo-txt-file-server` y **no** son la URL a usar (regla de `wix-docs`:
   `GET/PUT .../get-robots-txt`, `.../update-robots-txt`,
   `.../get-llms-txt`, `.../update-llms-txt` en
   `https://dev.wix.com/docs/api-reference/business-management/marketing/seo/txt-file-server/`):
   - `GET https://www.wixapis.com/promote-seo-robots-server/v2/robots?subdomain=www`
     → merge del `robotsTxt.content` actual → `PUT .../robots` con
     `{ "robotsTxt": { "content": "<archivo completo>", "default": false, "subdomain": "www" } }`,
     añadiendo `Sitemap: <URL_DESTINO>/sitemap-full.xml` y preservando las secciones
     de Wix. **Decisión del usuario (2026-11-30): el destino se queda en
     `*.wix-site-host.com`, sin dominio propio.** La doc confirma que un
     `robots.txt` custom solo se sirve con dominio conectado: Wix sirve el default
     y rechaza el guardado. Por tanto **no se hace el PUT de robots**: se deja el
     default de Wix y `/sitemap-full.xml` se descubre por los demás canales
     (enlaces internos / sitemap propio), sin prometer directiva `Sitemap:` custom.
   - `GET https://www.wixapis.com/promote-seo-robots-server/v2/llms?subdomain=www`
     → `PUT .../llms` con
     `{ "llmsTxt": { "content": "<generado>", "default": false, "manuallyEdited": true, "subdomain": "www" } }`,
     generado desde `src/pages/llms.txt.ts` y conservando la sección MCP de Wix.
     El llms es un snapshot: re-sincronizar tras cada cambio de contenido.
   - No crear archivos locales `robots.txt`/`llms.txt`.
   - `public/.well-known/ard.json` se mantiene como `{"entries": []}` (§10 de issues).
6. **Favicon / manifest:** re-subir los bytes originales del owner (§11 de issues:
   las entradas 16×16 y 32×32 se extrajeron de `public/favicon.ico`, no la S
   simplificada) y reemplazar las 4 URLs en `layout.astro:232-235`, las 4 en
   `404.astro:31-34` y las 2 en `public/site.webmanifest:5-6`. Nunca enlazar
   `/favicon.ico` ni `/favicon.svg` (Wix hijacks esas rutas).
7. **JSON-LD:** `Person` en `layout.astro:94-105` y `FAQPage` en `faq.astro:32,44`
   (generado en `faq-core.ts:221-231`). Deben existir una sola vez cada uno; en
   secondary locales vigilar el `<title>` extra que inyecta Wix (`issues §5`).

### 10.3 Verificación SEO

- Leer el HTML de la URL pública destino con query única (`?seocheck=<ts>`):
  las escrituras del dashboard pueden no aparecer de inmediato en el root canónico
  (`docs/wix-platform-issues.md §9`). Confirmar además con un checker de preview.
- Extraer `title`, `description`, `og:title`, `og:description`, `twitter:*`;
  `/[^\x20-\x7E]/` → 0; sin U+FFFD ni `?` sustituyendo letras.
- Comprobar en `/`, `/es`, `/en`, `/de` que los asset URLs llevan el prefijo de
  locale correcto (issues §1) y `?v=<BUILD_ID>` (issues §2).

**Gate 7:** títulos/meta descriptions por página y locale idénticos a la fuente
(salvo reescritura ASCII acordada); OG/favicon/Twitter correctos; robots, llms y
sitemap-full apuntando al dominio destino.

---

## 11. Fase 8 — rewire del frontend y verificación final

### 11.1 Rewire (tabla de control)

| Qué                                     | Dónde                                                    | Acción                                            |
| --------------------------------------- | -------------------------------------------------------- | ------------------------------------------------- |
| `BLOG_APP_ID`                           | `src/features/blog/posts-core.ts:17`, `comments-core.ts` | appDefId de Wix: conservar o resolver del destino |
| `FAQ_APP_ID`                            | `src/features/faq/faq-core.ts`                           | mismo criterio                                    |
| `FORMS_APP_ID`                          | `src/features/forms/forms.ts:28`                         | mismo criterio                                    |
| `PORTFOLIO_APP_ID`                      | `src/features/portfolio/portfolio.ts:36`                 | mismo criterio                                    |
| `TRANSLATION_SITE_APP_ID`               | `src/features/i18n/published-content-core.ts:1`          | appDefId de Wix, **no** el `appId` del sitio      |
| `NEWSLETTER_FORM_ID`                    | `src/app/layout.astro:41`                                | ID real del form destino                          |
| `FORM_ID`                               | `src/pages/contatti.astro:11`                            | ID real del form destino                          |
| IDs de media / OG / favicon / PDF / SEO | §5 y §10                                                 | reemplazar por mapa destino                       |
| `PUBLIC_SITE_URL` / env                 | `astro.config.mjs`, `.env.example`                       | URL pública destino                               |

Mantener arquitectura, estilos, rutas y componentes. No copiar secrets, `.env.local`
ni configs del sitio original.

### 11.2 Checks

Ejecutar en el destino:

- `npx astro check` → 0 errores, 0 warnings, **0 hints**.
- `npm test` (Vitest colocado junto a la lógica TS que se toque).
- `npm run format:check`.
- Focused Playwright para las rutas/cambios tocados; `npm run test:e2e` completo
  **solo** con `--workers=1` si hace falta (429 documentado en `issues §7`).
- `CI=1 npx @wix/cli@latest build` (o `npm run build`).

### 11.3 Verificación en vivo

1. Rutas: `/`, `/blog`, 5 detalles de post, categorías/tags, `/portfolio`,
   `/portfolio/[slug]`, `/projects/[slug]`, `/faq`, `/contatti`, `/recensioni`,
   `/il-mio-metodo`, `/chi-sono`, `/fine-art`, `/location`, `/investimento`,
   `/awards`, `/impressum`, `/legal` + 11 documentos legales, `404`.
2. Cada una en `it`, `es`, `en`, `de`.
3. Imágenes y vídeos cargados (`img.decode()` resuelve, `naturalWidth > 0`);
   consola del navegador **0 errors / 0 warnings** propios (el AppId ruido de Wix
   está documentado en `issues §3`).
4. Screenshot de sección en `.screenshots/` para cualquier cambio visual;
   cookie banner rechazado antes de capturar (`AGENTS.md`).
5. Paridad contra `clone-export/`: counts por tipo, campos CMS, títulos/meta,
   traducciones, media. Cero `600582_*`, `469e72_*` o `usrfiles.com` del original
   en `src/`, `seed/` y `scripts/` activos.

**Gate 8:** todo lo anterior pasa y el sitio destino no hace ninguna petición al
sitio fuente (`https://stefano-lunardi-direzionale-0f0b.wix-site-host.com/` ni su
host `usrfiles.com`).

---

## 12. Release

**No ejecutar release como parte de este plan.** Solo con orden explícita mediante
`.opencode/commands/deploy.md` o `commit-and-deploy.md`: esos comandos solo hacen
push; GitHub Actions corre `check` + `test` y el job `release` despliega con el
secret `WIX_API_KEY`. No probar ni liberar localmente como parte de esos comandos.

Tras la aprobación:

- `CI=1 npx @wix/cli@latest release` (o `npm run release`, que sí reconstruye;
  `wix release` directo publica `dist/` viejo — `issues` nota histórica).
- Entregar URL pública destino y dashboard
  `https://manage.wix.com/dashboard/<DEST_SITE_ID>`.

---

## 13. Riesgos y decisiones abiertas

| Riesgo                                                | Mitigación                                                                                                              |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| El `siteId` fuente pudo cambiar con la transferencia  | **Resuelto**: `GetSiteContext` confirma `b24dc2d0…` y la URL transferida (§3.1)                                         |
| Contenido real de los 5 posts no está en el repo      | Exportar del sitio transferido en §4; si la API no da `richContent`, scrapear los 5 slugs renderizados                  |
| Traducciones no tienen script de escritura en el repo | Confirmar endpoint de Published Content en `wix-docs`; si no hay write público, carga dashboard y registrar el bloqueo  |
| Los appDefId parecen "IDs del original"               | Son constantes de Wix; distinguirlos explícitamente de `siteId`/`appId` (§2.3)                                          |
| Orden de fields en colecciones SINGLE_ITEM            | Full-replace `UpdateDataCollection` con metadata del GET y verificación contra el `.astro` (§6.3)                       |
| SEO sobrescrito por Wix                               | Dashboard manda en producción; Get + merge + Set, verificar con query única y checker (§10)                             |
| Favicons: Wix sirve ICO propio en `/favicon.ico`      | Enlazar solo URLs Wix-hosted verificadas (§10.2.6)                                                                      |
| `robots.txt` custom exige dominio conectado           | **Decidido**: destino en `*.wix-site-host.com`; se acepta el default de Wix y no se promete `Sitemap:` custom (§10.2.5) |
| 429 de Wix al verificar en paralelo                   | Un worker / specs aisladas; no tratar como regresión                                                                    |
| CDN cache envenenado tras release                     | `?v=<BUILD_ID>` y rebuild antes de release                                                                              |

**Decisiones que el ejecutor debe tomar con el usuario antes de avanzar:**

1. ¿La copia incluye historial git o arranca limpia?
2. ¿Se conserva el texto de SEO con reescritura ASCII (regla del repo) o se pide aprobación de copia nueva?
3. ¿Las traducciones se cargan por API (si existe write) o desde el dashboard de Multilingual?
4. ¿Se clona el portfolio/forms/FAQ completo o se recorta a blog + CMS + media?
5. **Resuelto:** el destino se queda en `*.wix-site-host.com`; default de robots de Wix (§10.2.5).

---

## 14. Definición de done

- Proyecto destino con `siteId`/`appId`/URL propios, sin secretos del original.
- 23 colecciones con datos y orden de campos correcto; 5 posts; 2 colecciones /
  4 proyectos / 18 items de portfolio; 2 forms; 2 categorías / 22 preguntas FAQ.
- 4 locales con contenido base + 3 overlays por entidad traducible.
- Media, OG, favicons y PDF servidos desde el Media Manager destino.
- Títulos y meta descriptions por página/item publicados en el dashboard destino,
  ASCII-safe y verificados en HTML público.
- robots, llms y sitemap-full apuntando al destino.
- `astro check` limpio, tests focused en verde, consola sin errores propios,
  screenshots de las secciones cambiadas.
- Sin release hasta orden explícita.
