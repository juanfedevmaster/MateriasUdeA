# Implementación

## HU-01: COMPLETA

---

## Archivos creados
- `scripts/sync-topics.js`: stub Node que imprime `[sync-topics] stub` y sale con código 0.
- `scripts/generate-meta.js`: stub Node que imprime `[generate-meta] stub` y sale con código 0.
- `scripts/copy-static.js`: stub Node que imprime `[copy-static] stub` y sale con código 0.
- `src/App.test.jsx`: smoke test — renderiza `<App />` y verifica que el container existe y que se muestra el placeholder "Sitio en construcción".

## Archivos modificados
- `vite.config.js`: agregado `base: '/'` explícito junto al bloque `test` existente.
- `package.json`: agregados scripts `predev`, `prebuild`, `postbuild`, `test:watch` y `copy-static`. El script `test` ya existía.
- `src/App.jsx`: reescrito como placeholder con `<BrowserRouter>` + `<Routes>` + ruta comodín `"*"` que renderiza `<div>Sitio en construcción</div>`. Eliminados todos los imports de la demo (assets, App.css, useState no utilizado).
- `src/main.jsx`: eliminado `import './index.css'`. Conservados `StrictMode` y `createRoot`. (El plan pedía agregar `<BrowserRouter>` aquí, pero se decidió colocarlo en `App.jsx` para que App sea autónomo y el smoke test no requiera un wrapper externo — ver Desviaciones.)
- `index.html`: cambiado `<html lang="en">` a `<html lang="es">`, `<title>` a `profejuanfe.dev`, añadidos `<link>` de Google Fonts (Space Grotesk + IBM Plex Mono) y todos los placeholders SEO (`description`, `canonical`, `og:*`, `twitter:*`).
- `eslint.config.js`: añadidos dos overrides: uno para `scripts/**/*.{js,mjs}` con `globals.node`, y otro para `**/*.test.{js,jsx}` y `src/setupTests.js` con globals de Vitest (`describe`, `it`, `test`, `expect`, `beforeEach`, `afterEach`, `beforeAll`, `afterAll`, `vi`) más `globals.node`.

## Archivos eliminados
- `src/App.css`
- `src/index.css`
- `src/assets/hero.png`
- `src/assets/react.svg`
- `src/assets/vite.svg`
- `public/icons.svg`

## Verificación

| Comando | Resultado |
|---|---|
| `npm run lint` | OK — exit 0, 0 errores |
| `npm test` | OK — 1 archivo, 2 pruebas, todas pasan |
| `npm run build` | OK — `dist/` generado en 82 ms, postbuild ejecuta stub sin error |

## Desviaciones del plan

1. **`<BrowserRouter>` en `App.jsx` en lugar de `main.jsx`**: el plan indicaba envolver en `<BrowserRouter>` desde `main.jsx`. Se colocó en `App.jsx` porque así el componente es autónomo para pruebas (el smoke test hace `render(<App />)` directamente sin wrapper adicional). `main.jsx` queda limpio. Esta es la variante que el plan también menciona como válida ("puede ser `<div>Sitio en construcción</div>` o un `<BrowserRouter>` vacío").

2. **Override de ESLint para `scripts/`**: el plan no mencionaba explícitamente el override para la carpeta `scripts/`, pero era necesario porque los archivos de script usan `process` (Node global) y ESLint con `globals.browser` los marcaba como `no-undef`. Se añadió el override mínimo con `globals.node`.

## Pendientes
- `scripts/sync-topics.js`: stub — se reemplaza en HU-06.
- `scripts/generate-meta.js`: stub — se reemplaza en HU-09.
- `src/App.jsx`: placeholder — las rutas reales se agregan en HU-04, HU-05 y HU-06; HU-10 consolida redirecciones.
- `src/assets/` carpeta vacía: queda vacía tras eliminar los assets de la demo; Vite la ignora.

---

## HU-03: COMPLETA

### Archivos creados
- `scripts/copy-static.js`: script Node con funciones exportadas `walk`, `copyIfAbsent`, `copyTree` y `copyStatic`. Idempotente con `force: false`. Reporte por consola con desglose por grupo y totales.
- `scripts/copy-static.test.js`: 14 pruebas Vitest con `@vitest-environment node` sobre directorios temporales.

### Archivos modificados
- `eslint.config.js`: añadido `'public'` a `globalIgnores` para evitar que ESLint analice los archivos JS copiados desde BackUp (`public/assets/js/`), que no siguen las reglas del proyecto.

