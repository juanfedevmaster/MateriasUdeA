# Plan técnico — Actualización del workflow de despliegue a React + Vite

## Contexto del proyecto

- **Stack**: React 19 + Vite 8 (JavaScript, sin TypeScript), react-router-dom 7, Vitest 5 + Testing Library + jsdom, ESLint 10. Node LTS actual: **Node 22** (recomendada).
- **Arquitectura**: SPA en `profejuanfe-sitio-web/` (subdirectorio del repo raíz `GITMateriasUdeA`). El repo raíz contiene además `BackUp/` (sitio HTML original, solo lectura) y otros directorios documentales que NO deben publicarse. El workflow actual vive en el repo raíz, en `.github/workflows/azure-static-web-apps-polite-beach-064318f0f.yml`.
- **Scripts relevantes** (`package.json`):
  - `prebuild`: `node scripts/sync-topics.js` (genera `public/<curso>/topics.js`).
  - `build`: `vite build`.
  - `postbuild`: `node scripts/generate-meta.js` (genera `dist/<ruta>/index.html` con Open Graph).
  - `test`: `vitest run` (modo no interactivo, válido para CI).
- **Artefacto final**: `profejuanfe-sitio-web/dist/` incluye `index.html`, `assets/`, `staticwebapp.config.json` (viene de `public/`) y los HTML por ruta generados por `generate-meta.js`. Confirmado en ejecución local: se emiten 7 HTML (home + perfil + 5 cursos).
- **Comando de build**: `npm run build` (dentro de `profejuanfe-sitio-web/`).
- **Comando de pruebas**: `npm test` (dentro de `profejuanfe-sitio-web/`).
- **Estado actual**:
  - Build: **OK** (vite build + postbuild generan `dist/` con 7 `index.html`).
  - Pruebas: **OK** (20 archivos, 182 tests pasan).
  - Workflow actual: funciona para el sitio HTML original (`app_location: "./"`, `skip_app_build: true`) pero publica todo el repo, NO el build de React. Requiere reemplazo.

## HU-001 + HU-002 + HU-003 + HU-004: Workflow unificado de build/deploy React

Dado el tamaño reducido del YAML y la fuerte interdependencia entre historias (todas tocan el mismo archivo), se diseña una única actualización coherente. El orden de implementación sugerido por el análisis (HU-003 → HU-001 → HU-002 → HU-004) se respeta dentro del mismo archivo.

### Archivos a modificar

- `/Volumes/JuanFe-M2/GITMateriasUdeA/.github/workflows/azure-static-web-apps-polite-beach-064318f0f.yml`
  - Qué cambia:
    1. Agregar `defaults.run.working-directory: profejuanfe-sitio-web` al job `build_and_deploy_job` para que los pasos `run:` ejecuten los comandos npm en el subdirectorio sin repetirlo.
    2. Insertar entre el paso de checkout y el paso de OIDC los pasos: `actions/setup-node@v4` (Node LTS con caché npm), `npm ci`, `npm test`, `npm run build`.
    3. Cambiar en el paso `Build And Deploy` los parámetros:
       - `app_location: "./"` → `app_location: "profejuanfe-sitio-web/dist"`.
       - `output_location: "."` → `output_location: ""` (vacío; el contenido ya es el build final).
       - Mantener `skip_app_build: true` y `action: "upload"`.
    4. Conservar sin cambios: `on:` (push main + pull_request opened/synchronize/reopened/closed en main), permisos `id-token: write` y `contents: read`, pasos OIDC (`Install OIDC Client`, `Get Id Token`), secreto `AZURE_STATIC_WEB_APPS_API_TOKEN_POLITE_BEACH_064318F0F`, parámetro `github_id_token: ${{ steps.idtoken.outputs.result }}`, condicional `if:` del job, `actions/checkout` con `submodules: true` y `lfs: false`.
    5. Actualizar `actions/checkout@v3` → `actions/checkout@v4` (versión estable vigente; evita avisos de deprecación de Node 16). **Decisión pendiente (ver Preguntas abiertas)**.
    6. Conservar íntegramente el job `close_pull_request_job` tal como está (sin `app_location`, sin `azure_static_web_apps_api_token`, solo `action: "close"`).

### Archivos a crear

