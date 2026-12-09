# Historias de usuario — Actualización del workflow de despliegue a React + Vite

---

## HU-001: Compilar y probar el proyecto React en CI antes de desplegar

**Como** mantenedor del proyecto
**Quiero** que el workflow instale dependencias, ejecute las pruebas y compile el proyecto React antes de publicarlo
**Para** garantizar que solo se despliega código que compila y pasa las pruebas

### Criterios de aceptación

Escenario: El proyecto compila y las pruebas pasan en un push a main
  Dado que se hace push a la rama `main`
  Cuando el job `build_and_deploy_job` inicia
  Entonces el workflow hace checkout del repositorio
  Y ejecuta `actions/setup-node` apuntando a la versión LTS de Node
  Y ejecuta `npm ci` dentro del directorio `profejuanfe-sitio-web`
  Y ejecuta `npm test` dentro del directorio `profejuanfe-sitio-web`
  Y ejecuta `npm run build` dentro del directorio `profejuanfe-sitio-web`
  Y todos los pasos terminan con código de salida 0

Escenario: Las pruebas fallan y el despliegue se detiene
  Dado que se hace push a la rama `main`
  Cuando el paso `npm test` termina con error
  Entonces los pasos siguientes no se ejecutan
  Y el job falla con un error visible en el log

### Notas
- El directorio de trabajo de cada paso de compilacion es `profejuanfe-sitio-web/` (subdirectorio del repositorio raiz).
- La version LTS de Node debe especificarse en `actions/setup-node`; el numero exacto de la LTS vigente es un detalle de implementacion.
- Fuera de alcance: cambios en el codigo de la aplicacion React o en la suite de pruebas.

### Supuestos
- El repositorio no usa submódulos de Git que requieran configuracion adicional de checkout para el proyecto React.
- `npm test` termina en modo no interactivo (sin watch) tal como esta configurado actualmente en `package.json`.

---

## HU-002: Publicar solo el directorio `dist/` generado por Vite

**Como** mantenedor del proyecto
**Quiero** que el workflow despliegue unicamente el contenido de `profejuanfe-sitio-web/dist/` a Azure Static Web Apps
**Para** que el sitio publicado refleje exactamente la salida del build de React y no exponga archivos fuente ni el resto del repositorio

### Criterios de aceptación

Escenario: El deploy apunta al directorio dist con skip_app_build activado
  Dado que el build de React termino correctamente y `dist/` fue generado
  Cuando el paso `Build And Deploy` usa `Azure/static-web-apps-deploy@v1`
  Entonces el parametro `app_location` apunta a `profejuanfe-sitio-web/dist`
  Y el parametro `output_location` esta vacio o en `.`
  Y el parametro `skip_app_build` tiene el valor `true`
  Y el parametro `action` tiene el valor `upload`

Escenario: staticwebapp.config.json esta presente en dist antes del deploy
  Dado que se ejecuto `npm run build`
  Cuando el paso de deploy toma el contenido de `profejuanfe-sitio-web/dist/`
  Entonces `dist/staticwebapp.config.json` existe en ese directorio

Escenario: Los HTML con Open Graph generados por generate-meta.js estan en dist
  Dado que se ejecuto `npm run build` (que incluye el postbuild `generate-meta.js`)
  Cuando el paso de deploy toma el contenido de `profejuanfe-sitio-web/dist/`
  Entonces existen archivos `index.html` en subdirectorios de `dist/` correspondientes a cada ruta de la aplicacion (por ejemplo `dist/perfil-del-profesor/index.html`)
  Y cada uno contiene las etiquetas `og:title` y `og:description` de su pagina

### Notas
- `staticwebapp.config.json` llega a `dist/` porque esta en `public/`; Vite lo copia automaticamente durante el build. Verificarlo es responsabilidad del step de build, no del deploy.
- `generate-meta.js` se ejecuta como script `postbuild`; el workflow no necesita invocarlo por separado.
- Fuera de alcance: modificar `generate-meta.js`, `staticwebapp.config.json` ni el contenido HTML.

