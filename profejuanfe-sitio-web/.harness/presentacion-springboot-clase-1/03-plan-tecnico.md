# Plan técnico — Presentación "Primera clase de Spring Boot"

> Funcionalidad: nueva página estática bajo `freetech-community/` + tarjeta en el índice del curso.
> Fuentes: `01-historias.md`, `02-analisis-hu.md`, `CLAUDE.md`.
> Decisiones del profesor incorporadas: (1) IA = Claude, prompt se arma en clase, la sección de IA muestra solo la ESTRUCTURA BÁSICA de un prompt como guía; (2) reglas de uso de IA redactadas como ejemplo; (3) la entrada del índice usa `week: 1`; (4) contenido técnico con placeholders que el profesor revisa después, ejemplos sobre el dominio TIENDA DE PRODUCTOS ONLINE.

---

## Contexto del proyecto

- **Stack y versiones**: React 19.3 + Vite 8 (JavaScript, sin TypeScript), react-router-dom 7, Vitest 5 + @testing-library/react 16 + jsdom 31, ESLint 10.
- **Arquitectura y patrones detectados**:
  - SPA React para Home, Perfil y los 5 índices de curso. Páginas estáticas (decks, PDFs, `guia-basica-java`, `manual-instalacion-spring-boot`) se sirven tal cual desde `public/` SIN pasar por React.
  - Fuente única de sesiones: `src/data/topics/<curso>.js` (ES module con `export default [...]`). `scripts/sync-topics.js` genera `public/<curso>/topics.js` (formato legado `const TOPICS=[...]`) en `predev`/`prebuild`.
  - `public/` es la fuente de los estáticos desde la copia inicial (`copy-static.js`, idempotente, `force:false`, lee de `../BackUp` que es SOLO LECTURA).
  - Enrutado de estáticos en Azure vía `public/staticwebapp.config.json` (`navigationFallback.exclude`).
  - El patrón de página estática (`guia-basica-java/index.html`) usa: tokens CSS inline en `:root`, header con cuadrícula blueprint, barra sticky `.bar/.nav` con `overflow-x:auto`, tarjetas `.card`/`.shead`/`.body`, bloques `.code` con botón "Copiar" inyectado por JS (fallback `getSelection().addRange()`, timer **1600 ms**), diagramas de capas `.layers/.layer/.larrow`, tablas `.tbl table.stack`. Todo el JS vive en un `<script>` inline al final del `<body>`; no depende de assets externos salvo Google Fonts.
- **Comando de build**: `npm run build` (ejecuta `prebuild`=sync-topics, `vite build`, `postbuild`=generate-meta).
- **Comando de pruebas**: `npm test` (`vitest run`). Lint: `npm run lint` (`eslint .`).
- **Estado actual** (verificado antes de planear):
  - Build: **OK** (exit 0; genera los 7 `dist/<ruta>/index.html`).
  - Lint: **OK** (exit 0).
  - Pruebas: **FALLA 1 de 175** — `scripts/copy-static.test.js > walk` falla por separador de ruta en Windows (`sub\b.txt` vs `sub/b.txt`). Es **preexistente y ajeno a esta funcionalidad** (ver Riesgos). Las 174 restantes pasan.

---

## Resumen de archivos

### A crear (3)
1. `public/freetech-community/primera-clase-spring-boot/index.html` — la página estática.
2. `public/freetech-community/primera-clase-spring-boot/index.test.js` — pruebas de inspección del HTML como string (jsdom/node).
3. (Opcional, recomendado) prueba de comportamiento de `window.print` y botón Copiar vía jsdom; puede ir dentro del mismo `index.test.js` del punto 2.

### A modificar (2)
1. `src/data/topics/freetech-community.js` — agregar la entrada de la nueva sesión (HU-005). Esto hace que `sync-topics` regenere `public/freetech-community/topics.js` en el próximo build.
2. `public/staticwebapp.config.json` — agregar `"/freetech-community/primera-clase-spring-boot/*"` a `navigationFallback.exclude` (HU-001).