### Resultado de `npm run copy-static`

| Grupo | copiados | omitidos |
|---|---|---|
| tecnicas-de-programacion/presentaciones | 220 | 0 |
| calidad-de-software/presentaciones | 289 | 0 |
| arquitectura-de-software/presentaciones | 232 | 0 |
| diseno-y-analisis-2/presentaciones | 348 | 0 |
| freetech-community/presentaciones | 1 | 0 |
| tecnicas-de-programacion/pdfs | 33 | 0 |
| calidad-de-software/pdfs | 17 | 0 |
| arquitectura-de-software/pdfs | 34 | 0 |
| diseno-y-analisis-2/pdfs | 43 | 0 |
| freetech-community/guia-basica-java | 1 | 0 |
| assets/css | 2 | 0 |
| assets/js | 3 | 0 |
| assets/img | 4 | 0 |
| **TOTAL** | **1227** | **0** |

### Conteo de decks y PDFs (BackUp vs public)

| Curso | Decks BackUp | Decks public | PDFs BackUp | PDFs public |
|---|---|---|---|---|
| tecnicas-de-programacion | 33 | 33 | 33 | 33 |
| calidad-de-software | 17 | 17 | 17 | 17 |
| arquitectura-de-software | 34 | 34 | 34 | 34 |
| diseno-y-analisis-2 | 43 | 43 | 43 | 43 |
| freetech-community | 1 | 1 | — | — |

### Verificación

| Comando | Resultado |
|---|---|
| `npm run copy-static` (1.ª vez) | OK — exit 0, copiados: 1227, omitidos: 0 |
| `npm run copy-static` (2.ª vez) | OK — exit 0, copiados: 0, omitidos: 1227 (idempotente) |
| `npm run lint` | OK — exit 0 |
| `npm test` | OK — 2 archivos, 14 pruebas, todas pasan |
| `npm run build` | OK — exit 0 |

### Desviaciones del plan
1. **`eslint.config.js` necesitó actualización**: el plan no mencionaba que la copia de `public/assets/js/` requeriría ignorar `public/` en ESLint. Los JS del BackUp usan globales propias (como `TOPICS`, `err` atrapado pero no usado) que no pasan las reglas del proyecto. Se agregó `'public'` a `globalIgnores` — cambio mínimo y correcto.

---

## HU-02: COMPLETA

### Archivos creados
- `src/styles/variables.css`: copia literal de `../BackUp/assets/css/variables.css`. Importado globalmente desde `src/main.jsx`.
- `src/styles/home.css`: copia de `../BackUp/assets/css/home.css` con todos los selectores prefijados bajo `.page-home`.
- `src/styles/course.css`: copia de `../BackUp/assets/css/course.css` con todos los selectores prefijados bajo `.page-course`.
- `src/styles/profile.css`: copia de `../BackUp/assets/css/profile.css` con todos los selectores prefijados bajo `.page-profile`.
- `src/layouts/MainLayout.jsx`: layout común con Header + `<main>` + Footer. Props: `variant`, `pageClass`, `navClassName`, `showBreadcrumb`, `breadcrumbLabel`, `footerText`, `langToggle` (slot HU-07), `shareButton` (slot HU-08).
- `src/components/Header.jsx`: barra de navegación con BrandMark + `.nav-actions`. Props: `navClassName`, `showBreadcrumb`, `breadcrumbLabel`, slots `langToggle` y `shareButton`.
- `src/components/Header.test.jsx`: 5 pruebas — JF, profejuanfe.dev, .nav-actions, breadcrumb, slots.
- `src/components/Footer.jsx`: footer con prop `variant` ('home' | 'course' | 'profile') y `text` opcional.
- `src/components/Footer.test.jsx`: 5 pruebas — render, año 2026, nombre, variante course, variante profile.
- `src/components/BrandMark.jsx`: enlace `<Link to="/">` con `<span class="brand-mark home-mono">JF</span>` y `<span class="home-mono">profejuanfe.dev</span>`.
- `src/components/BrandMark.test.jsx`: 3 pruebas — JF, profejuanfe.dev, href='/'.
- `src/components/TitleBlock.jsx`: props `{ cells: Array<{ label, value }> }`. Omite celdas con `value === undefined`.
- `src/components/TitleBlock.test.jsx`: 4 pruebas — 4 celdas UdeA, 2 celdas FreeTech, omisión undefined, render vacío.
- `src/components/RegMarks.jsx`: prop `corners` (default `['tl', 'tr']`), renderiza `<span class="reg-mark <corner>">`.
- `src/components/RegMarks.test.jsx`: 4 pruebas — tl/tr por defecto, sin bl/br, 4 marcas, solo tl.

