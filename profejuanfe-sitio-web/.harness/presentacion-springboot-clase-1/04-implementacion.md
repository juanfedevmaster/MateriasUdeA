# Implementación

## Historias implementadas

- HU-001: COMPLETA
- HU-002: COMPLETA (contenido técnico con placeholders; textos marcados con `<!-- TODO: revisar con el profesor -->`)
- HU-003: COMPLETA — Parte A (estructura, estilo diferenciado, TODOs). Parte B (prompt final y reglas definitivas) queda como pendiente para cuando el profesor entregue el contenido.
- HU-004: COMPLETA
- HU-005: COMPLETA

## Archivos creados

- `public/freetech-community/primera-clase-spring-boot/index.html`: página estática con 7 secciones (Arquitectura, Spring Initializr, Estructura de proyecto, Inyección de dependencias, Controladores REST, Verbos HTTP, IA). Calca el patrón de `guia-basica-java/index.html`: tokens inline en `:root`, header con cuadrícula blueprint, barra sticky `.bar/.nav`, tarjetas `.card/.shead/.body`, bloques `.code` con botón Copiar (1600 ms + fallback `getSelection`), diagramas de capas `.layers/.layer/.larrow`, tablas `.tbl table.stack`, sección IA diferenciada (`--accent-2` vino), botón "Descargar PDF" (`window.print()`), `@media print`.

- `public/freetech-community/primera-clase-spring-boot/index.test.js`: pruebas de inspección de string (HU-001, HU-002, HU-003, HU-004) + pruebas de comportamiento jsdom (botón Copiar camino feliz/fallback, `window.print`). 64 casos de prueba; el archivo también se ejecuta desde `dist/` por la copia de Vite (patrón idéntico a `public/staticwebapp.test.js`).

## Archivos modificados

- `src/data/topics/freetech-community.js`: se agregó una tercera entrada al array con `week:1`, `slug:'primera-clase-spring-boot'`, `url:'primera-clase-spring-boot/index.html'`, `title:'Primera clase de Spring Boot'`, `subtitle:'Arquitectura, Spring Initializr, inyección de dependencias, controladores REST y uso de IA'`, `available:true`. El `sync-topics.js` regeneró `public/freetech-community/topics.js` en el próximo build.

- `public/staticwebapp.config.json`: se agregó `"/freetech-community/primera-clase-spring-boot/*"` al array `navigationFallback.exclude`, junto a la entrada existente de `guia-basica-java`.

- `public/staticwebapp.test.js`: se agregó el caso `it('navigationFallback.exclude incluye primera-clase-spring-boot')` para verificar la nueva entrada del `exclude`.

- `src/pages/Course.test.jsx`: se agregaron dos grupos de tests: `HU-005 — tarjeta` (renderizado en el índice del curso: título, enlace, subtítulo, semana) y `HU-005 — fuente de datos` (campos `week`, `url`, `available`, `title`, `subtitle` del array).

## Verificación

- Build: OK (exit 0; `sync-topics` regeneró `public/freetech-community/topics.js` con la nueva entrada; `generate-meta` escribió los 7 HTML sin cambios; `dist/freetech-community/primera-clase-spring-boot/index.html` generado correctamente).
- Pruebas: 336 pasan, 1 falla (`scripts/copy-static.test.js > walk > lista todos los archivos recursivamente` — fallo preexistente, separador de ruta en Windows `sub\b.txt` vs `sub/b.txt`, fuera del alcance de esta funcionalidad).
- Lint: OK (exit 0).

## Desviaciones del plan

- **Ninguna desviación de alcance.** Se siguió el plan en todos sus pasos.
- El test file `index.test.js` corre dos veces (desde `public/` y desde `dist/`) porque Vite copia `public/` a `dist/` como lo hace con `staticwebapp.test.js`. Esto duplica la cobertura pero no introduce fallos; es un comportamiento ya establecido en el proyecto.
- La prueba `HU-002 comportamiento jsdom: botón Copiar` se implementó íntegramente (no fue necesario moverla al checklist manual); el enfoque de `new Function(scriptContent)()` resultó estable en jsdom.

## Pendientes

- **HU-003 Parte B**: el contenido final de la subsección "Configuración del agente" (prompt copiable) y las "Reglas de uso definitivas" deben ser entregados por el profesor y reemplazar los placeholders marcados con `<!-- TODO: ... (Parte B) -->` en la sección `#ia`.
- **Revisión general del contenido técnico**: todos los textos de las 6 secciones técnicas están marcados con `<!-- TODO: revisar con el profesor -->`. Especialmente:
  - `#initializr`: versión exacta de Spring Boot y si se agrega JPA/PostgreSQL desde la primera clase.
  - `#estructura`: si se incluye la carpeta `dto/` desde la clase 1.
  - `#inyeccion`: si se muestran las tres formas de inyección o solo constructor.
  - `#controladores`: si se explica `@ResponseBody` explícito vs implícito de `@RestController`.
  - `#verbos`: si se amplía la semántica de PATCH con un ejemplo `@PatchMapping`.
- **Checklist manual post-build** (HU-004): abrir `dist/freetech-community/primera-clase-spring-boot/index.html` en Chrome → Ctrl+P → verificar que la barra sticky desaparece, no hay cortes en medio de bloques de código/tablas, el fondo del header se imprime y no hay encabezados/pies del navegador al guardar como PDF.
- **og:title / og:description**: se usaron los textos placeholder; el profesor puede confirmar o ajustar antes del merge final.