> Nota: NO se modifica `scripts/copy-static.js`. La página nueva NO existe en `../BackUp` (solo lectura) y no debe existir allí. `public/` es la fuente desde la copia inicial, así que el archivo se crea directamente en `public/...`. `copy-static` usa `force:false` y solo copia grupos que existen en `BackUp`, por lo que nunca tocará ni sobrescribirá este archivo. No se requiere cambio en el script.

> Nota: NO se modifica `src/components/WeekList.jsx` ni `src/pages/Course.jsx`. `WeekList` ya resuelve `href = /<curso>/<topic.url>` cuando el topic trae `url`, exactamente como `guia-basica-java`.

> Nota sobre SEO (`generate-meta.js` / `seo.js`): la página estática trae sus propias etiquetas `<head>` (igual que los decks y la guía de Java). NO se agrega a `src/data/seo.js` porque `seo.js` cubre solo rutas de la SPA (Home, Perfil, cursos). La prueba `seo.test.js` valida rutas de `App.jsx`; esta URL estática no es ruta de React, así que no rompe esa prueba.

---

## HU-005: Tarjeta de acceso en el índice del curso (hacer primero)

### Archivos a modificar
- `src/data/topics/freetech-community.js`: agregar un tercer objeto al array exportado.

### Diseño
Agregar (orden dentro del array es indiferente; Course agrupa por `week` y ordena numérico):

```js
{
  week: 1,
  slug: 'primera-clase-spring-boot',
  url: 'primera-clase-spring-boot/index.html',
  title: 'Primera clase de Spring Boot',
  subtitle: 'Arquitectura, Spring Initializr, inyección de dependencias, controladores REST y uso de IA', // texto exacto lo aprueba el profesor
  available: true,
},
```

- `week: 1` (decisión del profesor). En el índice aparecerá un grupo "Semana 1" (las dos entradas actuales son `week:0` → grupo "Presentación"). `WeekList` lo renderiza como tarjeta disponible, con `href=/freetech-community/primera-clase-spring-boot/index.html` (enlace `<a>` normal, no `<Link>`, porque el destino es HTML estático).
- Si en el futuro `available:false`, `WeekList` ya pinta el estilo "Próximamente" sin enlace (cubre el escenario "estado futuro" de HU-005).

### Pruebas
- Unitarias (nuevo bloque en `src/pages/Course.test.jsx` o prueba de datos dedicada):
  - CA "Tarjeta visible": render `/freetech-community/` → `getByText('Primera clase de Spring Boot')` presente; existe un `link` cuyo `href` contiene `/freetech-community/primera-clase-spring-boot/index.html`.
  - CA "Entrada en fuente de datos": importar el array y assert que existe un objeto con `slug==='primera-clase-spring-boot'` con los campos `week,slug,url,title,subtitle,available:true`.
  - CA "sync-topics genera topics.js": ya cubierto por `scripts/sync-topics.test.js` ("5 cursos reales": el `topics.js` de freetech-community es JS válido con `const TOPICS`). Añadir un assert opcional de que `TOPICS` incluye el slug nuevo.

### Pasos
1. Editar `src/data/topics/freetech-community.js` con el objeto nuevo.
2. Añadir/ajustar pruebas de Course y de datos.
3. `npm run build` regenera `public/freetech-community/topics.js` (prebuild). Verificar que contiene `slug: "primera-clase-spring-boot"`.

---

## HU-001: Página HTML estática con estructura y navegación

### Archivos a crear
- `public/freetech-community/primera-clase-spring-boot/index.html`.

### Archivos a modificar
- `public/staticwebapp.config.json`: agregar al array `navigationFallback.exclude` la entrada:
  ```
  "/freetech-community/primera-clase-spring-boot/*"
  ```
  Colocarla junto a `"/freetech-community/guia-basica-java/*"`. Motivo: la URL con barra final (`/freetech-community/primera-clase-spring-boot/`) no tiene extensión, así que sin esta entrada el `navigationFallback` la reescribiría a la SPA. (El patrón genérico `"/*.html"` ya cubre el acceso directo a `.../index.html`, pero NO la URL con barra final; por eso la entrada específica es obligatoria, como con la guía de Java.)