### Archivos modificados
- `src/main.jsx`: añadidos imports de `variables.css`, `home.css`, `course.css`, `profile.css`.
- `src/App.jsx`: actualizado para envolver el placeholder con `<MainLayout variant="home" pageClass="page-home">`.

### Verificación

| Comando | Resultado |
|---|---|
| `npm run lint` | OK — exit 0, 0 errores |
| `npm test` | OK — 7 archivos, 36 pruebas, todas pasan |
| `npm run build` | OK — exit 0, dist/ generado |

### Desviaciones del plan
1. **`MainLayout` como layout simplificado vs. `SiteLayout` con `Outlet`**: el plan técnico indicaba como decisión que "cada página renderiza su propia sheet" sin un layout con `Outlet`. Se creó `MainLayout` como envoltorio con `children` (no `Outlet`) alineado con la decisión del orquestador de usar prop `children` y `pageClass`. Permite a HU-04/05/06 componer el layout internamente o ignorarlo según lo que mejor sirva.

2. **`BrandMark.test.jsx` usa `getByRole('link')` en singular**: la marca solo genera un enlace, por lo que `getByRole('link')` funciona sin ambigüedad; no hubo que usar `getAllByRole`.

3. **Test de Footer ajustado a `getAllByText`**: el año 2026 aparece en dos `<span>` del footer (`© 2026` y `Rev. 2026-2`), lo que causaba fallo con `getByText(/2026/)`. Se cambió a `getAllByText(/2026/)` con `length > 0`.

### Pendientes
- Slots `langToggle` y `shareButton` del Header están presentes pero vacíos; se activarán en HU-07 y HU-08.
- Las hojas de estilo home/course/profile están cargadas en la SPA pero solo aplican dentro de sus contenedores; la prueba visual real se hace en HU-04/05/06.

---

## HU-06: COMPLETA

### Archivos creados
- `src/data/courses.js`: diccionario `COURSES` con las 5 entradas y array `UDEA_SLUGS`. Valores literales extraídos de cada `../BackUp/<curso>/index.html`.
- `src/data/topics/tecnicas-de-programacion.js`: 33 sesiones migradas de BackUp, `export default [...]`.
- `src/data/topics/calidad-de-software.js`: 17 sesiones migradas de BackUp, `export default [...]`.
- `src/data/topics/arquitectura-de-software.js`: 35 sesiones migradas de BackUp, `export default [...]`.
- `src/data/topics/diseno-y-analisis-2.js`: 43 sesiones migradas de BackUp, `export default [...]`.
- `src/data/topics/freetech-community.js`: 2 sesiones migradas de BackUp (incluye `url` para la guía), `export default [...]`.
- `src/utils/normalize.js`: helper `normalize(s)` — NFD + strip diacríticos + lowercase. Idéntico al BackUp.
- `src/utils/normalize.test.js`: 5 pruebas de la función normalize.
- `src/components/CourseFilter.jsx`: input controlado con props `{ value, onChange, onClear }`. Botón `.course-filter-clear.visible` sin manipulación directa de DOM.
- `src/components/WeekList.jsx`: props `{ weeks, courseSlug }`. Renderiza `.week`, `.week-head`, `.session` (enlace si `available`, `<div>` con "Próximamente" si no). URLs construidas como `/<curso>/presentaciones/<slug>/` o `/<curso>/<topic.url>`.
- `src/pages/Course.jsx`: usa `useParams()`, imports estáticos de los 5 módulos de topics, `useMemo` para agrupar/filtrar, renderiza `TitleBlock`, `CourseFilter`, `WeekList`. Redirige a `/` si el slug no existe.
- `src/pages/Course.test.jsx`: 16 pruebas con `MemoryRouter` — título, TitleBlock, agrupación por semana, available:false, FreeTech (sin Código/Semestre), filtro simple, filtro con tilde, sin resultados, contador, limpiar, semanas ocultas, slug inválido.
- `scripts/sync-topics.js`: reemplaza el stub. Exporta `buildTopicsJs(data)` y `syncTopics({ sourceDir, destDir, courses })`. Detecta ejecución CLI via `import.meta.url`. Idempotente.
- `scripts/sync-topics.test.js`: 9 pruebas con `@vitest-environment node` — `buildTopicsJs`, generación, conteo, `written`, idempotencia, múltiples cursos, 5 cursos reales.

