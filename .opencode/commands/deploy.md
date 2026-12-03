---
description: Testea, compila, publica en Wix y pushea a origin/main
---

Ejecuta la verificación completa en local, en este orden: testing → build → release → commits y push a `origin/main`.
Si cualquier paso falla, detente y NO hagas release ni push. La publicación es directa en Wix desde esta máquina y además se pushea a `main`, donde GitHub Actions vuelve a verificar y desplegar.

## Fase 1 — Servidor de desarrollo

1. Arranca el servidor con `npm run dev:fg` en segundo plano, siguiendo la
   regla de AGENTS.md:

```bash
npm run dev:fg > "<log>" 2>&1 &
```

2. Espera a que aparezca el banner "ready in ... ms" en el log antes de seguir
   (arranque en frío ~25-70 s).

## Fase 2 — Testing

3. `npm run check` — debe terminar con **0 errores, 0 warnings y 0 hints**.
   Si hay hints (imports o declaraciones sin usar), corrígelos antes de continuar.
4. `npm run test` — todos los tests de Vitest deben pasar. Vitest ya corre en paralelo;
   no lo fuerces a un solo worker.

Los E2E de Playwright no bloquean el deploy: se ejecutan aparte, con varios workers,
y no forman parte de este comando.

## Fase 3 — Parar el servidor

5. Mata el PID que escucha en 4321:

```bash
netstat -ano | grep :4321
taskkill //PID <pid> //F
```

`npx astro dev stop` solo gestiona servidores en segundo plano de `wix dev`,
no uno en primer plano.

## Fase 4 — Build y release manual

6. `npm run build` — debe terminar con "Complete!".
7. `npm run release` — vuelve a compilar, sube y publica en el sitio de Wix.

## Fase 5 — Commits y push a origin/main

Los tests y el release ya se ejecutaron en las fases anteriores: no los repitas.

### Commits

8. `git status` + `git diff` (staged y unstaged) + `git log --oneline -10` para entender qué cambió y el estilo vigente.
9. Ignora archivos con contenido sensible (`.env`, keys, tokens). Si aparecen, ni los stagees: avisa de una vez y detente.
10. Si hay trabajo ya staged, commítalo primero tal cual está.
11. Agrupa el resto en **commits lógicos** por unidad de cambio (feature, bugfix, refactor…). Cada commit debe poder compilarse/funcionar por sí solo. Los archivos sueltos que apuntan al mismo cambio van juntos; no hagas un commit gigante con todo.
12. Stagea los archivos de cada grupo, revisa `git diff --cached` y commitea uno por uno, sin atajos y sin mezclar pasos.

#### Estilo de los mensajes (Conventional Commits)

Formato: `type(scope): descripción`

- `type` uno de: `feat`, `fix`, `perf`, `refactor`, `test`, `docs`, `chore`, `ci`, `build`, `style`.
- `scope` (opcional) = el área tocada, kebab-case corto y en singular: `cart`, `events`, `donations`, `dining`, `blog`, `nav`, `analytics`. Sin scope si es global (`chore: update dependencies`).
- Descripción: **inglés**, lowercase, imperativo de positiva ("add", "avoid", "align", "fix"), sin punto final, ≤ 72 caracteres.
- Si el cambio toca varios scopes para una misma unidad (p. ej. feat + su test), un solo commit: `feat(cart): add quantity stepper to cart line items` — los tests van dentro del mismo commit, no separados.
- Preferir 1 commit cohesivo por unidad antes que 5 commits granulares del mismo cambio.

#### Cuerpo del commit (opcional)

Solo cuando el commit no se explica en una línea: línea en blanco tras el subject, wrapped ~72 cols, explica el **por qué** (gotcha de API, decisión de diseño), no el qué. Nunca narres la acción ("esto cambia el archivo X").

#### Reglas duras de commits

- Nada de `git commit -i`, force-push, ni enmendar commits fallidos: si un hook rechaza, arregla y crea un commit nuevo.
- Antes de commitear revisa el diff efectivo que vas a stageear (`git diff --cached`): no commitees archivos ajenos al grupo ni touches accidentales (`package-lock.json` por `patch-package` solo entra si el grupo toca deps).
- NO commitear nunca: `.wix/`, `.tmp/`, `node_modules/`, nada en `.gitignore`.

### Push a origin/main

13. `git fetch origin` y, si `main` está adelantada respecto a `origin/main`, haz `git push origin main`.
14. Si el push es rechazado (remoto adelantado), NO hagas force-push: avisa y pregunta cómo proceder (pull/rebase).

Al terminar, muestra el resultado real de cada fase (check/test/build/release), los hashes de los commits creados (uno por línea), el hash del último commit pusheado, el estado de la rama y la URL del sitio publicado. Nunca actives el release si falta algún test.