### Diseño de la página (sin React)
Estructura calcada de `guia-basica-java/index.html`, con tokens inline (NO depende de `variables.css`):

- `<head>`:
  - `<title>Primera clase de Spring Boot — FreeTech Community</title>`
  - meta charset, viewport; preconnect + Google Fonts (Space Grotesk, IBM Plex Mono, JetBrains Mono).
  - Etiquetas Open Graph propias copiando el patrón de la guía (reutilizar `og:image` = `/assets/img/og-image.png`, URL absoluta `https://profejuanfe.dev/freetech-community/primera-clase-spring-boot/`). `og:title`/`og:description` propios de la sesión.
  - `<style>` inline con:
    - `:root` tokens `--navy,--navy2,--sky,--pale,--bg,--card,--ink,--muted,--line,...` (mismos valores que la guía; los CA de HU-001 nombran `--navy,--sky,--pale,--bg,--card,--ink`).
    - `html{scroll-padding-top:80px}` + scroll suave (`html{scroll-behavior:smooth}`) para el requisito "scroll suave a su sección" de HU-001.
    - Header blueprint (grid azul marino), `.bar{position:sticky;top:0;...}`, `.nav{overflow-x:auto}`, `.card/.shead/.body`, `.code/.copy`, `.tbl table`, `.layers/.layer/.larrow`, footer.
    - Bloque `@media print` (ver HU-004).
- `<body>`:
  - `<header>` con:
    - `.header-nav`: enlace marca `JF / profejuanfe.dev` → `../../index.html` (home) y enlace breadcrumb `← FreeTech Community` → `../index.html` (índice del curso). (CA de HU-001.)
    - `.brand` FreeTech Community + `<h1>Primera clase de Spring Boot</h1>` + `.lead` subtítulo + `.pills` con temas (Spring Boot 3.x, Java 21, 6 temas, etc.) + nombre del docente.
  - `.bar > .wrap > nav.nav` con un enlace por sección (ancla `#id`), en el orden exacto de HU-002 + la sección de IA al final:
    `#arquitectura`, `#initializr`, `#estructura`, `#inyeccion`, `#controladores`, `#verbos`, `#ia`.
  - `<main class="wrap">` con las 7 `<section class="card" id="...">` (6 técnicas + IA). Ver HU-002 y HU-003.
  - `<footer>` con `Primera clase de Spring Boot · FreeTech Community` + `Profe JuanFe`.
  - `<script>` inline al final: inyecta botones "Copiar" en cada `.code` (mismo algoritmo y timer 1600 ms + fallback `getSelection`), configura `table.stack` data-labels, y cablea el botón "Descargar PDF" (HU-004). NO usa `document.querySelector` dentro de React (es HTML plano, la regla aplica solo al código React).

### Pruebas (HU-001)
- `index.test.js` (lee el HTML como string; patrón de `staticwebapp.test.js`):
  - Contiene `<title>Primera clase de Spring Boot — FreeTech Community</title>`.
  - Contiene `.bar` con `position:sticky` y `top:0`; `.nav` con `overflow-x:auto`.
  - Contiene el enlace marca a `../../index.html` y el breadcrumb a `../index.html`.
  - Contiene los 7 anclas de navegación en orden.
- `staticwebapp.test.js` (modificar): nuevo caso `it('exclude incluye primera-clase-spring-boot')` → `expect(exclude).toContain('/freetech-community/primera-clase-spring-boot/*')`.

### Pasos
1. Crear el HTML con header, barra sticky, 7 secciones vacías (con placeholders) y script.
2. Agregar la entrada en `staticwebapp.config.json`.
3. Escribir pruebas de string + caso en `staticwebapp.test.js`.

---