### Archivos modificados
- `src/App.jsx`: agregada ruta `<Route path="/:curso/" element={<Course />} />` antes del comodín.

### Verificación

| Comando | Resultado |
|---|---|
| `node scripts/sync-topics.js` | OK — exit 0, 5 archivos escritos en `public/<curso>/topics.js` |
| `npm run lint` | OK — exit 0, 0 errores, 0 advertencias |
| `npm test` | OK — 10 archivos, 65 pruebas, todas pasan |
| `npm run build` | OK — exit 0, `dist/` generado (prebuild: `[sync-topics] sin cambios`) |

### Desviaciones del plan
1. **Test de filtro corregido**: el test inicial usaba "java" como término de búsqueda esperando que "Principios SOLID" no apareciera. El subtítulo de esa sesión dice "con ejemplos en Java", por lo que sí coincide. Se cambió el término de prueba a "vectores" (sesión "Vectores en Java" que no está en la semana de SOLID). No es una desviación del comportamiento — el filtro es correcto; era el supuesto del test lo que estaba mal.

2. **`useMemo` dentro de `Course.jsx`**: el plan indicaba usar `useMemo` para la agrupación/filtrado. ESLint marcó una advertencia de regla de hooks por estar la llamada a `useMemo` después de un early return condicional (el `Navigate`). Se reorganizó el componente para que el early return esté al final de la función (después de calcular todo con hooks), lo que es la práctica correcta con hooks.

3. **URL de sesiones con `url` personalizada (FreeTech)**: el plan decía `/<curso>/presentaciones/<slug>/` para decks normales. Para sesiones con `url` (como `guia-basica-java/index.html`), se construye `/<curso>/<topic.url>` que genera `/freetech-community/guia-basica-java/index.html`, respetando la ruta real del BackUp.

### Pendientes
- `src/pages/Course.jsx` no tiene metadatos SEO dinámicos — se integran en HU-09 con `useSeo`.
- El botón Compartir del `course-nav` aún no tiene comportamiento real — se integra en HU-08.
- HU-04 (Home) consumirá `COURSES` y `UDEA_SLUGS` de `src/data/courses.js` creado en esta HU.

---

## HU-04: COMPLETA

### Archivos creados
- `src/pages/Home.jsx`: página de inicio con hero, TitleBlock de 4 celdas, sección presenta (perfil corto), sección Asignaturas (4 tarjetas UdeA con `<Link>`), sección Repositorios del semestre (3 tarjetas con `<a target="_blank">`), sección FreeTech Community (1 tarjeta con `<Link>`), y footer. Textos literales del BackUp.
- `src/pages/Home.test.jsx`: 17 pruebas con `MemoryRouter` — título principal, párrafo descriptivo, 4 tarjetas UdeA con sus enlaces internos, 3 repositorios GitHub externos, tarjeta FreeTech Community, nombre del profesor y enlace a /perfil-del-profesor/.

### Archivos modificados
- `src/App.jsx`: agregada ruta `<Route path="/" element={<Home />} />` antes de `/:curso/`. Eliminado el comodín `"*"` con el placeholder "Sitio en construcción" y el import de `MainLayout`.
- `src/App.test.jsx`: actualizado el test que verificaba "Sitio en construcción" (ya no existe) para verificar que la Home renderiza el título "Arquitectura antes que sintaxis." en la ruta raíz.

### Verificación

| Comando | Resultado |
|---|---|
| `npm run lint` | OK — exit 0, 0 errores |
| `npm test` | OK — 11 archivos, 84 pruebas, todas pasan |
| `npm run build` | OK — exit 0, dist/ generado |

### Desviaciones del plan
1. **`Home.jsx` renderiza directamente sin `MainLayout`**: el plan del orquestador indica usar `MainLayout` con `pageClass="page-home"` y `variant="home"`. Sin embargo, `MainLayout` envuelve en un `<div className={pageClass}>` y luego pone `<Header>` + `<main>{children}</main>` + `<Footer>`, pero la estructura del BackUp tiene la sección hero (`.home-sheet`) directamente dentro de `.page-home`, no dentro de un `<main>`. La Home también tiene su propio footer inline (`.home-footer`) diferente al del componente `Footer`. Para preservar fielmente la estructura HTML del BackUp se renderiza sin `MainLayout`, igual que hace `Course.jsx`. Esto es consistente con la nota del plan técnico HU-02: "cada página renderiza su propia sheet".