- Ninguno. Todo el cambio ocurre en el YAML existente.

### Diseño del YAML nuevo (estructura y orden exacto)

```yaml
name: Azure Static Web Apps CI/CD

on:
  push:
    branches:
      - main
  pull_request:
    types: [opened, synchronize, reopened, closed]
    branches:
      - main

jobs:
  build_and_deploy_job:
    if: github.event_name == 'push' || (github.event_name == 'pull_request' && github.event.action != 'closed')
    runs-on: ubuntu-latest
    name: Build and Deploy Job
    permissions:
      id-token: write
      contents: read
    defaults:
      run:
        working-directory: profejuanfe-sitio-web
    steps:
      - uses: actions/checkout@v4            # (o @v3 si se decide no actualizar)
        with:
          submodules: true
          lfs: false

      - name: Setup Node.js (LTS)
        uses: actions/setup-node@v4
        with:
          node-version: 'lts/*'              # LTS vigente (Node 22 hoy)
          cache: 'npm'
          cache-dependency-path: profejuanfe-sitio-web/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test

      - name: Build React app
        run: npm run build                   # ejecuta prebuild + vite build + postbuild

      - name: Install OIDC Client from Core Package
        run: npm install @actions/core@1.6.0 @actions/http-client
        working-directory: ${{ github.workspace }}   # OIDC helper fuera del proyecto React

      - name: Get Id Token
        uses: actions/github-script@v6
        id: idtoken
        with:
          script: |
            const coredemo = require('@actions/core')
            return await coredemo.getIDToken()
          result-encoding: string

      - name: Build And Deploy
        id: builddeploy
        uses: Azure/static-web-apps-deploy@v1
        with:
          azure_static_web_apps_api_token: ${{ secrets.AZURE_STATIC_WEB_APPS_API_TOKEN_POLITE_BEACH_064318F0F }}
          action: "upload"
          app_location: "profejuanfe-sitio-web/dist"
          api_location: ""
          output_location: ""
          github_id_token: ${{ steps.idtoken.outputs.result }}
          skip_app_build: true

  close_pull_request_job:
    if: github.event_name == 'pull_request' && github.event.action == 'closed'
    runs-on: ubuntu-latest
    name: Close Pull Request Job
    steps:
      - name: Close Pull Request
        id: closepullrequest
        uses: Azure/static-web-apps-deploy@v1
        with:
          action: "close"
```

Notas de diseño:

- **`app_location` vs. `defaults.working-directory`**: `Azure/static-web-apps-deploy@v1` resuelve `app_location` desde la raíz del repo (contexto Docker), no desde `working-directory`. Por eso `app_location` lleva la ruta completa `profejuanfe-sitio-web/dist`, aunque los pasos `run:` usen `working-directory: profejuanfe-sitio-web`.
- **`output_location: ""`**: con `skip_app_build: true`, la acción trata `app_location` como el directorio ya construido. Un `output_location` vacío (o `""`) le indica que no debe buscar una subcarpeta adicional. Equivale funcionalmente a `.` pero evita ambigüedad.
- **OIDC helper (`npm install @actions/core@1.6.0`)**: se ejecuta fuera del proyecto React (vía `working-directory: ${{ github.workspace }}`) para no contaminar el `package.json` ni el `node_modules` del build React (que ya terminó). Alternativa más limpia: ejecutar el OIDC helper ANTES de `setup-node`/`npm ci`/`build` para que no haya conflicto; sin embargo, la posición actual (después del build) coincide con el original y minimiza la diferencia. **Decisión de implementación**.
- **`cache: 'npm'`** acelera futuras ejecuciones; `cache-dependency-path` apunta al lockfile del subproyecto.
- **No se agrega `npm run lint`**: las historias no lo piden; CLAUDE.md sí lo lista pero el análisis lo dejó como pregunta abierta.

### Pruebas

Las pruebas automáticas de código no aplican a YAML de CI/CD (no hay framework de test para un workflow de GitHub Actions dentro de este repo; Vitest no cubre YAML). La verificación es manual y por ejecución real del pipeline.

Mapeo criterios → verificación:

| Criterio (HU-xx) | Cómo se verifica |
|---|---|
| HU-001 · build + tests se ejecutan en orden en push a main | Lectura manual del YAML (orden de steps) + ejecución real del workflow en un push de prueba a una rama. |
| HU-001 · fallo de tests detiene el pipeline | GitHub Actions corta en el primer step fallido por defecto (no requiere `continue-on-error: false` explícito). Verificable induciendo un test fallido en una PR scratch. |
| HU-001 · `setup-node` usa LTS | Lectura manual (`node-version: 'lts/*'`) + log del step "Setup Node.js" en la ejecución. |
| HU-001 · npm ci / npm test / npm run build en `profejuanfe-sitio-web` | Lectura manual (`defaults.run.working-directory`) + log de cada step. |
| HU-002 · `app_location: profejuanfe-sitio-web/dist`, `skip_app_build: true`, `action: upload`, `output_location` vacío | Lectura manual del YAML + log del step "Build And Deploy" (Azure imprime los parámetros recibidos). |
| HU-002 · `dist/staticwebapp.config.json` presente | Ya validado localmente (`public/staticwebapp.config.json` copiado por Vite); verificable añadiendo un paso diagnóstico opcional `ls profejuanfe-sitio-web/dist` si se desea evidencia en log. Fuera de alcance añadirlo. |
| HU-002 · HTML con Open Graph en subrutas (`dist/<ruta>/index.html`) | Ya validado localmente: `postbuild` emite 7 archivos (home, perfil, 5 cursos). Verificable con `ls` opcional. |
| HU-003 · secreto `AZURE_STATIC_WEB_APPS_API_TOKEN_POLITE_BEACH_064318F0F` | Lectura manual + ejecución exitosa del deploy. |
| HU-003 · triggers `push` main y `pull_request` [opened, synchronize, reopened, closed] | Lectura manual del bloque `on:`. |
| HU-003 · `id-token: write` + steps OIDC + `github_id_token` conectado | Lectura manual de `permissions`, `steps` OIDC y parámetro del deploy. |
| HU-004 · `close_pull_request_job` corre al cerrar PR | Lectura manual del `if:` del job + prueba cerrando una PR sintética. |
| HU-004 · job de cierre no corre en push ni PR abierta | Lectura manual del `if:` (condición mutuamente exclusiva con `build_and_deploy_job`). |
| HU-004 · job de cierre sin `azure_static_web_apps_api_token` | Lectura manual: el step solo tiene `action: "close"`. |

Validación sintáctica recomendada antes de pushear:

- **actionlint** (no instalado localmente). Comando sugerido en cualquier entorno con él: `actionlint .github/workflows/azure-static-web-apps-polite-beach-064318f0f.yml`.
- **yamllint** como alternativa ligera.
- **Ejecución en rama de prueba**: push a `feature/reactjs-migration` activa el workflow; revisar en GitHub Actions UI que: (a) tests y build pasen, (b) deploy publique `dist/`, (c) la URL de Azure sirva el bundle React y las vistas previas de Open Graph funcionen al compartir cada ruta (test manual en WhatsApp/LinkedIn o con un debugger de Open Graph).

### Pasos de implementación (en orden)

1. Hacer backup mental del YAML actual (git ya lo tiene en historia).
2. Editar `/Volumes/JuanFe-M2/GITMateriasUdeA/.github/workflows/azure-static-web-apps-polite-beach-064318f0f.yml` aplicando el diseño anterior, respetando este orden lógico (análogo a HU-003 → HU-001 → HU-002 → HU-004):
   a. Confirmar que `on:`, `permissions:`, secreto, pasos OIDC y job `close_pull_request_job` no se tocan en sustancia (HU-003, HU-004).
   b. Añadir `defaults.run.working-directory: profejuanfe-sitio-web` (HU-001).
   c. Insertar step `Setup Node.js (LTS)` con `actions/setup-node@v4` y cache npm (HU-001).
   d. Insertar steps `Install dependencies` (`npm ci`), `Run tests` (`npm test`), `Build React app` (`npm run build`) en ese orden (HU-001).
   e. Ajustar `working-directory: ${{ github.workspace }}` en el step `Install OIDC Client` para no instalar deps OIDC dentro de `profejuanfe-sitio-web` (HU-003).
   f. Cambiar `app_location`, `output_location` en el step `Build And Deploy` (HU-002).