## HU-002: Secciones de contenido técnico de Spring Boot

### Archivos
- Edita el mismo `index.html` (secciones dentro de `<main>`).

### Diseño (6 secciones, orden exacto; dominio TIENDA DE PRODUCTOS ONLINE; textos/código con placeholders que el profesor revisa)
Cada sección: `<section class="card" id="..."><div class="shead"><h2>...</h2></div><div class="body">...</div></section>`. Donde el contenido real no esté confirmado, dejar `<!-- TODO: contenido pendiente de revisión del profesor -->` visible en el código (no en pantalla) + un placeholder legible provisional.

1. **#arquitectura — Arquitectura de Spring Boot**: prosa + diagrama de capas con `.layers/.layer/.larrow` (Cliente → `@RestController` → `@Service` → `JpaRepository` → PostgreSQL), reutilizando el patrón ya presente en la guía. **Sin bloque de código** (CA).
2. **#initializr — Spring Initializr**: prosa + tabla/diagrama de los campos del generador + **bloque de código** `.code` con `pom.xml` (o `build.gradle`) de dependencias mínimas (spring-boot-starter-web, data-jpa, driver PostgreSQL). Placeholder confirmable por el profesor.
3. **#estructura — Estructura de un proyecto**: prosa + diagrama de árbol de carpetas (puede ir en `.code` como texto, estilo "estructura estándar" de la guía) para `com.freetech.tienda` (TiendaApplication, controller, service, repository, model/dto). Diagrama/tabla presente (CA pide "diagrama o tabla").
4. **#inyeccion — Inyección de dependencias**: prosa + diagrama/tabla + **bloque de código** mostrando `@Service` + inyección por constructor (estilo recomendado) de un `ProductoRepository` en `ProductoService`. Mencionar `@Component`/`@Autowired`/`@Bean` como alternativas. Dominio: productos de la tienda.
5. **#controladores — Controladores REST**: prosa + diagrama/tabla + **bloque de código** `@RestController @RequestMapping("/api/productos")` con al menos un `@GetMapping`. Es el bloque de código que valida el "camino feliz" del botón Copiar (HU-002).
6. **#verbos — Verbos HTTP**: prosa + **tabla** (`.tbl table.stack`) con al menos GET, POST, PUT, DELETE, PATCH, cada uno con semántica y código de respuesta esperado (p. ej. GET 200, POST 201, PUT 200, DELETE 204, PATCH 200), en términos de la API de productos. **Sin bloque de código** (CA).

### Botón Copiar (comportamiento a conservar)
El `<script>` inyecta en cada `.code` un `<button class="copy">Copiar</button>` que:
- Camino feliz: `navigator.clipboard.writeText(texto)` → cambia a `Copiado` (clase `.ok`) durante **1600 ms**, luego vuelve a `Copiar`.
- Fallback (sin `navigator.clipboard`): selecciona el contenido con `getSelection().addRange(range)`, muestra `Seleccionado` 1600 ms, vuelve a `Copiar`, sin error visible.
Es el algoritmo idéntico de `guia-basica-java/index.html` (líneas 1207-1210).

### Pruebas (HU-002)
- String (`index.test.js`):
  - Existen las 6 `id` en orden; los `h2` contienen los 6 títulos.
  - Las secciones `#initializr`, `#inyeccion`, `#controladores` contienen un `.code`.
  - `#verbos` contiene una `<table>` con celdas GET/POST/PUT/DELETE/PATCH.
  - `#arquitectura` contiene `.layers`/`.layer`.
  - El script contiene `1600`, `navigator.clipboard`, `getSelection` (presencia del patrón de copia y su fallback).
