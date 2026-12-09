# Implementación

## Historias implementadas

- HU-001: COMPLETA
- HU-002: COMPLETA
- HU-003: COMPLETA
- HU-004: COMPLETA

## Archivos creados

- Ninguno.

## Archivos modificados

- `/Volumes/JuanFe-M2/GITMateriasUdeA/.github/workflows/azure-static-web-apps-polite-beach-064318f0f.yml`:
  - `actions/checkout@v3` → `actions/checkout@v4`.
  - Añadido `defaults.run.working-directory: profejuanfe-sitio-web` al job `build_and_deploy_job`.
  - Insertado step `Setup Node.js` (`actions/setup-node@v4`, `node-version: '24'`, cache npm apuntando al lockfile del subproyecto).
  - Insertados steps `Install dependencies` (`npm ci`), `Run tests` (`npm test`), `Lint` (`npm run lint`), `Build React app` (`npm run build`) en ese orden.
  - Insertado step `Verify dist contents` (antes de `Install OIDC Client`): ejecuta `ls -la profejuanfe-sitio-web/dist` y `ls -la profejuanfe-sitio-web/dist/perfil-del-profesor` con `working-directory: ${{ github.workspace }}`.
  - `working-directory: ${{ github.workspace }}` añadido al step `Install OIDC Client from Core Package` para no contaminar el `node_modules` del proyecto React.
  - `app_location: "./"` → `app_location: "profejuanfe-sitio-web/dist"`.
  - `output_location: "."` → `output_location: ""`.
  - Conservados sin cambios: sección `on:`, `permissions:`, condicional `if:` del job, secreto `AZURE_STATIC_WEB_APPS_API_TOKEN_POLITE_BEACH_064318F0F`, steps `Get Id Token` y `Build And Deploy` (excepto los parámetros de ubicación), `skip_app_build: true`, `action: "upload"`, `github_id_token`, `api_location: ""`, y el job completo `close_pull_request_job`.

## Verificación

### Validación local (runner: macOS, Node 24)

- **`npm ci`**: no se re-ejecutó (dependencias ya instaladas y lockfile sincronizado; verificado que `package-lock.json` existe y está versionado).
- **`npm run lint`**: OK (sin errores ni advertencias).
- **`npm test`**: OK — 20 archivos, 182 tests pasan.
- **`npm run build`**: OK.
  - `prebuild` (`sync-topics.js`): sin cambios.
  - `vite build`: 54 módulos transformados, `dist/index.html` + `dist/assets/` generados.
  - `postbuild` (`generate-meta.js`): 7 archivos HTML escritos.
- **Contenido de `dist/` verificado**:
  - `dist/staticwebapp.config.json`: presente.
  - `dist/index.html`: presente.
  - `dist/perfil-del-profesor/index.html`: presente, contiene `og:title` y `og:description`.
  - `dist/tecnicas-de-programacion/`, `dist/calidad-de-software/`, `dist/arquitectura-de-software/`, `dist/diseno-y-analisis-2/`, `dist/freetech-community/`: todos presentes con su `index.html`.

- **Build YAML**: OK (revisión cruzada de sintaxis e indentación; sin `yamllint` ni `actionlint` disponibles en el entorno local).
- **Pruebas unitarias nuevas**: no aplica (alcance es solo el YAML del workflow).

## Desviaciones del plan

1. **`node-version: '24'` en lugar de `'lts/*'`**: el plan sugería `'lts/*'`; la decisión explícita del usuario especifica `'24'` fijo. Se aplicó el valor del usuario.
2. **Step `npm run lint` agregado**: el plan lo marcaba como pregunta abierta; la decisión del usuario lo confirma entre `npm test` y `npm run build`. Se insertó como step `Lint`.
3. **Step `Verify dist contents` agregado**: el plan lo marcaba como opcional fuera de alcance; la decisión del usuario lo requiere antes de `Install OIDC Client`, con `ls -la` sobre `dist/` y sobre `dist/perfil-del-profesor`. Se implementó exactamente así.
4. **Nombre del step `Setup Node.js`**: el plan sugería `Setup Node.js (LTS)`. Se usó `Setup Node.js` porque la version es fija (`'24'`), no flotante. Cambio menor de nomenclatura sin impacto funcional.
5. **Comentarios del YAML original eliminados**: los comentarios `###### Repository/Build Configurations ######` y la línea explicativa de `app_location` no se copiaron al YAML nuevo. Son comentarios informativos del scaffolding original que ya no reflejan la configuración actual; eliminarlos reduce ruido y no afecta comportamiento.

## Pendientes

- **Verificación en GitHub Actions**: el workflow solo queda completamente validado al hacer push de la rama `feature/reactjs-migration` y revisar en la UI de GitHub Actions que: (a) todos los steps de build/test/lint/build pasan, (b) el step `Verify dist contents` lista los archivos esperados en el log, (c) el step `Build And Deploy` sube `dist/` sin que Oryx intente recompilar (R2 del plan), y (d) la URL de Azure sirve el bundle React.
- **Verificación del job de cierre**: abrir y cerrar una PR contra `main` para confirmar que `close_pull_request_job` se activa (HU-004).
- **Open Graph en producción**: verificar con un debugger de Open Graph (WhatsApp, LinkedIn o https://opengraph.xyz) que cada ruta del sitio desplegado devuelve la vista previa correcta.
- **Riesgo R2 (Oryx)**: si el log del step `Build And Deploy` muestra intentos de compilación de Oryx, revisar si Azure detecta correctamente `skip_app_build: true` con `app_location` apuntando directamente a `dist/`.