3. Validar sintaxis con `actionlint` si se puede instalar, o con lectura cruzada contra la referencia oficial de Azure/static-web-apps-deploy.
4. Commit en la rama `feature/reactjs-migration` (no en main). No hacer push automático ni merge; eso lo decide el usuario.
5. Al pushear la rama, revisar manualmente en GitHub Actions:
   - El job build+deploy corre, tests pasan, build pasa, deploy sube `dist/`.
   - El job `close_pull_request_job` NO corre en ese push.
   - Al abrir y luego cerrar una PR scratch contra `main`, se activa el job de cierre.

## Riesgos

- **R1 · `actions/checkout@v3` usa Node 16 (deprecado en runners)**: GitHub ya muestra avisos. Mitigación: actualizar a `@v4`. Si el usuario prefiere mantener `@v3` por consistencia, el workflow seguirá funcionando pero con warnings.
- **R2 · Resolución de `app_location` con `skip_app_build: true`**: La acción Oryx de Azure puede intentar buildear si no detecta correctamente `skip_app_build`. Confirmado por documentación oficial: con `skip_app_build: true` el contenido de `app_location` se sube tal cual. Mitigación: validar en la primera ejecución real que no aparezcan logs de Oryx intentando compilar.
- **R3 · El `BackUp/` del repo raíz ya no se publica**: cambiar `app_location` a `profejuanfe-sitio-web/dist` deja fuera el sitio HTML original. Esto es DESEADO (migración), pero cualquier enlace antiguo que apuntara a archivos HTML servidos desde `BackUp/` dejará de resolver. Mitigación: ya cubierta por `src/data/seo.js` + rutas de `App.jsx` + `staticwebapp.config.json` + decks copiados a `public/`.
- **R4 · Submódulos**: `submodules: true` se conserva por precaución según las historias; si el repo no tiene submódulos reales, el flag es inocuo. Si alguna vez se agrega un submódulo privado, requerirá token adicional. No bloquea hoy.
- **R5 · El OIDC helper (`@actions/core@1.6.0`) se instala en el working-directory por defecto**: si no se mueve con `working-directory: ${{ github.workspace }}`, crearía un `node_modules` paralelo en `profejuanfe-sitio-web/` después del build. No rompe el deploy porque el deploy toma `dist/`, pero ensucia el filesystem del runner. Mitigación: aplicar el `working-directory` explícito al step, como en el diseño.
- **R6 · `Azure/static-web-apps-deploy@v1` sin pin de SHA**: una ruptura upstream bloquearía el despliegue. Mitigación (opcional, fuera del alcance de las historias): fijar por SHA.
- **R7 · Caché npm con lockfile ausente**: el proyecto tiene `package-lock.json` (asumido; `npm ci` falla sin él). Verificar que esté versionado en `feature/reactjs-migration`. Si no existe, `npm ci` fallará; generar el lockfile localmente y commitearlo antes.

## Preguntas abiertas

- ¿Se autoriza actualizar `actions/checkout@v3` → `actions/checkout@v4` para evitar warnings de Node 16 deprecado? Las historias no lo piden explícitamente.
- ¿Se mantiene `submodules: true` en el checkout o se elimina? El análisis (observación HU-001) lo dejó como decisión del desarrollador. El plan asume mantenerlo (coincide con el workflow actual y con lo que las historias piden conservar).
- ¿Se agrega `npm run lint` como paso de CI? Recomendado por CLAUDE.md ("una tarea está terminada solo si build, pruebas y lint pasan"), pero omitido en las historias. Decisión del usuario.
- ¿Se desea un step opcional de diagnóstico (`ls profejuanfe-sitio-web/dist`) para dejar evidencia en log de que `staticwebapp.config.json` y los HTML de Open Graph existen antes del deploy? Útil para troubleshooting, no exigido por las historias.
- Node version: `'lts/*'` apunta a la LTS vigente (hoy Node 22). ¿Preferible fijarla explícitamente a `'22'` para reproducibilidad, o dejarla flotando con la LTS para recibir actualizaciones automáticas?
- ¿El `package-lock.json` de `profejuanfe-sitio-web/` está commiteado en la rama `feature/reactjs-migration`? `npm ci` lo requiere.