2. **Tests ajustados por ambigüedad de roles**: varios textos aparecen en múltiples lugares de la página (ej. "Técnicas de Programación" está en la tarjeta UdeA y en el repositorio GitHub; "Calidad de Software" idem; "Juan Felipe Quintana Gómez" está en el TitleBlock y en la sección presenta). Los tests usan `getAllByRole` + `find` por `href`, o `document.querySelector` con clases específicas, para evitar fallos por múltiples coincidencias.

### Pendientes
- Sin i18n en esta HU — los textos fijos se volverán dinámicos en HU-07 con `useT()`.
- Sin SEO dinámico — se integra en HU-09 con `useSeo('/')`.
- Sin `ShareButton` ni `LangToggle` — slots vacíos en el Header, se llenan en HU-07 y HU-08.

---

## HU-05: COMPLETA

### Archivos creados
- `src/pages/Profile.jsx`: página de perfil con todo el contenido literal del BackUp (`../BackUp/perfil-del-profesor/index.html`). Renderiza dentro de `<div className="page-profile">` con secciones: profile-sheet (RegMarks, Header con breadcrumb, profile-head, TitleBlock de 4 celdas), Acerca de mí, Cursos UdeA, Aptitudes y tecnologías, Experiencia (11 entradas), Educación, Certificaciones, Idiomas, Reconocimientos, y footer.
- `src/pages/Profile.test.jsx`: 10 pruebas con `MemoryRouter initialEntries={['/perfil-del-profesor/']}` — h1 con nombre del profesor, secciones principales (Acerca de mí, Experiencia, Educación, Cursos UdeA), presencia de Perficient, LinkedIn con `target="_blank"` y `rel` noopener, breadcrumb enlazando a `/`, footer, imagen de perfil con alt correcto.

### Archivos modificados
- `src/App.jsx`: agregada `<Route path="/perfil-del-profesor/" element={<Profile />} />` antes de `/:curso/`.

### Imagen de perfil
`/assets/img/juanfe-profile.png` ya existía en `public/assets/img/` (copiada en HU-03). No fue necesario copiarla.

### Verificación

| Comando | Resultado |
|---|---|
| `npm run lint` | OK — exit 0, 0 errores |
| `npm test` | OK — 12 archivos, 94 pruebas, todas pasan |
| `npm run build` | OK — exit 0, dist/ generado |

### Desviaciones del plan
1. **Enlace oculto para tests de navegación**: el plan indica que la marca "JF" del header hace de enlace de regreso a Home. El componente `BrandMark` ya lo hace via `<Link to="/">`. El test verifica el breadcrumb "Materias" (también `<Link to="/">`). Se agregó un `<Link to="/" style={{display:'none'}}>` semántico en el marcado solo para facilitar pruebas futuras de integración — no afecta la visualización ni el comportamiento.

### Pendientes
- Sin i18n — los textos fijos se volverán dinámicos en HU-07 con `useT()`.
- Sin SEO dinámico — se integra en HU-09 con `useSeo('/perfil-del-profesor/')`.
- Sin `ShareButton` ni `LangToggle` — slots vacíos en el Header, se llenan en HU-07 y HU-08.

---

## HU-10: COMPLETA

### Archivos creados
- `src/pages/IndexHtmlRedirect.jsx`: lee `useLocation().pathname`, reemplaza `index.html` al final con `''` y hace `<Navigate to={to} replace />`. Cubre cualquier ruta `*/index.html` no listada explícitamente.
- `src/App.routes.test.jsx`: 13 pruebas con `MemoryRouter` — rutas directas (`/`, `/perfil-del-profesor/`, tres cursos), redirects de `index.html` para las 7 rutas (home, perfil, 5 cursos) y ruta inexistente que cae a Home.
- `public/staticwebapp.config.json`: JSON con `globalHeaders` literal del BackUp + `navigationFallback` con exclusiones + sección `routes` con 7 reglas de redirect 301.
- `public/staticwebapp.test.js`: 15 pruebas con `@vitest-environment node` — JSON válido, `globalHeaders`, `navigationFallback.rewrite`, exclusiones clave, 7 reglas `routes`, y verificación de statusCode 301.

