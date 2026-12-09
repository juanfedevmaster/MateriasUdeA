# Solicitud

Actualiza `../.github/workflows/azure-static-web-apps-polite-beach-064318f0f.yml` para que publique este proyecto React en lugar del sitio estático de BackUp.

Requisitos:

- Compilar en el workflow: `actions/setup-node` con la versión LTS de Node, `npm ci`, `npm test` y `npm run build` dentro de `profejuanfe-sitio-web`.
- Desplegar `profejuanfe-sitio-web/dist` con `Azure/static-web-apps-deploy` usando `skip_app_build: true`.
- Verificar que `staticwebapp.config.json` y los HTML que genera `generate-meta.js` queden en `dist/`.
- Conservar el secreto `AZURE_STATIC_WEB_APPS_API_TOKEN_POLITE_BEACH_064318F0F`, el job de cierre de PRs y los triggers actuales.
- No hacer push ni merge.

## Contexto adicional

Ruta del repo raíz: `/Volumes/JuanFe-M2/GITMateriasUdeA/`
Ruta del proyecto React: `/Volumes/JuanFe-M2/GITMateriasUdeA/profejuanfe-sitio-web/`
Ruta del workflow: `/Volumes/JuanFe-M2/GITMateriasUdeA/.github/workflows/azure-static-web-apps-polite-beach-064318f0f.yml`

Workflow actual (ver archivo) despliega todo el repo con `app_location: "./"` y `output_location: "."` y `skip_app_build: true`. Debe cambiarse para construir el proyecto React en el subdirectorio y publicar solo su `dist/`.

CLAUDE.md autoriza modificar el workflow pero NO ejecutar push, merge ni despliegue.
