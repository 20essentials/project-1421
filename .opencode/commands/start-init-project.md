---
description: Prepara el proyecto descargado: verifica Node.js, instala dependencias, crea el repositorio GitHub público, publica el código y guarda el enlace en metadata.txt
---

Ejecuta este comando desde la raíz del proyecto descargado.

## Objetivo

Dejar el proyecto listo para trabajar y publicado en un repositorio GitHub público, con el enlace del repositorio guardado en `metadata.txt`.

## Pasos

### 1. Comprobar requisitos

```bash
git --version
gh --version
gh auth status
```

Si `gh auth status` falla, detente y pide al usuario que ejecute `gh auth login` (paso 8 de la guía) antes de continuar.

Comprueba también la identidad de Git:

```bash
git config --global user.name
git config --global user.email
```

Si falta alguna, detente y pide al usuario que configure `git config --global user.name` y `git config --global user.email` (paso 7). No inventes datos.

### 2. Comprobar Node.js e instalar dependencias

```bash
node -v
cat .nvmrc
```

En PowerShell usa `Get-Content .nvmrc`.

Compara las dos versiones. Si no coinciden, no instales nada todavía: di al usuario qué versión falta y cómo obtenerla (Node 24 LTS desde https://nodejs.org/). Si usa nvm-windows, ejecuta `nvm use 24` dentro de la carpeta del proyecto. Repite `node -v` hasta que coincida con `.nvmrc`.

Instala las dependencias:

```bash
npm install
```

Verifica que terminó sin errores y muestra `node -v` y `npm -v`.

Comprueba que existen `wix.config.json`, `.env.example` y `AGENTS.md`. No modifiques `wix.config.json`: el proyecto descargado ya apunta al sitio Wix correcto.

### 3. Inicializar Git y comprobar el remoto

Comprueba si ya existe un repositorio Git y un remoto:

```bash
git rev-parse --is-inside-work-tree 2>/dev/null
git remote get-url origin 2>/dev/null
```

- Si **no** hay repositorio Git, inicialízalo y haz el primer commit:

```bash
git init -b main
git add -A
git commit -m "Initial commit"
```

- Si hay repositorio Git pero **no** hay remoto `origin`, haz commit de lo que falte y continúa:

```bash
git add -A
git commit -m "Initial commit"
```

  Si no hay nada que commitear, ignora el error del commit y continúa.

- Si hay un remoto `origin`, comprueba que pertenece a la cuenta autenticada:
  - Obtén la URL (`git remote get-url origin`) y la cuenta (`gh api user --jq .login`).
  - Si la URL contiene `github.com/<cuenta>/`, el repositorio ya está listo: **no** crees otro y salta al paso 5.
  - Si no la contiene, **detente** y avisa al usuario: no publiques este código en un repositorio ajeno.

### 4. Elegir un buen nombre y crear el repositorio público

Primero elige un nombre corto, descriptivo y en kebab-case:

- Usa como base el nombre de la carpeta del proyecto (el último segmento de la ruta actual).
- Pásalo a minúsculas, cambia espacios y guiones bajos por `-`, quita acentos y caracteres no válidos, y elimina guiones repetidos o en los extremos.
- Si el resultado es genérico (`wix-astro-blank`, `blank`, `starter`, `template`, `project`, `my-project`, `site`, `app`) o tiene menos de 3 caracteres, no lo uses: busca un nombre útil en `README.md` o `AGENTS.md` y propone `<nombre>-wix`; si no hay información, pregunta al usuario.
- Si el repositorio ya existe en la cuenta, añade `-2`, `-3`, etc. hasta encontrar uno libre, o pregunta al usuario.
- Muestra el nombre elegido antes de crear el repositorio.

Para conocer la cuenta y comprobar si el nombre existe:

```bash
gh api user --jq .login
gh repo view <cuenta>/<nombre> --json name 2>/dev/null || true
```

Crea el repositorio **público** y sube el código (los repositorios públicos tienen minutos ilimitados de GitHub Actions):

```bash
gh repo create <nombre> --public --source=. --remote=origin --push
```

Si el comando falla porque el repositorio ya existe, vuelve a elegir otro nombre y repite.

### 5. Guardar el enlace en metadata.txt

Obtén la URL exacta del repositorio:

```bash
gh repo view --json url --jq .url
```

Crea o actualiza `metadata.txt` en la raíz del proyecto con este contenido (usa la herramienta de escritura de archivos, no un comando de shell):

```text
Repository GitHub: <URL>
```

Añade y publica el archivo:

```bash
git add metadata.txt
git commit -m "Add repository metadata"
git push
```

Si `metadata.txt` está ignorado por Git, usa `git add -f metadata.txt`.

### 6. Verificación final

```bash
git status -sb
git remote -v
gh repo view --json url --jq .url
cat metadata.txt
```

En PowerShell usa `Get-Content metadata.txt`.

Debe cumplirse:

- `git status -sb` muestra `## main...origin/main` y ningún cambio pendiente.
- `git remote -v` muestra `origin` con la URL del repositorio.
- `metadata.txt` contiene el enlace del repositorio.

### 7. No arranques el servidor ni ejecutes tests

Eso se hace en los pasos siguientes de la guía.

Al terminar, informa en una línea: versión de Node.js usada, si las dependencias quedaron instaladas y el enlace del repositorio GitHub.