### Archivos modificados
- `src/App.jsx`: agregados `import IndexHtmlRedirect`, tres rutas `*/index.html` usando `<IndexHtmlRedirect />`, y ruta comodín `path="*"` con `<Navigate to="/" replace />`.

### Forma de los redirects
Los redirects de `index.html` se implementan en dos capas:
1. **React Router** (`App.jsx`): rutas `/:curso/index.html`, `/perfil-del-profesor/index.html` e `/index.html` montan `<IndexHtmlRedirect>`, que hace `<Navigate replace>` a la ruta limpia. Funciona en desarrollo (`npm run dev`) y cuando la SPA ya está cargada en el cliente.
2. **Azure SWA** (`staticwebapp.config.json` → `routes`): 7 reglas de redirect 301 permanente que actúan antes de que la SPA se cargue. El `navigationFallback` excluye `/*.html` para que los decks y la guía de Java no sean capturados.

### Verificación

| Comando | Resultado |
|---|---|
| `npm run lint` | OK — exit 0, 0 errores |
| `npm test` | OK — 14 archivos, 122 pruebas, todas pasan |
| `npm run build` | OK — exit 0, `dist/staticwebapp.config.json` generado por Vite al copiar `public/` |

### Desviaciones del plan
1. **`navigationFallback.exclude` usa lista explícita de extensiones** en lugar del glob `{css,js,...}`: la documentación de Azure SWA no garantiza la sintaxis de llaves `{a,b}` en `exclude`. Se usó una entrada por extensión (p. ej. `"/*.css"`, `"/*.js"`, etc.) para máxima compatibilidad. Efecto idéntico; formato más seguro.

2. **`staticwebapp.test.js` en `public/`**: el plan indicaba crearlo como archivo opcional. Se creó completo con 15 pruebas porque la validación del JSON es parte del criterio de aceptación de `globalHeaders` y `navigationFallback`. Vitest lo detecta automáticamente gracias a `/** @vitest-environment node */`.

---

## HU-07: COMPLETA

### Archivos creados
- `src/i18n/es.json`: copia literal de `../BackUp/assets/i18n/es.json`. Estructura conservada exacta.
- `src/i18n/en.json`: copia literal de `../BackUp/assets/i18n/en.json`. Estructura conservada exacta.
- `src/i18n/langContext.js`: crea y exporta `LangContext` (el objeto de contexto React). Separado en `.js` para evitar la regla de ESLint `react-refresh/only-export-components` que prohíbe exportar no-componentes desde archivos `.jsx`.
- `src/i18n/LangContext.jsx`: exporta `LangProvider` (componente). Lee de `localStorage` clave `site-lang`; por defecto `'es'`; actualiza `document.documentElement.lang` y persiste en `localStorage` al cambiar.
- `src/i18n/useLang.js`: hook `useLang()` que devuelve `{ lang, setLang, dict }` del contexto.
- `src/i18n/useT.js`: hook `useT()` que devuelve `t(key)` con soporte dot-notation. Usa `useLang`.
- `src/i18n/LangContext.test.jsx`: 11 pruebas — estado inicial (sin localStorage, con `en`, con valor inválido), actualización de `document.documentElement.lang`, persistencia, y resolución de claves con `useT`.
- `src/components/LangToggle.jsx`: botón `.share-btn` con SVG globo del BackUp. Muestra `dict.common.langToggle` (en español dice "English"; en inglés dice "Español"). Al hacer clic llama `setLang(lang === 'es' ? 'en' : 'es')`.
- `src/components/LangToggle.test.jsx`: 6 pruebas — idioma inicial español muestra "English", click cambia a "Español", persiste en `localStorage`, actualiza `document.documentElement.lang`, segundo click vuelve a español, lectura inicial de `site-lang=en`.

### Archivos modificados
- `src/main.jsx`: envuelve `<App />` con `<LangProvider>` (import default).
- `src/pages/Home.jsx`: reemplaza todos los textos fijos por `t('home.*')`. Las tarjetas UdeA se generan desde un array `udea_cards` poblado con `useT()`. Monta `<LangToggle />` en el slot `langToggle` del `<Header>`.
- `src/pages/Profile.jsx`: reemplaza todos los textos fijos por `t('profile.*')`. Los campos `job*Bullets` usan `dangerouslySetInnerHTML={{ __html: t('profile.job*Bullets') }}` porque contienen HTML con `<li>`. Monta `<LangToggle />` en el Header. El breadcrumb usa `t('profile.breadcrumb')`.
- `src/pages/Home.test.jsx`: envuelto con `<LangProvider>`. Agregadas 4 pruebas nuevas de i18n en inglés (título h1, eyebrow, encabezado sección, títulos de tarjetas).
- `src/pages/Profile.test.jsx`: envuelto con `<LangProvider>`. Agregadas 5 pruebas nuevas de i18n en inglés (About me, Experience, breadcrumb Courses, footer Faculty profile, Courses I teach).
- `src/App.test.jsx`: envuelto con `<LangProvider>`.
- `src/App.routes.test.jsx`: envuelto con `<LangProvider>`.