- Comportamiento (jsdom, opcional pero recomendado — mapea los dos escenarios Gherkin del botón Copiar):
  - Cargar el HTML en `document`, ejecutar el `<script>` inline, localizar un botón `.copy`.
  - Camino feliz: mockear `navigator.clipboard.writeText` (resuelto); click → texto `Copiado`; con `vi.useFakeTimers()` avanzar 1600 ms → `Copiar`.
  - Fallback: eliminar `navigator.clipboard`, stub de `getSelection`; click → `Seleccionado`; avanzar 1600 ms → `Copiar`; sin throw.
  - (Si ejecutar el script extraído del HTML resulta frágil en jsdom, estos dos escenarios pasan al checklist manual y se dejan solo las pruebas de string; ver Riesgos.)

---

## HU-003: Sección de IA como asistente del curso

### Archivos
- Edita el mismo `index.html` (`<section class="card" id="ia">`).

### Diseño
- Encabezado con el texto "IA" (título provisional, p. ej. "IA como asistente del curso"; el exacto lo confirma el profesor antes del merge).
- Estilo diferenciado de las técnicas: borde/acento vino (`--accent-2`) definido como token local y/o un icono SVG alusivo en el `.shead`. (No mezclar con el estilo de las tarjetas técnicas.)
- Dos subsecciones identificables:
  1. **Configuración del agente** — herramienta = **Claude** (decisión del profesor). El prompt se construye en clase, así que esta subsección muestra solo la **ESTRUCTURA BÁSICA de un prompt** como guía (p. ej. lista: Rol/Contexto → Objetivo → Restricciones → Formato de salida → Ejemplos), no un prompt final. Si el profesor luego entrega un prompt copiable, se añade un `.code` con el mismo botón Copiar (HU-002). Marcador `<!-- TODO: prompt final del profesor (Parte B) -->`.
  2. **Reglas de uso** — lista de reglas redactadas **como ejemplo** (decisión del profesor), cada una verificable/no ambigua (p. ej. "Declara en cada entrega qué partes generaste con IA", "No pegues credenciales ni datos de clientes en el chat", "Debes entender y poder explicar todo código que entregues"). Marcador `<!-- TODO: reglas definitivas del profesor (Parte B) -->`.
- La sección NO contiene contenido técnico de Spring Boot; cualquier mención a herramientas de IA desde las secciones técnicas enlaza con `#ia`, no duplica contenido (CA).

### Pruebas (HU-003 Parte A, estructural — cerrable)
- String (`index.test.js`):
  - Existe `id="ia"` y su `h2` contiene `IA`.
  - La sección contiene dos subsecciones (dos `h3`, uno de configuración y uno de reglas).
  - La sección tiene estilo diferenciado (clase/token `accent-2` o SVG) — assert de que el marcado de `#ia` difiere (clase extra) de las técnicas.
  - Contiene al menos un comentario `<!-- TODO` dentro de `#ia` (marcador de contenido pendiente), si el contenido final no llegó.
- Parte B (contenido real): no automatizable como aceptación de redacción; queda como revisión de PR cuando el profesor entregue el prompt y las reglas definitivas.

---

## HU-004: Exportación a PDF (print stylesheet + window.print)

### Archivos
- Edita el mismo `index.html` (botón + `@media print` + wiring en el `<script>`). **Sin dependencias nuevas.**

### Diseño
- Botón visible en el header o en la `.bar`: `<button type="button" id="print-btn">Descargar PDF</button>` (visible, sin `display:none`). Nota/tooltip adyacente: "Desactiva 'Encabezados y pies de página' en el diálogo de impresión".
- Wiring en el `<script>`: `printBtn.addEventListener('click', () => { if (typeof window.print === 'function') window.print(); })` — llama a `window.print()` exactamente una vez; si `window.print` no existe, no lanza error.
- `@media print` dentro del `<style>` inline, con al menos:
  - `.bar{display:none}` (oculta la barra sticky).
  - `#print-btn{display:none}` (no imprimir el propio botón).
  - `.card, .code, .tbl, table, .layers{break-inside:avoid; page-break-inside:avoid}` (evita cortes en bloques de código y tablas).
  - `header{print-color-adjust:exact; -webkit-print-color-adjust:exact}` (imprime el fondo del encabezado).
  - `body{background:#fff}` y `.code pre{white-space:pre-wrap}` para legibilidad en papel.

