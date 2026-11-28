---
description: Sube los commits locales a origin/main — GitHub Actions testea y despliega
---

Haz `git push origin main`. No ejecutes tests ni release en local: el workflow
`CI` los hace en su propio entorno y publica en Wix si todo pasa.

1. `git fetch origin` y `git status` para ver el estado real.
2. Si hay cambios pendientes sin commitear, avisa primero y pregunta si se deben commitear antes (usa el comando `commit`).
3. Haz `git push origin main`.
4. Si el push es rechazado (remoto adelantado), NO hagas force-push: avisa y pregunta cómo proceder (pull/rebase).
5. Al terminar, muestra el hash del último commit pusheado y el estado de la rama.
