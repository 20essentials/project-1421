---
description: Testea, compila y publica manualmente en Wix — los tests antes del build y del release
---

Ejecuta la verificación completa en local, en este orden: testing → build → release.
Si cualquier paso falla, detente y NO hagas release. No se hace push a GitHub:
la publicación es directa en Wix desde esta máquina.

## Fase 1 — Servidor de desarrollo

1. Arranca el servidor con `npm run dev:fg` en segundo plano, siguiendo la
   regla de AGENTS.md:

```bash
npm run dev:fg > "<log>" 2>&1 &
```

2. Espera a que aparezca el banner "ready in ... ms" en el log antes de seguir
   (arranque en frío ~25-70 s). `playwright.config.ts` usa `reuseExistingServer: true`,
   así que los E2E reutilizarán este servidor.

## Fase 2 — Testing

3. `npm run check` — debe terminar con **0 errores, 0 warnings y 0 hints**.
   Si hay hints (imports o declaraciones sin usar), corrígelos antes de continuar.
4. `npm run test` — todos los tests de Vitest deben pasar.
5. `npm run test:e2e -- --workers=1` — todos los de Playwright deben pasar.
   Usa un solo worker para no disparar el throttling 429 de Wix
   (ver `docs/wix-platform-issues.md` §7). No reintentos en bucle.

## Fase 3 — Parar el servidor

6. Mata el PID que escucha en 4321:

```bash
netstat -ano | grep :4321
taskkill //PID <pid> //F
```

`npx astro dev stop` solo gestiona servidores en segundo plano de `wix dev`,
no uno en primer plano.

## Fase 4 — Build y release manual

7. `npm run build` — debe terminar con "Complete!".
8. `npm run release` — vuelve a compilar, sube y publica en el sitio de Wix.

Al terminar, muestra el resultado real de cada fase (check/test/e2e/build/release)
y la URL del sitio publicado. Nunca actives el release si falta algún test.