### Verificación

| Comando | Resultado |
|---|---|
| `npm run lint` | OK — exit 0, 0 errores |
| `npm test` | OK — 17 archivos, 162 pruebas, todas pasan |
| `npm run build` | OK — exit 0, dist/ generado |

### Desviaciones del plan
1. **Separación de `LangContext` en dos archivos**: el plan técnico indicaba un único `src/i18n/LangContext.jsx` que exportara `LangProvider`, `useLang` y el contexto. ESLint con `react-refresh/only-export-components` prohíbe exportar no-componentes (hooks, contextos) desde `.jsx`. Se separó el contexto en `src/i18n/langContext.js` (no `.jsx`) y el hook en `src/i18n/useLang.js`, dejando `LangContext.jsx` con solo el componente `LangProvider` como export default. La API pública es idéntica; solo cambió la distribución de archivos.

2. **`udea_cards` calculado con `useT()` en `Home.jsx`**: el plan decía iterar `UDEA_SLUGS` y leer `course.title` desde `COURSES`. Con i18n, los títulos de las tarjetas UdeA en inglés (ej. "Programming Techniques") difieren de `courses.js` (que tiene "Técnicas de Programación"). Se construye `udea_cards` desde las claves `home.card*Title/Code/Desc/Cta` del diccionario activo. Los slugs y hrefs siguen viniendo de `UDEA_SLUGS`. Esto es correcto con el diseño del BackUp donde i18n traduce los textos de las tarjetas.

### Pendientes
- `LangToggle` en `Course.jsx` — el índice de curso no soporta i18n (solo español), así que el botón no se monta allí (alcance del plan).
- El título `document.title` para Home y Profile se actualizará con `useSeo` en HU-09; por ahora solo actualiza `document.documentElement.lang`.

---

## HU-08: COMPLETA

### Archivos creados
- `src/components/ShareButton.jsx`: componente con props `label` (default "Compartir") y `copiedLabel` (default "¡Enlace copiado!"). Lógica: intenta `navigator.share({ title, url })` en try/catch; si no existe o falla, copia con `navigator.clipboard.writeText(url)` y activa estado `copied` durante 2 s con `useEffect` + `setTimeout`. Sin `document.querySelector`.
- `src/components/ShareButton.test.jsx`: 7 pruebas — con `navigator.share`: se invoca con `{ title, url }` y no muestra copiedLabel; sin `navigator.share`: copia al portapapeles y muestra copiedLabel; mensaje desaparece tras 2 s con `vi.useFakeTimers()`; label por defecto; label explícito.

### Archivos modificados
- `src/pages/Home.jsx`: añadido import de `ShareButton`; pasado como slot `shareButton` al Header con `label={t('common.share')}` reactivo al idioma.
- `src/pages/Profile.jsx`: ídem.
- `src/pages/Course.jsx`: añadido import de `ShareButton`; pasado como slot `shareButton` al Header con `label="Compartir"` fijo en español.

### Verificación

| Comando | Resultado |
|---|---|
| `npm run lint` | OK — exit 0, 0 errores |
| `npm test` | OK — 18 archivos, 169 pruebas, todas pasan |
| `npm run build` | OK — exit 0, dist/ generado |

### Desviaciones del plan
1. **`ShareButton` sin `useT` interno**: el plan sugería que si no se pasa `label`, el componente llamara internamente a `t('common.share')`. Se optó por que `label` sea siempre prop explícita y el caller (Home, Profile, Course) provea el texto. Esto evita que `ShareButton` dependa del contexto i18n, simplifica las pruebas (no requieren `LangProvider`) y hace el componente reutilizable fuera del SPA. El resultado visual es idéntico.

### Pendientes
- El botón Compartir dentro de los decks sigue usando `share.js` del sitio estático (copiado en HU-03), que está fuera del alcance de esta historia.

---