### Supuestos
- El script `postbuild` esta registrado en `package.json` y se ejecuta automaticamente al terminar `npm run build`.
- `public/staticwebapp.config.json` ya existe en el repositorio antes de que corra el workflow.

---

## HU-003: Conservar el secreto de Azure y los triggers existentes

**Como** mantenedor del proyecto
**Quiero** que el workflow actualizado mantenga el mismo secreto de autenticacion, los mismos triggers y el mismo token OIDC que el workflow original
**Para** que el despliegue siga autenticandose correctamente contra Azure sin necesidad de rotar credenciales ni cambiar la configuracion del portal

### Criterios de aceptación

Escenario: El secreto de API token se referencia igual que antes
  Dado el workflow actualizado
  Cuando el paso de deploy se ejecuta
  Entonces el parametro `azure_static_web_apps_api_token` referencia `secrets.AZURE_STATIC_WEB_APPS_API_TOKEN_POLITE_BEACH_064318F0F`

Escenario: Los triggers del workflow no cambian
  Dado el workflow actualizado
  Cuando se revisa la seccion `on:`
  Entonces el trigger `push` apunta a la rama `main`
  Y el trigger `pull_request` escucha los tipos `opened`, `synchronize`, `reopened` y `closed` sobre la rama `main`

Escenario: El token OIDC se obtiene y se pasa al deploy
  Dado el workflow actualizado
  Cuando el job `build_and_deploy_job` se ejecuta
  Entonces el permiso `id-token: write` esta declarado en el job
  Y los pasos de instalacion del cliente OIDC y de obtencion del ID token estan presentes
  Y el parametro `github_id_token` del paso de deploy recibe el resultado del step `idtoken`

### Notas
- El nombre del secreto es fijo y no debe modificarse: `AZURE_STATIC_WEB_APPS_API_TOKEN_POLITE_BEACH_064318F0F`.
- Fuera de alcance: rotar o crear el secreto en GitHub; configurar la app en el portal de Azure.

### Supuestos
- El secreto ya esta configurado en el repositorio de GitHub con exactamente ese nombre.
- No se requieren cambios en la configuracion de la Static Web App en Azure.

---

## HU-004: Conservar el job de cierre de Pull Requests

**Como** mantenedor del proyecto
**Quiero** que el workflow conserve el job `close_pull_request_job` sin cambios
**Para** que Azure limpie automaticamente los entornos de preview cuando se cierra una PR, igual que con el workflow original

### Criterios de aceptación

Escenario: El job de cierre se ejecuta cuando una PR se cierra
  Dado que se cierra una Pull Request contra la rama `main`
  Cuando GitHub Actions evalua el workflow
  Entonces el job `close_pull_request_job` se ejecuta
  Y ejecuta `Azure/static-web-apps-deploy@v1` con `action: "close"`

Escenario: El job de cierre no se ejecuta en push ni en PRs abiertas
  Dado que se hace push a `main` o se abre una PR
  Cuando GitHub Actions evalua el workflow
  Entonces el job `close_pull_request_job` no se ejecuta

Escenario: El secreto de API token no es requerido en el job de cierre
  Dado el workflow actualizado
  Cuando se revisa el job `close_pull_request_job`
  Entonces el paso `Close Pull Request` no recibe el parametro `azure_static_web_apps_api_token`
  Y su estructura es identica a la del workflow original

### Notas
- Este job no necesita el token de API; usa la identidad del workflow de GitHub. Conservarlo exactamente igual es suficiente.
- Fuera de alcance: modificar la logica de limpieza de entornos en Azure.

### Supuestos
- Azure Static Web Apps gestiona los entornos de preview mediante la accion `close` sin requerir cambios adicionales en la configuracion del portal.
