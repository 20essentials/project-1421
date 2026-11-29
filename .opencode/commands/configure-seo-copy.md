---
description: Configura titulos y meta descriptions del sitio con texto ASCII seguro, tras entender su proposito y alcance
agent: build
---

# Configure SEO copy (ASCII-safe)

`$ARGUMENTS` puede traer el brief, el idioma y el alcance. Si falta algo
importante, pregunta; no lo inventes.

## 0. Regla de caracteres (no negociable)

Todo texto que se escriba en titulos, meta descriptions y sus espejos sociales
debe usar solo ASCII imprimible (U+0020 a U+007E).

Permitidos: letras a-z/A-Z, digitos, espacio, coma, punto, dos puntos,
punto y coma, guion `-`, apostrofo recto `'`, barra `/`, parentesis, `|`,
`&`, `!` y `?`.

Prohibidos: letras acentuadas, la n con tilde, comillas curvas, guiones largos, elipsis,
emoji, U+FFFD y cualquier otro caracter no ASCII.

Si una palabra necesita acento en su idioma, NO te limites a borrar la tilde:
reescribe la frase con otra palabra que signifique lo mismo. Ejemplo:
`ogni scatto e un quadro` -> `ogni scatto racconta una storia`. Si es un nombre
propio, pregunta por un alias ASCII aceptado antes de usarlo.

## 1. Entender el sitio antes de escribir

Antes de redactar, lee y resume (sin adivinar):

- `README`, `AGENTS.md`, `DESIGN.md` y docs del proyecto.
- Copies reales de `src/`, paginas, colecciones CMS y planes de contenido.
- Titulos y descripciones actuales, con su idioma.
- Proposito, audiencia, oferta principal, diferencia, marca, ubicacion y tono.

Si el proposito o el alcance no estan claros, usa `question` con opciones
concretas: homepage, paginas seleccionadas, o convencion por tipo de pagina.
No asumas la homepage por defecto.

Escribe un brief de 2-3 frases y un mapa pagina -> intencion. Ese brief manda:
la copia debe sonar al sitio, no a un template generico.

## 2. Encontrar la fuente de la verdad

En un proyecto headless el HTML renderizado puede NO ser quien manda: el CMS o
el dashboard puede inyectar y sobreescribir `<title>` y metas.

Comprueba, sin inventar APIs:

1. HTML renderizado de la URL publica: `title`, `description`, `og:*`,
   `twitter:*`.
2. Layout/head del codigo y sus defaults por idioma.
3. Campos SEO del CMS/dashboard y permisos de escritura.
4. Skills y docs locales del proyecto para endpoints y cuerpo exactos.

Si no puedes confirmar la fuente o el permiso, para y pregunta. Nunca escribas
una copia que otra capa va a sobrescribir.

## 3. Inventario y propuesta

Lista cada objetivo con: id/URL, idioma, titulo actual, descripcion actual,
fuente y si es override o heredado.

Redacta propuestas con estos limites:

- Titulo: 50-60 caracteres. Marca + palabra clave + calificador. Unico por
  pagina. No rellenes con palabras clave repetidas.
- Descripcion: 140-160 caracteres. Beneficio + diferencia + audiencia o
  ubicacion. Una sola idea, distinta por pagina.
- Espejos sociales: si `og:title`, `og:description`, `twitter:title` o
  `twitter:description` son propios, alinealos. Si son heredados, dejalos
  heredar; no los clones para congelarlos.

Si la plataforma no soporta un titulo "global", no lo busques: usa pagina/item
o una convencion por tipo de pagina.

## 4. Aplicar

- Leer antes de escribir. Preserva todos los campos o tags existentes y cambia
  solo lo acordado.
- Un Get y un Set por objetivo, o el bulk real si la plataforma lo ofrece.
  Cuando la API reemplaza el conjunto completo, envia el conjunto completo.
- Publica solo cuando el usuario pida que sea visible ya. Si no, guarda el
  borrador y dilo explicitamente.
- No repitas escrituras iguales y no reintentes a ciegas tras un error.

## 5. Verificar (obligatorio)

1. Leer el valor efectivo en la URL publica o en la API de la plataforma.
2. Extraer `title`, `description`, `og:title`, `og:description`,
   `twitter:title` y `twitter:description`.
3. Asegurar que `/[^\x20-\x7E]/` no encuentre nada en ninguno. Reporta el
   numero de coincidencias (debe ser 0).
4. Si hay un checker de preview disponible, confirma que no aparezca `?` o
   U+FFFD en lugar de letras.

## 6. Reportar

Muestra el brief usado y, por objetivo, el titulo y la descripcion finales, la
fuente donde se aplicaron y el resultado de la verificacion. Si algo quedo sin
aplicar, explica que permiso o decision falta.

No hagas deploy ni release salvo que el usuario lo pida.