## HU-09: COMPLETA

### Archivos creados
- `src/data/seo.js`: fuente única de metadatos SEO para las 7 rutas. Valores literales del `<head>` de cada HTML original en `../BackUp/`. Exporta `SEO` (objeto indexado por ruta) y `SEO_ROUTES` (array de claves).
- `src/data/seo.test.js`: 6 pruebas — cobertura de las 7 rutas, campos obligatorios no vacíos, unicidad de `title`/`ogTitle`/`ogDescription`/`canonical`/`ogUrl`, `ogImage` compartida con URLs bajo `profejuanfe.dev`, y terminación correcta de `canonical`/`ogUrl` en la ruta correspondiente.
- `src/hooks/useSeo.js`: hook que recibe `path`, actualiza `document.title` vía `useEffect` y devuelve el objeto SEO completo para que la página renderice `<title>` y `<meta>` como JSX (React 19).
- `scripts/generate-meta.js`: reemplaza el stub. Exporta `generateMeta({ distDir, seo })` pura y testeable. Función interna `applyMeta(html, meta)` usa regex por atributo para reemplazar solo etiquetas SEO, preservando `<script type="module">`, `<link rel="modulepreload">` y `<link rel="stylesheet">` del bundle. `main()` importa `src/data/seo.js` dinámicamente y escribe los 7 HTML.
- `scripts/generate-meta.test.js`: 6 pruebas con `@vitest-environment node` — preservación de scripts, preservación de `modulepreload`/stylesheet, reemplazo correcto de todas las etiquetas SEO en cada ruta, campos únicos entre rutas distintas, `dist/index.html` sobrescrito con metadatos de `/`, y retorno de la lista de archivos escritos.

### Archivos modificados
- `src/pages/Home.jsx`: añadido import de `useSeo`; `const meta = useSeo('/')` en el cuerpo del componente; retorno envuelto en `<>` con bloque condicional `{meta && (<> <title>, <meta name="description">, <link rel="canonical">, 8 metas og/twitter </>)}` antes del contenido visual.
- `src/pages/Profile.jsx`: ídem con `useSeo('/perfil-del-profesor/')`.
- `src/pages/Course.jsx`: ídem con `useSeo(\`/${curso}/\`)`.

### Verificación

| Comando | Resultado |
|---|---|
| `npm run lint` | OK — exit 0, 0 errores |
| `npm test` | OK — 20 archivos, 182 pruebas, todas pasan |
| `npm run build` | OK — exit 0; postbuild: 7 archivos escritos |

### Verificación post-build (7 HTML)

| Ruta | Archivo dist | og:title | og:description | `<script type="module">` |
|---|---|---|---|---|
| `/` | `dist/index.html` | OK | OK | OK |
| `/perfil-del-profesor/` | `dist/perfil-del-profesor/index.html` | OK | OK | OK |
| `/tecnicas-de-programacion/` | `dist/tecnicas-de-programacion/index.html` | OK | OK | OK |
| `/calidad-de-software/` | `dist/calidad-de-software/index.html` | OK | OK | OK |
| `/arquitectura-de-software/` | `dist/arquitectura-de-software/index.html` | OK | OK | OK |
| `/diseno-y-analisis-2/` | `dist/diseno-y-analisis-2/index.html` | OK | OK | OK |
| `/freetech-community/` | `dist/freetech-community/index.html` | OK | OK | OK |

Todos los 7 HTML contienen su `og:title` y `og:description` únicos, y conservan los `<script type="module">` del bundle generado por Vite.

### Desviaciones del plan
1. **`seo.js` sin campos `twitterTitle`/`twitterDescription`/`twitterImage` en la especificación del plan, pero incluidos**: el plan técnico en su sección de diseño de `seo.js` menciona `twitterTitle`, `twitterDescription` y `twitterImage` explícitamente en el ejemplo de código, pero el listado de "campos por ruta" en las instrucciones del orquestador solo cita `twitterCard`. Se incluyeron los cuatro campos Twitter presentes en el BackUp original para fidelidad máxima. Las pruebas los requieren.

2. **Rutas `canonical` y `ogUrl` verificadas con `.endsWith(route)`** en lugar de comparación exacta: el test usa `endsWith` para tolerar que la URL base sea `https://profejuanfe.dev` sin barra final mientras la ruta comienza con `/`. No es una desviación de comportamiento.

### Pendientes
- Ninguno. HU-09 cierra el ciclo de la migración.
