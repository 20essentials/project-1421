---
description: Prepara el proyecto descargado: comprueba Node.js contra .nvmrc, instala dependencias y verifica el resultado
---

Ejecuta este comando desde la raíz del proyecto descargado.

## Pasos

1. Comprueba la versión de Node.js del equipo y la que pide el proyecto:

```bash
node -v
type .nvmrc
```

En PowerShell usa `Get-Content .nvmrc`.

2. Compara las dos versiones. Si no coinciden, no instales nada todavía: di al usuario qué versión falta y cómo obtenerla (Node 24 LTS desde https://nodejs.org/). Si usa nvm-windows, ejecuta `nvm use 24` dentro de la carpeta del proyecto. Repite `node -v` hasta que coincida con `.nvmrc`.

3. Instala las dependencias:

```bash
npm install
```

4. Verifica que la instalación terminó sin errores y muestra las versiones finales con `node -v` y `npm -v`.

5. Comprueba que existen `wix.config.json`, `.env.example` y `AGENTS.md`. No modifiques `wix.config.json`: el proyecto descargado ya apunta al sitio Wix correcto.

6. No arranques el servidor ni ejecutes tests: eso se hace en los pasos siguientes de la guía.

Al terminar, informa en una línea de la versión de Node.js usada y de si las dependencias quedaron instaladas.