### Pruebas (HU-004, automáticas con Vitest/jsdom)
- String (`index.test.js`):
  - Existe un botón con texto "Descargar PDF".
  - El `<style>` contiene `@media print`.
  - Dentro de `@media print` hay `.bar` con `display:none`.
  - Hay `page-break-inside: avoid` o `break-inside: avoid`.
  - El script contiene `window.print`.
- Comportamiento (jsdom, recomendado):
  - Cargar HTML + ejecutar script; `window.print = vi.fn()`; click en `#print-btn` → `expect(window.print).toHaveBeenCalledTimes(1)`.
  - Fallback: `delete window.print` (o `window.print=undefined`); click → no lanza (la página no se rompe).
- Checklist manual post-build (Chrome, Ctrl+P → "Guardar como PDF"): barra sticky desaparece; sin cortes en medio de código/tablas; fondo del header se imprime; sin encabezados/pies del navegador.

---

## Plan de pruebas consolidado (criterio → prueba)

| HU | Criterio de aceptación | Prueba |
|----|------------------------|--------|
| HU-001 | Título de la página | string: `<title>` |
| HU-001 | Header blueprint + enlaces JF y ← FreeTech | string: `header`, `../../index.html`, `../index.html` |
| HU-001 | Barra sticky + overflow-x + scroll suave | string: `.bar position:sticky top:0`, `.nav overflow-x:auto`, `scroll-behavior`/anclas |
| HU-001 | exclude en staticwebapp | `staticwebapp.test.js`: `toContain('/freetech-community/primera-clase-spring-boot/*')` |
| HU-002 | 6 secciones en orden | string: ids/h2 en orden |
| HU-002 | Contenido mínimo por sección (diagrama/tabla, código donde aplica, tabla de verbos, capas) | string por sección |
| HU-002 | Copiar camino feliz (1600 ms) | jsdom + fake timers (o checklist) |
| HU-002 | Copiar fallback getSelection | jsdom (o checklist) |
| HU-003 A | Sección IA con 2 subsecciones + estilo diferenciado + TODO | string |
| HU-003 A | IA no mezcla contenido técnico | string/revisión |
| HU-003 B | Contenido real (prompt-estructura, reglas) | revisión de PR |
| HU-004 | Botón "Descargar PDF" visible | string |
| HU-004 | Botón llama window.print una vez | jsdom + `vi.fn()` |
| HU-004 | `@media print` oculta `.bar` + break-inside | string |
| HU-004 | Sin print → sin error | jsdom |
| HU-004 | Previsualización impresión | checklist manual |
| HU-005 | Tarjeta visible y navegable | `Course.test.jsx`: getByText + href |
| HU-005 | Entrada en fuente de datos | prueba de datos del array |
| HU-005 | sync-topics genera topics.js válido | `sync-topics.test.js` (existente + assert slug) |
| HU-005 | available:false → "Próximamente" | ya cubierto por lógica de `WeekList`/Course |

---

## Pasos de implementación (orden global)

1. **HU-005**: editar `src/data/topics/freetech-community.js`; añadir pruebas de Course/datos. (`npm run build` regenera `public/freetech-community/topics.js`.)
2. **HU-001**: crear `index.html` (header, barra sticky, 7 secciones placeholder, footer, script base con Copiar). Editar `staticwebapp.config.json`. Crear `index.test.js` (string) y caso en `staticwebapp.test.js`.
3. **HU-002**: rellenar las 6 secciones técnicas (placeholders dominio tienda). Añadir pruebas string + (opcional) jsdom del botón Copiar.
4. **HU-004**: botón "Descargar PDF", `@media print`, wiring. Añadir pruebas string + jsdom de `window.print`.
5. **HU-003**: sección `#ia` (estructura, estilo diferenciado, estructura básica de prompt para Claude, reglas de ejemplo, TODOs). Añadir pruebas string.
6. Ejecutar `npm run lint`, `npm test`, `npm run build` y verificar que todo pasa (ver confirmación abajo).

