---
description: Añade parallax de profundidad WebGPU a una imagen hero con img-auto-parallax y un mapa precalculado en Wix Media
---

Implementa `img-auto-parallax` con `src-depth` (sin inferencia en el navegador). Sigue
estos pasos al pie de la letra: los atributos, el gate de carga y las trampas salen del
código ya desplegado y de esta receta, no de memoria.

## 0. Requisitos

- `img-auto-parallax` en `dependencies`; `img-auto-parallax-build` y `sharp` en
  `devDependencies`. Si faltan:
  `npm i img-auto-parallax` y `npm i -D img-auto-parallax-build sharp`.
- Skills locales instaladas en `.agents/` (el script usa los helpers de seed para subir a
  Wix Media Manager). En un clon nuevo, instálalas antes de seguir.
- La foto debe estar ya en Wix Media y servirse como AVIF (`static.wixstatic.com`).
  Nunca subas un JPEG/PNG original: el mapa se genera en local y se sube como PNG.

## 1. Reúne las dos URLs de la foto

- **Foto renderizada**: la URL AVIF con `/v1/fit/...` que usa la página
  (p. ej. `…~mv2.avif/v1/fit/w_1600,h_1600,q_90,…`). Es la que va en `src`/`srcset`.
- **Original para el mapa**: la URL **bare** `https://static.wixstatic.com/media/<id>~mv2.avif`,
  sin el segmento `/v1/fit`. Comprueba que responde 200 y que
  `Access-Control-Allow-Origin: *`.
- El mapa de profundidad debe tener el **mismo aspect ratio** que la foto renderizada.
  El script lo valida con tolerancia 0,5 % y falla si no coincide.

## 2. Genera y sube el mapa de profundidad

Desde la raíz del repo:

```bash
node scripts/generate-hero-depth.mjs "<bare-avif-url>" "<nombre>-depth.png"
```

Sin argumentos reconstruye el mapa del hero de `/landing-page`. Con argumentos sirve para
cualquier imagen. El script:

1. descarga el AVIF original y lo convierte a PNG con `sharp`;
2. ejecuta `img-auto-parallax-build precompute --model depth-anything --resolution 518 --map-size full`;
3. valida el aspect ratio;
4. sube el PNG a Wix Media y espera `operationStatus: READY`;
5. imprime `src-depth="https://static.wixstatic.com/media/<id>~mv2.png"`.

Copia esa URL **bare** (sin `/v1/fit`) a la constante del componente y anota el mapping en
`docs/images-sitemap.txt` con fecha, origen y tamaño.

## 3. Markup del hero

Sustituye el `<img>` del hero por el componente con su fallback:

```astro
<img-auto-parallax
  src={HERO_IMAGE}
  srcset={imgFitSrcSet(HERO_IMAGE, [640, 960, 1280, 1600, 2000, 2560], 1600)}
  src-depth={HERO_DEPTH}
  sizes="100vw"
  width="1600"
  height="1066"
  loading="eager"
  fetchpriority="high"
  decoding="async"
  crossorigin="anonymous"
  idle="sway"
  smoothing="300"
  strength="0.03"
  focus-blur="0"
  alt=""
  class="hero__img"
>
  <img
    src={HERO_IMAGE}
    srcset={imgFitSrcSet(HERO_IMAGE, [640, 960, 1280, 1600, 2000, 2560], 1600)}
    sizes="100vw"
    width="1600"
    height="1066"
    loading="eager"
    fetchpriority="high"
    decoding="async"
    crossorigin="anonymous"
    alt=""
    class="hero__fallback"
  />
</img-auto-parallax>
```

- `width`/`height` son los intrínsecos de la variante **servida** (p. ej. 1600×1066); el
  mapa puede ser mayor (p. ej. 1800×1200) si el original es 3:2, mismo aspecto.
- El `<img>` hijo es obligatorio: sin WebGPU o con `prefers-reduced-motion` queda visible.
- Usa `imgFitSrcSet` de `src/shared/media.ts`; no montes el `srcset` a mano.
- `alt=""` si la foto es decorativa (el texto va encima del hero).

## 4. CSS

El componente lee `object-fit`/`object-position` del **host**, así que aplícalos ahí y
replica el encuadre en el fallback:

```css
.hero__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}
.hero__fallback {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}
```

## 5. Carga condicional (cero warnings)

En el `<script>` cliente del componente (nunca en el frontmatter: eso corre en SSR):

```js
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const gpu = (navigator as unknown as { gpu?: { requestAdapter(): Promise<unknown | null> } }).gpu;
if (!reducedMotion && gpu) {
  void gpu.requestAdapter().then(
    (adapter) => {
      if (adapter) void import("img-auto-parallax/define");
    },
    () => {},
  );
}
```

- No importes `define` sin comprobar el adaptador: Chrome sin GPU registra
  `No available adapters.` y la librería añade su propio `console.warn`.
- Con reduced-motion no se define el elemento y el `<img>` fallback es la versión final.
- Si el navegador no expone `navigator.gpu`, tampoco se importa nada.

## 6. Verificación obligatoria

1. `npx astro check` → **0 errores, 0 warnings, 0 hints**.
2. E2E focalizado (`tests/e2e/<hero>.spec.ts`): comprueba `src-depth`, que la imagen carga
   (`complete && naturalWidth > 0`, mirando `shadowRoot?.querySelector("img") ?? querySelector("img")`),
   `getComputedStyle(host).objectFit === "cover"`, hero ≈ 100vh y consola sin
   warnings/errores. En `playwright.config.ts`, Chromium debe arrancar con
   `--enable-unsafe-webgpu` (SwiftShader); sin ese flag, headless emite
   `No available adapters.`.
3. Arranca `npm run dev:fg` (nunca `npm run dev`), espera el banner "ready in", verifica
   `data-state="ready"` y consola limpia en desktop y móvil.
4. Captura sección en `.screenshots/` (desktop y móvil) tras cerrar el banner de cookies
   (`[data-sl-consent] [data-consent-reject]`) y esperar `img.decode()` de cada imagen.
5. Mata el dev server por PID (`netstat -ano | grep :4321` → `taskkill //PID <pid> //F`).
6. `npm run build`: no deben quedar `.onnx` ni `ort-wasm-*.wasm` en `dist/`. El plugin
   `drop-unused-depth-model-assets` de `astro.config.mjs` los elimina porque siempre
   usamos `src-depth`; si algún hero deja de pasarlo, revisa ese plugin antes de fiarte.

## Trampas ya vistas (no las repitas)

- `spawnSync npx.cmd EINVAL` en Windows → lanza el CLI con `process.execPath` y la ruta
  resuelta de `img-auto-parallax-build/dist/cli.mjs` (ya está en el script).
- `--map-size model` devuelve 518×350 (aspect 1,48 vs 1,5) → usa `--map-size full`.
- El mapa debe subirse como PNG y servirse con la URL bare; un `/v1/fit` reencodea los
  valores de profundidad.
- Playwright atraviesa shadow DOM: un locator `img` puede coincidir con el fallback y con
  el `<img>` interno (strict-mode violation); usa `evaluate` con
  `shadowRoot?.querySelector("img") ?? querySelector("img")`.
- El build emite ~48 MB de modelos ONNX + wasm de ORT aunque no se usen; el plugin los
  quita. No los vuelvas a meter.