---

## Confirmación de que build, pruebas y lint podrán pasar

- **Build (`npm run build`)**: la página es HTML estático en `public/`; Vite la copia a `dist/` sin tocarla. `sync-topics` (prebuild) regenera `topics.js` con la nueva entrada. `generate-meta` (postbuild) solo itera rutas de `seo.js` (no incluye esta URL estática), así que sigue generando los 7 HTML sin cambios. → seguirá en **OK**.
- **Lint (`npm run lint`)**: no se agrega código React nuevo (solo datos y un `.test.js`). El HTML y su `<script>` inline no los procesa ESLint (config `eslint .` sobre JS/JSX del proyecto). Las pruebas nuevas deben seguir las reglas de hooks/imports existentes. → se mantiene **OK**.
- **Pruebas (`npm test`)**: las nuevas pruebas (string de HTML, caso de staticwebapp, Course/datos) son deterministas. Las de comportamiento jsdom usan `vi.useFakeTimers()` y mocks como ya se hace en `ShareButton.test.jsx`. El único fallo actual es el preexistente de `copy-static.test.js` (separador de ruta Windows), ajeno a esta funcionalidad; esta feature no lo corrige ni lo empeora.

---

## Riesgos

- **Fallo preexistente de pruebas en Windows** (`copy-static.test.js > walk`: `sub\b.txt` vs `sub/b.txt`) → el suite no está 100% verde antes de empezar. Mitigación: documentarlo como preexistente y fuera de alcance; no se toca `copy-static.js`. Opcional (con aprobación): corregir normalizando separadores en la prueba, pero queda fuera de esta funcionalidad.
- **Ejecutar el `<script>` inline del HTML dentro de jsdom** para probar Copiar/print puede ser frágil (extraer y `eval` del script, timing de promesas). Mitigación: las pruebas de string cubren los criterios de forma robusta; las de comportamiento se marcan como "recomendadas" y, si resultan inestables, se mueven al checklist manual sin perder cobertura de los CA testeables declarados en las HU.
- **Contenido con placeholders** (HU-002 texto/código y HU-003 Parte B) → la historia no cierra hasta que el profesor revise. Mitigación: TODOs visibles en código + ejemplos provisionales del dominio tienda; Parte A de HU-003 cierra sin contenido final.
- **URL con barra final y `navigationFallback`** → si se olvida la entrada específica en `exclude`, Azure serviría la SPA en vez del HTML. Mitigado por el caso de prueba en `staticwebapp.test.js`.
- **Colisión de tokens/estilos**: al ser estilos inline en su propio documento estático (no en la SPA), NO hay riesgo de fuga de CSS a las páginas React. Se conserva el enfoque de la guía de Java (tokens inline, sin `variables.css`).

## Preguntas abiertas

1. **Título exacto de la sección de IA** y del subtítulo/pills del header (provisional: "IA como asistente del curso"). El profesor lo confirma antes del merge.
2. **Spring Initializr**: ¿`pom.xml` (Maven) o `build.gradle`? ¿Cuáles son las dependencias mínimas definitivas del curso?
3. **Inyección de dependencias**: ¿estilo preferido para el ejemplo (inyección por constructor recomendada, o mostrar también `@Autowired`/`@Bean`)?
4. **Controladores REST / Verbos HTTP**: ¿el ejemplo `@RestController` y los códigos de respuesta de la tabla quedan como los propuestos (GET 200, POST 201, PUT 200, DELETE 204, PATCH 200) o el profesor ajusta?
5. **Subtítulo de la tarjeta del índice** (texto exacto) y confirmación de `week: 1`.
6. **HU-003 Parte B**: ¿el profesor entrega el prompt final y las reglas definitivas en este sprint, o se cierra solo la Parte A y la B en la iteración siguiente?
7. **og:title / og:description** específicos de esta página (se puede reutilizar `og-image.png`, pero los textos deben confirmarse para la vista previa al compartir).
