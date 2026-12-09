# Plan técnico — Migración profejuanfe.dev a React + Vite

## Contexto del proyecto

- **Stack instalado** (ver `package.json`):
  - React 19.3.1, react-dom 19.3.1, react-router-dom 7.18.7
  - Vite 8.4.0, @vitejs/plugin-react 6.3.0
  - Vitest 5.1.2, jsdom 31.0.1, @testing-library/react 16.3.3, @testing-library/jest-dom 8.0.0
  - ESLint 10.15.0 (flat config) con `eslint-plugin-react-hooks` y `eslint-plugin-react-refresh`
- **Arquitectura y patrones detectados**:
  - SPA con React Router, build con Vite, pruebas con Vitest (ya `environment: 'jsdom'` en `vite.config.js`).
  - El sitio original (`../BackUp`) es HTML estático plano servido por Azure SWA. Sistema de diseño "hoja de plano": `variables.css` global + una hoja por tipo de página.
  - La fuente única de datos de sesiones del sitio original es `<curso>/topics.js` (archivo global `const TOPICS = [...]` cargado por `<script>`). Se migra a módulo ES y se genera el `topics.js` legacy desde script Node para preservar los decks.
  - Metadatos SEO del original ya correctos por página; hay que replicarlos y conservar la vista previa al compartir (OG) sin SSR.
- **Comando de build**: `npm run build` (estado: OK, 221 kB bundle demo-template)
- **Comando de pruebas**: `npm test` (estado: FALLA — "No test files found, exiting with code 1"; esperado, HU-01 crea el smoke test)
- **Comando de lint**: `npm run lint` (estado: OK, 0 errores)

**Estado actual**:
- `src/App.jsx`, `src/App.css`, `src/index.css`, `src/assets/{hero.png,react.svg,vite.svg}` y `public/icons.svg` contienen la demo de Vite y deben eliminarse.
- `public/favicon.svg` existe (conservable; se sobrescribe desde BackUp si aplica).
- `src/setupTests.js` ya importa `@testing-library/jest-dom`.
- `vite.config.js` ya tiene `environment: 'jsdom'` y `setupFiles: './src/setupTests.js'`; falta `base: '/'` y el script `postbuild`.
- `index.html` raíz ya existe y es el shell de Vite; se usa como plantilla para `generate-meta.js`.
- `node_modules` presente; no hace falta `npm install` adicional.

**BackUp verificado** (cantidades reales):
- 33 decks + 33 PDFs en `tecnicas-de-programacion/`
- 33 decks en `calidad-de-software/`
- 17 decks en `arquitectura-de-software/`
- 34 decks en `diseno-y-analisis-2/`
- 43 decks en `freetech-community/` (+ 1 carpeta `guia-basica-java/`)
- Total ≈ 160 decks (el CLAUDE.md dice "128"; el BackUp real es mayor). No cambia el diseño del script.

---

## HU-01 Completar stack base

### Archivos a modificar
- `vite.config.js`: agregar `base: '/'`; conservar `plugins: [react()]` y bloque `test` existente.
- `package.json`: agregar scripts `predev`, `prebuild`, `postbuild` y `copy-static`.
- `src/main.jsx`: eliminar `import './index.css'` y envolver `<App />` en `<BrowserRouter>` de `react-router-dom` (dejar `StrictMode`).
- `src/App.jsx`: convertir en placeholder vacío (`function App(){ return null }`) sin estilos ni imports de la demo.
- `index.html`: cambiar `<html lang="en">` a `<html lang="es">`, `<title>` a `profejuanfe.dev`, mantener `#root` y `<script type="module" src="/src/main.jsx">` (este es el bundle que `generate-meta.js` debe preservar). Agregar `<link>` de Google Fonts (Space Grotesk + IBM Plex Mono) y placeholders de `<meta name="description">`, `<link rel="canonical">`, `<meta property="og:*">` y `<meta name="twitter:*">` para que `generate-meta.js` los pueda reemplazar más adelante.

### Archivos a crear
- `src/App.test.jsx`: smoke test — renderiza `<App />` dentro de `<MemoryRouter>` y verifica que no lanza (`expect(container).toBeInTheDocument()`).

### Archivos a eliminar
- `src/App.css`
- `src/index.css`
- `src/assets/hero.png`
- `src/assets/react.svg`
- `src/assets/vite.svg`
- `public/icons.svg`

### Diseño
- **`package.json` scripts finales**:
  ```
  "dev": "vite",
  "predev": "node scripts/sync-topics.js",
  "build": "vite build",
  "prebuild": "node scripts/sync-topics.js",
  "postbuild": "node scripts/generate-meta.js",
  "test": "vitest run",
  "lint": "eslint .",
  "preview": "vite preview",
  "copy-static": "node scripts/copy-static.js"
  ```
- `scripts/sync-topics.js` y `scripts/generate-meta.js` se crean en HU-06 y HU-09; mientras tanto los scripts quedan declarados y el archivo se agrega como stub vacío (archivo con `#!/usr/bin/env node\nprocess.exit(0)`) para que `predev`/`prebuild` no fallen.
- **Stubs intermedios a crear en HU-01** (se reemplazarán en HU-06/09):
  - `scripts/sync-topics.js` (stub, `process.exit(0)`)
  - `scripts/generate-meta.js` (stub, `process.exit(0)`)
- `src/main.jsx` queda así: `<StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>`.

### Pruebas
- `src/App.test.jsx` (jsdom): "App renderiza sin errores" — cubre el escenario "Smoke test verde".
- Entorno: jsdom (default del `vite.config.js`).

### Pasos de implementación (en orden)
1. Agregar `base: '/'` a `vite.config.js`.
2. Añadir los scripts a `package.json`.
3. Crear `scripts/sync-topics.js` y `scripts/generate-meta.js` como stubs.
4. Eliminar archivos de la demo (`App.css`, `index.css`, `src/assets/*`, `public/icons.svg`).
5. Reescribir `src/App.jsx` como placeholder, `src/main.jsx` sin `./index.css` y con `<BrowserRouter>`.
6. Ajustar `index.html` (lang, title, fuentes, meta placeholders).
7. Crear `src/App.test.jsx`.
8. Ejecutar `npm test`, `npm run build`, `npm run lint` (deben pasar sin advertencias).

---

## HU-03 Copia de decks, PDFs y guía de Java a `public/`

### Archivos a crear
- `scripts/copy-static.js`: script Node que copia recursivamente desde `../BackUp` a `public/`.
- `scripts/copy-static.test.js`: prueba unitaria con `environment: 'node'` (bloque `/** @vitest-environment node */`) sobre una carpeta temporal.
- `.gitattributes` (opcional): marcar `*.pdf` y `*.pptx` como binarios — pregunta abierta.

### Archivos a modificar
- Ninguno. El resultado (archivos copiados) es lo único que cambia dentro de `public/`.

### Diseño
- **Responsabilidad**: dado un árbol fuente y uno destino, copiar sin modificar (byte a byte) solo las rutas listadas, dejando `public/` como fuente de verdad tras la primera ejecución.
- **Fuentes y destinos** (usar `fs.cpSync` nativo de Node 16+ con `{ recursive: true, force: false, errorOnExist: false, preserveTimestamps: true }`):
  - `../BackUp/<curso>/presentaciones/` → `public/<curso>/presentaciones/` (para los 5 cursos)
  - `../BackUp/<curso>/pdfs/` → `public/<curso>/pdfs/` (solo cursos UdeA; `freetech-community` no tiene carpeta `pdfs`)
  - `../BackUp/freetech-community/guia-basica-java/` → `public/freetech-community/guia-basica-java/`
  - `../BackUp/assets/css/slides.css` → `public/assets/css/slides.css`
  - `../BackUp/assets/css/variables.css` → `public/assets/css/variables.css`
  - `../BackUp/assets/js/slides.js` → `public/assets/js/slides.js`
  - `../BackUp/assets/js/deck-nav.js` → `public/assets/js/deck-nav.js`
  - `../BackUp/assets/js/share.js` → `public/assets/js/share.js`
  - `../BackUp/assets/img/{og-image.png, juanfe-profile.png, logo-horizontal-cream.png, logo-vertical-cream.png}` → `public/assets/img/*`
- **Idempotencia**: usar `fs.cpSync(... , { force: false })` + comparación `fs.statSync` opcional; si el destino existe con el mismo `size`+`mtime`, saltarlo. Alternativa simple: borrar `public/<curso>/presentaciones/` antes de copiar — descartado porque se pierden decks agregados después a `public/` (contrario al CA "público como fuente desde el primer `copy-static`"). Preferir `force: false` que no sobrescribe.
- **Firma del módulo** (para pruebas):
  ```js
  export function copyStatic({ source, dest, courses }) { /* retorna { copied, skipped } */ }
  ```
  La ejecución CLI llama a `copyStatic({ source: '../BackUp', dest: 'public', courses: [...] })`.
- **Dependencias Node**: `node:fs`, `node:path`, `node:url` (para `import.meta.url`). Nada externo.
- **NO** se agrega a `predev`/`prebuild`; solo se dispara con `npm run copy-static`.

### Pruebas
- `scripts/copy-static.test.js` (environment: node):
  - Copia un árbol de prueba (en `/tmp/.../src` → `/tmp/.../dst`) y verifica que los archivos fueron creados byte a byte (`fs.readFileSync` + `Buffer.equals`).
  - Idempotencia: segunda ejecución no cambia `mtime` ni contenido; retorna `skipped > 0`.
  - No toca archivos fuera de las rutas listadas.
- Cubre los CA: "Decks accesibles", "Todos los decks copiados", "PDFs", "Guía de Java", "Assets", "Idempotente", "Ningún deck modificado".

### Pasos de implementación
1. Crear `scripts/copy-static.js` con export nombrado + bloque CLI (`if (import.meta.url === ...)`) .
2. Escribir el test en `scripts/copy-static.test.js`.
3. Ejecutar `npm run copy-static` una vez; verificar diffs en `public/`.
4. Versionar el contenido de `public/`.

---

## HU-02 Layout y componentes compartidos

### Archivos a crear
- `src/styles/variables.css` (copia literal de `../BackUp/assets/css/variables.css`, importado globalmente desde `src/main.jsx`).
- `src/styles/home.css` (copia de `../BackUp/assets/css/home.css` **acotada** a `.page-home`).
- `src/styles/course.css` (copia de `../BackUp/assets/css/course.css` acotada a `.page-course`).
- `src/styles/profile.css` (copia de `../BackUp/assets/css/profile.css` acotada a `.page-profile`).
- `src/layouts/SiteLayout.jsx`: envoltorio con `<Header />`, `<Outlet />` de react-router-dom y `<Footer />`.
- `src/components/Header.jsx`
- `src/components/Header.test.jsx`
- `src/components/Footer.jsx`
- `src/components/Footer.test.jsx`
- `src/components/BrandMark.jsx`
- `src/components/TitleBlock.jsx`
- `src/components/TitleBlock.test.jsx`
- `src/components/RegMarks.jsx`

### Archivos a modificar
- `src/main.jsx`: importar `./styles/variables.css` globalmente; importar las 3 hojas de página también (todas quedan cargadas en SPA y, por acotamiento, solo aplican en su contenedor).
- `src/App.jsx`: ya placeholder; en esta HU no se tocan rutas (eso lo hace HU-04/05/06).

### Diseño
- **`BrandMark`**: componente sin props. Renderiza `<Link to="/" className="brand">` con `<span class="brand-mark home-mono">JF</span><span class="home-mono">profejuanfe.dev</span>`.
- **`RegMarks`**: props `{ corners?: ('tl'|'tr'|'bl'|'br')[] }` (default `['tl','tr']`). Renderiza spans `.reg-mark.<corner>` según el BackUp (home/course/profile usan solo `tl` y `tr`).
- **`TitleBlock`**: props `{ cells: Array<{ label: string, value: string }> }`. Renderiza `.title-block.home-mono` con un `<div><div class="tb-label">...<div class="tb-value">...` por celda. Soporta 2 (FreeTech) o 4 celdas (UdeA) sin lógica adicional.
- **`Header`**: contiene `BrandMark` + `.nav-actions` con slot para `LangToggle` y `ShareButton` (en HU-02 se usan placeholders vacíos o se omiten; HU-07/08 completan). Acepta props `{ showLang?: boolean, showBreadcrumb?: boolean }` para variantes de Course/Profile (breadcrumb "Todas las materias").
- **`Footer`**: tres variantes por página — `home-footer` (home), `course-footer` (course) y `profile-footer` (profile). Para evitar tres componentes, aceptar prop `{ variant: 'home'|'course'|'profile', text: ReactNode }`; el layout decide la variante.
- **`SiteLayout`**: envuelve `<Outlet />`. La raíz añade `RegMarks` (`tl`, `tr`) y la clase contenedora `.page-<x>` la aporta cada página hija (`<main className="page-home">`). Para evitar fricciones, la clase contenedora puede venir vía `useOutletContext` o simplemente que cada página renderice su propio `<div className="page-...">` como wrapper raíz y el Header/Footer sean parte de la página (decisión documentada: HU-02 define `SiteLayout` ligero y cada página renderiza su propia sheet, replicando el BackUp donde cada HTML tenía su propia `<section class="home-sheet">` o `.course-sheet`).

**Decisión**: para preservar literalmente la estructura del BackUp, NO se usa un layout común tipo `Outlet` que genere Header/Footer globales. En su lugar:
- `src/layouts/SiteLayout.jsx` existe pero solo expone utilidades (hook `useSeo`, contexto i18n cuando aplique).
- Cada página (`Home`, `Profile`, `Course`) renderiza su propia `<section class="X-sheet">` y su propio `<footer>`, usando los componentes `Header` (subcomponente: la `.nav` interna), `BrandMark`, `RegMarks` y `TitleBlock`.
- Esto se alinea con la nota del análisis: "El diseño del Footer es el mismo en todas las páginas; si difiere... el desarrollador debe ajustarlo según `../BackUp/<ruta>`" — en el BackUp sí difiere.

### Pruebas (jsdom)
- `Header.test.jsx`: renderiza la marca "JF" y el texto "profejuanfe.dev".
- `Footer.test.jsx`: renderiza la variante "home" y contiene el año 2026 + nombre del profesor.
- `TitleBlock.test.jsx`: con 4 celdas UdeA muestra Código/Docente/Semestre/Estado; con 2 celdas FreeTech muestra solo Docente/Estado.

### Pasos de implementación
1. Copiar y acotar `variables.css`, `home.css`, `course.css`, `profile.css`.
2. Crear `BrandMark`, `RegMarks`, `TitleBlock` (presentacionales, pequeños).
3. Crear `Header` y `Footer` con variantes.
4. Importar las 4 hojas de estilo en `src/main.jsx`.
5. Escribir las pruebas unitarias.
6. `npm test` / `npm run build` / `npm run lint`.

---

## HU-06 Índice de curso

### Archivos a crear
- `src/data/courses.js`: metadatos de los 5 cursos.
- `src/data/topics/tecnicas-de-programacion.js`
- `src/data/topics/calidad-de-software.js`
- `src/data/topics/arquitectura-de-software.js`
- `src/data/topics/diseno-y-analisis-2.js`
- `src/data/topics/freetech-community.js`
- `src/pages/Course.jsx`
- `src/pages/Course.test.jsx`
- `src/components/CourseFilter.jsx`
- `src/components/WeekList.jsx`
- `scripts/sync-topics.js` (reemplaza el stub)
- `scripts/sync-topics.test.js` (environment: node)

### Archivos a modificar
- `src/App.jsx`: agregar `<Route path='/:curso/' element={<Course />} />`.

### Diseño

#### `src/data/courses.js`
Exporta un objeto indexado por slug y un array ordenado para la home:
```js
export const COURSES = {
  'tecnicas-de-programacion': {
    slug: 'tecnicas-de-programacion',
    code: '2508307',
    title: 'Técnicas de Programación',
    eyebrow: 'Ingeniería de Sistemas · Universidad de Antioquia',
    subtitle: 'Presentaciones del curso, semana a semana.',
    titleBlock: { docente: 'Juan Felipe Quintana G.', semestre: '2026-2', estado: 'En curso' },
    repo: 'https://github.com/juanfedevmaster/ProgrammingTechniques2026-2',
    shortDesc: 'Paradigmas y técnicas avanzadas de programación.',
    status: 'live',
  },
  'diseno-y-analisis-2': { code: '2554506', title: 'Análisis y Diseño 2', ..., titleBlock: {..., estado: 'En curso'} },
  'arquitectura-de-software': { code: '2554608', title: 'Arquitectura de Software', ..., titleBlock: {..., estado: 'Disponible'} },
  'calidad-de-software':   { code: '2554703', title: 'Calidad de Software', ..., titleBlock: {..., estado: 'En curso'} },
  'freetech-community':    { slug: 'freetech-community', title: 'Curso de Backend con Spring Boot', eyebrow: 'FreeTech Community', titleBlock: { docente: 'Juan Felipe Quintana G.', estado: 'En curso' }, /* sin code ni semestre */ },
};
export const UDEA_SLUGS = ['tecnicas-de-programacion','diseno-y-analisis-2','arquitectura-de-software','calidad-de-software'];
```
Los valores salen literales del BackUp (verificado en los `<div class="title-block">` de cada `index.html`).

#### `src/data/topics/<curso>.js`
Cada archivo exporta por defecto el array migrado de `../BackUp/<curso>/topics.js`. Campos: `week`, `slug`, `title`, `subtitle`, `available`, `url?`.

```js
export default [
  { week: 0, slug: 'presentacion-del-curso', title: 'Presentación del curso', subtitle: '...', available: true },
  { week: 1, slug: 'fundamentos-del-lenguaje-java', title: '...', subtitle: '...', available: true },
  // ...
];
```

#### `scripts/sync-topics.js`
- **Entrada**: `src/data/topics/<curso>.js` (módulos ES; se importan dinámicamente con `import()` desde el script, que también es ES module — el repo ya tiene `"type": "module"`).
- **Salida**: `public/<curso>/topics.js` con:
  ```
  /* Generado por scripts/sync-topics.js — no editar. */
  const TOPICS = [ ...JSON.stringify(topics, null, 2)... ];
  ```
- **Idempotencia**: compara contenido existente con el nuevo; solo escribe si cambió.
- **Firma del módulo**:
  ```js
  export async function syncTopics({ sourceDir, destDir, courses }) { /* retorna { written: string[] } */ }
  ```
- **Dependencias Node**: `node:fs`, `node:path`, `node:url`. Sin dependencias externas.

#### `src/components/CourseFilter.jsx`
- Props: `{ value, onChange, onClear }`.
- Renderiza `.course-filter` con `<input type="search">` y un botón `.course-filter-clear` que aparece cuando `value.length > 0` (clase `visible`).
- Sin `document.querySelector`; es controlado.

#### `src/components/WeekList.jsx`
- Props: `{ weeks: Array<{ weekNum: number, sessions: Topic[] }>, courseSlug: string }`.
- Para cada semana renderiza `.week` (o `.week.standalone` si `weekNum === 0`), un `.week-head` con numeración pad-2 y el contador pluralizado, y para cada sesión un `<a>` (si `available`) o `<div>` (si no). Las sesiones disponibles enlazan a `/<curso>/presentaciones/<slug>/index.html` o `topic.url` si está definido. Usa `<a>` normal (no `<Link>`) porque son archivos estáticos fuera del dominio React.

#### `src/pages/Course.jsx`
- Lee `const { curso } = useParams()`.
- Si `COURSES[curso]` no existe → redirige a `/` con `<Navigate to="/" replace />`.
- Carga `topics` con `import(`/src/data/topics/${curso}.js`)` o, más simple, un mapa estático `const TOPICS_BY_SLUG = { 'tecnicas-de-programacion': import tdp, ... }` para que el bundler haga tree-shaking estático.
- **Decisión**: usar imports estáticos arriba del archivo (`import tdp from '../data/topics/tecnicas-de-programacion.js'; ... const TOPICS_BY_SLUG = { ... };`) — más simple y determinista.
- Estado local: `const [query, setQuery] = useState('')`.
- Lógica:
  - `normalize(s) = s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')` (helper local o en `src/utils/normalize.js`).
  - Agrupar topics por `week` con `Map`; ordenar numéricamente.
  - Filtrar por `query` en `title` + `subtitle`.
  - Ocultar semanas sin coincidencias (filter antes de renderizar).
  - Contador dinámico: si `query` → `"X de Y sesiones"`; si no → `"N semanas · M sesiones"` (misma lógica que `main.js`).
  - Mensaje vacío: `No hay presentaciones que coincidan con "<raw>".` si `query && visible === 0`.
- Estructura HTML: replica `.course-sheet` / `.course-sheet-inner` / `.course-nav` / `.course-eyebrow` / `.course-title` / `.course-sub` / `<TitleBlock>` / `.course-content` / `.content-head` / `<CourseFilter>` / `<WeekList>` / `.course-footer`. Todo envuelto en `<div className="page-course">`.

### `src/App.jsx` tras HU-06
```jsx
<BrowserRouter>
  <Routes>
    <Route path="/:curso/" element={<Course />} />
  </Routes>
</BrowserRouter>
```
(Home y Profile se agregan en HU-04 y HU-05.)

### Pruebas
- `Course.test.jsx` (jsdom, con `MemoryRouter initialEntries={['/tecnicas-de-programacion/']}`):
  - Agrupa por semana (verifica headings `Semana 1`, `Semana 2`, etc.).
  - `available: false` renderiza `.session.disabled` sin `<a>` y con "Próximamente".
  - Filtro por `"java"` reduce la lista.
  - Filtro con tilde: escribir `"introduccion"` hace match con "Introducción a la programación".
  - Filtro sin resultados muestra el mensaje y oculta todas las semanas.
  - Contador se actualiza al filtrar.
- `scripts/sync-topics.test.js` (environment: node):
  - Importa `syncTopics` y lo invoca con directorio temporal como destino.
  - Verifica que `public/<curso>/topics.js` tiene `const TOPICS` y, tras evaluarlo, es un array con el mismo largo que la fuente.
  - Idempotencia: segunda ejecución no reescribe el archivo si el contenido no cambió.

### Pasos de implementación
1. Migrar `../BackUp/<curso>/topics.js` → `src/data/topics/<curso>.js` (convertir `const TOPICS = ...` a `export default ...`).
2. Crear `src/data/courses.js`.
3. Escribir `scripts/sync-topics.js` y su test; correr `node scripts/sync-topics.js` y verificar los 5 `public/<curso>/topics.js`.
4. Crear `CourseFilter`, `WeekList`, `Course`.
5. Agregar la ruta a `App.jsx`.
6. Pruebas, build, lint.

---

## HU-04 Home

### Archivos a crear
- `src/pages/Home.jsx`
- `src/pages/Home.test.jsx`

### Archivos a modificar
- `src/App.jsx`: agregar `<Route path='/' element={<Home />} />`.
- `src/data/courses.js` (ya creado en HU-06; verificar que tiene lo que necesita la home: `code`, `title`, `shortDesc`, `status`).

### Diseño
- `Home.jsx` renderiza, dentro de `<div className="page-home">`:
  1. `.home-sheet` con `RegMarks tl/tr`, `.home-nav` (BrandMark + `.nav-actions` con placeholders para `LangToggle` y `ShareButton`), `.home-eyebrow`, `.hero-title`, `.hero-sub`, `<TitleBlock>` con las 4 celdas home (Docente, Enfoque, Semestre, Área).
  2. `.presenta` con avatar `/assets/img/juanfe-profile.png`, nombre, rol y enlaces (correo + LinkedIn + "Trayectoria completa →" como `<Link to="/perfil-del-profesor/">`).
  3. `.home-courses` — sección "Asignaturas · Universidad de Antioquia": itera `UDEA_SLUGS` y renderiza una `<Link to={'/' + slug + '/'} className="home-card">` por curso, con `card-top` (código + "Solo Español" + status), `h3`, `p` y `go`.
  4. `.home-courses` — sección "Repositorios del semestre": 3 tarjetas con `<a href={repo} target="_blank">` (datos hard-coded replicando el BackUp líneas 155–198).
  5. `.home-courses` — sección "FreeTech Community": una tarjeta `<Link to="/freetech-community/">`.
  6. `.home-footer`.
- Textos **fijos** (sin i18n en esta HU; HU-07 los vuelve dinámicos vía `useT()`).
- Los enlaces entre páginas React usan `<Link>`; enlaces externos a GitHub con `<a target="_blank" rel="noopener">`.

### Pruebas (jsdom)
- Renderizado con `<MemoryRouter>`: existe `h1` con "Arquitectura antes que sintaxis.".
- Las 4 tarjetas UdeA están presentes (busca "Técnicas de Programación", "Análisis y Diseño 2", "Arquitectura de Software", "Calidad de Software").
- La tarjeta FreeTech "Backend con Spring Boot" está presente.
- Los enlaces apuntan a `/tecnicas-de-programacion/`, `/arquitectura-de-software/`, etc., y la tarjeta FreeTech a `/freetech-community/`.

### Pasos de implementación
1. Crear `Home.jsx` con la estructura completa.
2. Verificar que `/assets/img/juanfe-profile.png` existe en `public/` (aportado por HU-03).
3. Añadir la ruta a `App.jsx`.
4. Pruebas, build, lint.

---

## HU-05 Perfil del profesor

### Archivos a crear
- `src/pages/Profile.jsx`
- `src/pages/Profile.test.jsx`

### Archivos a modificar
- `src/App.jsx`: agregar `<Route path='/perfil-del-profesor/' element={<Profile />} />`.

### Diseño
- `Profile.jsx` replica `../BackUp/perfil-del-profesor/index.html` tal cual, dentro de `<div className="page-profile">`:
  - `.profile-sheet` + `.profile-sheet-inner` + `.profile-nav` (BrandMark + breadcrumb "Todas las materias" como `<Link to="/">` + placeholders de LangToggle/ShareButton).
  - Bloques de trayectoria, formación y datos de contacto — se extraen literalmente del BackUp.
  - Imagen `/assets/img/juanfe-profile.png`.
  - Footer `.profile-footer`.
- Textos fijos en HU-05; HU-07 los vuelve dinámicos vía `useT()`.
- `<Link>` de react-router para volver a Home.

### Pruebas (jsdom)
- Renderiza y muestra "Juan Felipe Quintana Gómez" como `h1`.
- Enlace de regreso navega a `/`.

### Pasos de implementación
1. Leer `../BackUp/perfil-del-profesor/index.html` completo y mapear cada bloque a JSX.
2. Crear la ruta.
3. Pruebas, build, lint.

---

## HU-10 Rutas, redirecciones de `index.html` y `staticwebapp.config.json`

### Archivos a crear
- `src/pages/IndexHtmlRedirect.jsx` (componente que lee `useLocation` y hace `<Navigate to={location.pathname.replace(/index\.html$/, '')} replace />`).
- `src/App.test.jsx` (si ya existe de HU-01, agregar casos de integración; si no, crear tests separados en `src/App.integration.test.jsx`).

### Archivos a modificar
- `src/App.jsx`: consolidar todas las rutas:
  ```jsx
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/index.html" element={<IndexHtmlRedirect />} />
    <Route path="/perfil-del-profesor/" element={<Profile />} />
    <Route path="/perfil-del-profesor/index.html" element={<IndexHtmlRedirect />} />
    <Route path="/:curso/" element={<Course />} />
    <Route path="/:curso/index.html" element={<IndexHtmlRedirect />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
  ```
- `public/staticwebapp.config.json`: crear/reemplazar.

### Diseño

#### `public/staticwebapp.config.json`
```json
{
  "globalHeaders": { "Cache-Control": "no-cache" },
  "navigationFallback": {
    "rewrite": "/index.html",
    "exclude": [
      "/*/presentaciones/*",
      "/*/pdfs/*",
      "/assets/*",
      "/freetech-community/guia-basica-java/*",
      "/*.{css,js,pdf,png,jpg,jpeg,svg,gif,webp,ico,json,txt,xml,webmanifest,woff,woff2,ttf,otf,eot,mp4,mp3,wav}"
    ]
  },
  "routes": [
    { "route": "/index.html", "redirect": "/", "statusCode": 301 },
    { "route": "/perfil-del-profesor/index.html", "redirect": "/perfil-del-profesor/", "statusCode": 301 },
    { "route": "/tecnicas-de-programacion/index.html", "redirect": "/tecnicas-de-programacion/", "statusCode": 301 },
    { "route": "/calidad-de-software/index.html", "redirect": "/calidad-de-software/", "statusCode": 301 },
    { "route": "/arquitectura-de-software/index.html", "redirect": "/arquitectura-de-software/", "statusCode": 301 },
    { "route": "/diseno-y-analisis-2/index.html", "redirect": "/diseno-y-analisis-2/", "statusCode": 301 },
    { "route": "/freetech-community/index.html", "redirect": "/freetech-community/", "statusCode": 301 }
  ]
}
```
- Las `routes` manejan las 7 redirecciones a nivel de Azure SWA (no requieren que la SPA se cargue).
- El `IndexHtmlRedirect` en React cubre el caso de desarrollo (`npm run dev`) y cualquier `index.html` no listado.
- La exclusión `freetech-community/guia-basica-java/*` evita que la SPA capture la guía larga.

### Pruebas (jsdom)
- `src/App.integration.test.jsx` con `<MemoryRouter initialEntries={['/perfil-del-profesor/']}`>: monta `<App />` y verifica que se renderiza Profile.
- Con `initialEntries={['/tecnicas-de-programacion/index.html']}`: la ruta canónica queda como `/tecnicas-de-programacion/` (verificar con `useLocation` o testing-library).
- Con `initialEntries={['/calidad-de-software/']}`: monta Course.

### Pasos de implementación
1. Crear `IndexHtmlRedirect`.
2. Actualizar `App.jsx` con todas las rutas.
3. Crear/actualizar `public/staticwebapp.config.json`.
4. Agregar pruebas de integración.
5. Build, test, lint.

---

## HU-07 Idioma español / inglés

### Archivos a crear
- `src/i18n/es.json` (copia literal de `../BackUp/assets/i18n/es.json`)
- `src/i18n/en.json` (copia literal de `../BackUp/assets/i18n/en.json`)
- `src/i18n/LangContext.jsx`: contexto + provider + hook.
- `src/components/LangToggle.jsx`
- `src/components/LangToggle.test.jsx`
- `src/i18n/useT.js`: hook `useT()` que devuelve `(key: string) => string | undefined`.

### Archivos a modificar
- `src/main.jsx`: envolver `<App />` en `<LangProvider>`.
- `src/pages/Home.jsx`: reemplazar textos fijos por `const t = useT(); <h1>{t('home.heroTitle')}</h1>`, usando `dangerouslySetInnerHTML={{ __html: t('...') }}` solo para claves que contienen HTML (ninguna del BackUp lo requiere según inspección rápida, pero se deja la capacidad por si alguna lo necesita).
- `src/pages/Profile.jsx`: idem.
- `src/components/Header.jsx`: montar `<LangToggle />` en `.nav-actions` cuando `showLang` es true.

### Diseño

#### `src/i18n/LangContext.jsx`
- Provider:
  ```js
  const STORAGE_KEY = 'site-lang';
  const DICTS = { es: esDict, en: enDict };
  function LangProvider({ children }) {
    const [lang, setLangState] = useState(() => localStorage.getItem(STORAGE_KEY) || 'es');
    useEffect(() => {
      document.documentElement.lang = DICTS[lang].htmlLang;
      localStorage.setItem(STORAGE_KEY, lang);
    }, [lang]);
    const value = useMemo(() => ({ lang, setLang: setLangState, dict: DICTS[lang] }), [lang]);
    return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
  }
  ```
- Hook `useLang()` devuelve `{ lang, setLang, dict }`.

#### `useT.js`
```js
export function useT() {
  const { dict } = useLang();
  return useCallback((path) => path.split('.').reduce((a,k) => a?.[k], dict), [dict]);
}
```

#### `LangToggle.jsx`
- Lee `const { lang, setLang, dict } = useLang()`.
- Renderiza `<button class="share-btn" onClick={() => setLang(lang === 'es' ? 'en' : 'es')}>` con el SVG globo del BackUp y `<span class="label">{dict.common.langToggle}</span>`.
- **Importante**: el label viene de `dict.common.langToggle` que en `es.json` es `"English"` y en `en.json` es `"Español"`.
- El `<title>` de la pestaña: actualizar vía `<title>{dict[page]?.title}</title>` dentro de cada página (React 19) o vía effect que lea `dict.home.title` cuando corresponda.

### Pruebas (jsdom)
- `LangToggle.test.jsx`:
  - Renderiza dentro de `<LangProvider>`; sin `site-lang` en `localStorage` muestra "English" (porque el idioma activo es español).
  - Click: ahora muestra "Español" y `localStorage.getItem('site-lang') === 'en'`.
  - Segundo click: vuelve a `es`.
- Home/Profile: rerender con provider en inglés muestra textos de `en.json`.

### Pasos de implementación
1. Copiar los JSON del BackUp.
2. Crear contexto y hook.
3. Crear `LangToggle`.
4. Refactorizar Home y Profile para usar `useT()`.
5. Montar `LangProvider` en `main.jsx`.
6. Pruebas, build, lint.

---

## HU-08 Botón Compartir

### Archivos a crear
- `src/components/ShareButton.jsx`
- `src/components/ShareButton.test.jsx`

### Archivos a modificar
- `src/components/Header.jsx`: montar `<ShareButton />` en `.nav-actions`.
- `src/pages/Home.jsx` y `src/pages/Profile.jsx`: el ShareButton va dentro del Header que ya renderizan.
- `src/pages/Course.jsx`: el ShareButton en la `.course-nav` con texto fijo.

### Diseño
- **Props**: `{ label?: string }` (por defecto lee `t('common.share')` si hay provider i18n; si no, string fijo).
- **Variantes**:
  - En Home/Profile: `<ShareButton />` sin props → usa i18n.
  - En Course: `<ShareButton label="Compartir" />` → texto fijo.
- **Lógica interna**:
  ```jsx
  const [copied, setCopied] = useState(false);
  async function onClick() {
    const data = { title: document.title, url: window.location.href };
    if (navigator.share) {
      try { await navigator.share(data); } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(data.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }
  const effectiveLabel = copied ? '¡Enlace copiado!' : (label ?? t('common.share'));
  ```
- Renderiza `<button class="share-btn" className={copied ? 'copied' : ''} onClick={onClick}>` con el SVG del BackUp y `<span class="label">{effectiveLabel}</span>`.
- No usa `document.querySelector`.

### Pruebas (jsdom)
- Con `Object.defineProperty(navigator, 'share', { value: vi.fn().mockResolvedValue(undefined), configurable: true })`: click → `navigator.share` fue llamado con `{ title, url }`.
- Sin `navigator.share` (borrado antes del test) y con `navigator.clipboard.writeText` mockeado: click → clipboard recibe la URL y el botón muestra "¡Enlace copiado!"; tras `vi.advanceTimersByTime(2000)` vuelve al texto original.
- Con provider i18n en español: label = "Compartir"; en inglés: label = "Share".
- Con `label="Compartir"` explícito y provider en inglés: label sigue "Compartir".

### Pasos de implementación
1. Crear `ShareButton` con hooks (`useState` + opcional `useT`).
2. Montarlo en Home, Profile y Course.
3. Escribir tests con mocks de `navigator.share` y `navigator.clipboard`.
4. Build, test, lint.

---

## HU-09 SEO y vista previa al compartir

### Archivos a crear
- `src/data/seo.js`: fuente única de metadatos.
- `src/data/seo.test.js` (jsdom o node — jsdom está bien): verifica cobertura y unicidad.
- `src/hooks/useSeo.js`: hook que, dado un path, actualiza `<title>` + metas vía React 19.
- `scripts/generate-meta.js` (reemplaza el stub).
- `scripts/generate-meta.test.js` (environment: node).

### Archivos a modificar
- `index.html`: ya debe tener los placeholders de meta tags (HU-01); verificar que todos existen (`<title>`, `<meta name="description">`, `<link rel="canonical">`, `<meta property="og:title">`, `<meta property="og:description">`, `<meta property="og:url">`, `<meta property="og:image">`, `<meta property="og:type">`, `<meta property="og:site_name">`, `<meta property="og:locale">`, `<meta property="og:image:width/height/alt">`, `<meta name="twitter:card">`, `<meta name="twitter:title">`, `<meta name="twitter:description">`, `<meta name="twitter:image">`).
- `src/pages/Home.jsx`, `src/pages/Profile.jsx`, `src/pages/Course.jsx`: usar `useSeo('/')`, `useSeo('/perfil-del-profesor/')`, `useSeo(`/${curso}/`)`. React 19 permite declarar `<title>{meta.title}</title>` y `<meta ... />` dentro del componente para actualización dinámica al navegar en la SPA.

### Diseño

#### `src/data/seo.js`
```js
const BASE = 'https://profejuanfe.dev';
const OG_IMAGE = `${BASE}/assets/img/og-image.png`;

export const SEO = {
  '/': {
    title: 'Materias — Ingeniería de Sistemas',
    description: 'Material de clase de Ingeniería de Sistemas (UdeA): ...',
    canonical: `${BASE}/`,
    ogType: 'website',
    ogTitle: 'Materias — Juan Felipe Quintana Gómez',
    ogDescription: '...',
    ogUrl: `${BASE}/`,
    ogImage: OG_IMAGE,
    twitterCard: 'summary_large_image',
    twitterTitle: '...',
    twitterDescription: '...',
    twitterImage: OG_IMAGE,
  },
  '/perfil-del-profesor/': { ... },
  '/tecnicas-de-programacion/': { ... },
  '/calidad-de-software/': { ... },
  '/arquitectura-de-software/': { ... },
  '/diseno-y-analisis-2/': { ... },
  '/freetech-community/': { ... },
};

export const SEO_ROUTES = Object.keys(SEO);
```
Los valores salen literales de `../BackUp/<ruta>/index.html` (verificados en la inspección de encabezados).

#### `src/hooks/useSeo.js`
```js
export function useSeo(path) {
  const meta = SEO[path];
  useEffect(() => { if (meta?.title) document.title = meta.title; }, [meta]);
  return meta; // la página lo usa para renderizar <title>...</title> y <meta>s inline (React 19)
}
```
Cada página hace:
```jsx
const meta = useSeo('/');
return (
  <>
    <title>{meta.title}</title>
    <meta name="description" content={meta.description} />
    <link rel="canonical" href={meta.canonical} />
    <meta property="og:title" content={meta.ogTitle} />
    {/* ... */}
    <div className="page-home">...</div>
  </>
);
```

#### `scripts/generate-meta.js`
- **Entrada**: `dist/index.html` (generado por `vite build`) + `src/data/seo.js`.
- **Salida**: `dist/<ruta>/index.html` para cada ruta de `SEO` que no sea `/` (la `/` queda como `dist/index.html`, se reemplaza también in-place).
- **Proceso**:
  1. `readFileSync('dist/index.html', 'utf8')` → template.
  2. Para cada `[path, meta]` de `SEO`:
     a. Clonar template.
     b. Reemplazar `<title>...</title>`, `<meta name="description">`, `<link rel="canonical">`, `<meta property="og:title">`, `<meta property="og:description">`, `<meta property="og:url">`, `<meta property="og:image">`, `<meta property="og:type">`, `<meta name="twitter:card">`, `<meta name="twitter:title">`, `<meta name="twitter:description">`, `<meta name="twitter:image">` usando regex específicos por atributo (`/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/`).
     c. **Preservar** los `<script type="module">` (no tocarlos; los regex deben apuntar solo a meta/link/title).
     d. Escribir a `dist${path}index.html` (asegurando `fs.mkdirSync(..., { recursive: true })`).
- **Dependencias Node**: `node:fs`, `node:path`, `node:url`. Sin dependencias externas.
- **Firma del módulo**:
  ```js
  export function generateMeta({ distDir, seo }) { /* retorna { written: string[] } */ }
  ```
- **Idempotencia**: cada ejecución reescribe determinísticamente los archivos (no guarda estado).

### Pruebas
- `src/data/seo.test.js` (jsdom):
  - `SEO_ROUTES` contiene exactamente las 7 rutas esperadas (lista hard-coded en el test).
  - Cada entrada tiene todos los campos requeridos (`title`, `description`, `canonical`, `ogTitle`, `ogDescription`, `ogUrl`, `ogImage`, `ogType`, `twitterCard`, `twitterTitle`, `twitterDescription`, `twitterImage`).
  - `title`, `ogTitle`, `ogDescription`, `canonical`, `ogUrl` son únicos entre rutas (set.size === 7).
  - `canonical`, `ogUrl`, `ogImage` comienzan con `https://profejuanfe.dev/`.
- `scripts/generate-meta.test.js` (environment: node):
  - Setup: crea un template HTML temporal con todos los placeholders y un `<script type="module" src="/assets/x.js">`.
  - Invoca `generateMeta({ distDir: tmpDir, seo: SEO })`.
  - Para cada ruta, el HTML generado:
    - Contiene `meta.title`, `meta.description`, `meta.canonical`, `meta.ogTitle`, `meta.ogDescription`, `meta.ogUrl`, `meta.ogImage`, `meta.twitterCard`.
    - **Preserva** el `<script type="module" src="/assets/x.js">`.
  - La raíz `dist/index.html` también queda reescrita con los metadatos de `/`.

### Pasos de implementación
1. Copiar los metas de los 7 HTML del BackUp a `src/data/seo.js`.
2. Crear `useSeo` hook y agregar `<title>` + `<meta>` inline en Home, Profile y Course.
3. Escribir `generate-meta.js`.
4. Pruebas de `seo.js` y del script.
5. `npm run build` → verificar que los 7 `dist/<ruta>/index.html` existen.

---

## Config final consolidada

### `vite.config.js` (resultado tras HU-01)
```js
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  base: '/',
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
});
```

### `eslint.config.js`
No requiere cambios. Ya cubre `**/*.{js,jsx}`. Si Vitest introduce `describe`/`it`/`expect` como globals, se añade `vitest/globals` en `languageOptions.globals` — **pregunta abierta** (podría no ser necesario con `globals: true` en Vitest).

### `package.json` scripts (resultado tras HU-09)
```
"dev": "vite",
"predev": "node scripts/sync-topics.js",
"build": "vite build",
"prebuild": "node scripts/sync-topics.js",
"postbuild": "node scripts/generate-meta.js",
"test": "vitest run",
"lint": "eslint .",
"preview": "vite preview",
"copy-static": "node scripts/copy-static.js"
```

### `public/staticwebapp.config.json`
Definido en HU-10 (sección correspondiente).

---

## Resumen de archivos

### A crear (28)
- Scripts: `scripts/sync-topics.js`, `scripts/sync-topics.test.js`, `scripts/copy-static.js`, `scripts/copy-static.test.js`, `scripts/generate-meta.js`, `scripts/generate-meta.test.js` (6)
- Páginas: `src/pages/Home.jsx`, `src/pages/Home.test.jsx`, `src/pages/Profile.jsx`, `src/pages/Profile.test.jsx`, `src/pages/Course.jsx`, `src/pages/Course.test.jsx`, `src/pages/IndexHtmlRedirect.jsx` (7)
- Componentes: `src/components/Header.jsx`, `Header.test.jsx`, `Footer.jsx`, `Footer.test.jsx`, `BrandMark.jsx`, `TitleBlock.jsx`, `TitleBlock.test.jsx`, `RegMarks.jsx`, `CourseFilter.jsx`, `WeekList.jsx`, `LangToggle.jsx`, `LangToggle.test.jsx`, `ShareButton.jsx`, `ShareButton.test.jsx` (14)
- Layout: `src/layouts/SiteLayout.jsx` (1)
- Datos: `src/data/courses.js`, `src/data/seo.js`, `src/data/seo.test.js`, `src/data/topics/<curso>.js` × 5 (8)
- i18n: `src/i18n/es.json`, `src/i18n/en.json`, `src/i18n/LangContext.jsx`, `src/i18n/useT.js` (4)
- Hooks: `src/hooks/useSeo.js` (1)
- Estilos: `src/styles/variables.css`, `src/styles/home.css`, `src/styles/course.css`, `src/styles/profile.css` (4)
- Smoke test: `src/App.test.jsx`, `src/App.integration.test.jsx` (2)
- Static: `public/staticwebapp.config.json` (1)
- **Total aproximado**: ~48 archivos a crear (más los ~250 archivos copiados a `public/` por HU-03, que no se "crean" sino que se replican desde BackUp).

### A modificar (5)
- `vite.config.js`
- `package.json`
- `src/App.jsx`
- `src/main.jsx`
- `index.html`

### A eliminar (6)
- `src/App.css`, `src/index.css`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, `public/icons.svg`

---

## Riesgos

1. **Divergencia entre CLAUDE.md y el contenido real del BackUp** (BackUp tiene ≈160 decks, no 128; `freetech-community` sí tiene decks y no solo la guía). **Mitigación**: el plan y el script `copy-static.js` operan sobre lo que exista en BackUp, no sobre cantidades fijas. Los CA están redactados como "todo lo que exista en BackUp queda copiado".

2. **React 19 `<title>` dentro de componentes**: aunque el CLAUDE.md lo da por hecho, hay matices (deduplicación, orden al navegar). Si el comportamiento no es confiable, el fallback es `document.title = meta.title` en un `useEffect` (ya incluido en `useSeo`). **Mitigación**: `useSeo` ya tiene el effect; las etiquetas `<meta>` quedan en el HTML gracias a `generate-meta.js` (lo que ven los scrapers), y el effect actualiza el DOM para navegación interna.

3. **`fs.cpSync` idempotencia**: `force: false` no sobrescribe pero tampoco actualiza si el BackUp cambió. Para una copia única esto es aceptable (HU-03 dice "se ejecuta una sola vez"), pero si alguien re-corre `copy-static` esperando reflejar cambios de BackUp, no los verá. **Mitigación**: documentar que `copy-static` es "sembrado único"; los cambios posteriores se hacen directamente en `public/`.

4. **Prueba "los `<script>` del bundle se conservan"**: Vite inyecta scripts con hash (`/assets/index-XXX.js`); el regex de `generate-meta.js` debe ignorarlos y solo tocar `<title>`, `<meta>` y `<link rel="canonical">`. **Mitigación**: regex por atributo específico (`property="og:title"`, `name="description"`), nunca un regex sobre `<script>` o `<link rel="modulepreload">`.

5. **CSS acotado por clase contenedora**: migrar `home.css`, `course.css`, `profile.css` puede introducir selectores que no tienen prefijo (ej. `.brand`, `.share-btn` en varios archivos). **Mitigación**: prefijar cada selector con `.page-home `, `.page-course `, `.page-profile ` al copiar; si el selector ya es un descendiente (`.course-sheet .brand`), basta con anteponer `.page-course`. Revisar `:root` en `variables.css`: NO prefijar (es global por decisión).

6. **Redirección de `index.html` en Azure SWA**: la combinación de `routes` con `redirect` + `navigationFallback` puede producir loops si no se excluye `/*/index.html` del rewrite. **Mitigación**: las rutas listadas en `routes` se resuelven antes del `navigationFallback`; además, todas las `index.html` listadas son 301 permanentes y no caen al fallback.

7. **Tests de `scripts/*` con entorno Node**: Vitest requiere directivas `/** @vitest-environment node */` arriba del archivo para forzar `node` (default del proyecto es `jsdom`). **Mitigación**: usar esa directiva en los 3 test files de scripts.

---

## Dependencias con otras HU y orden de entrega

Orden según `02-analisis-hu.md`:

1. **HU-01** — Base limpia (prerequisito de todo).
2. **HU-03** — Copia estáticos (independiente, sin dependencias React).
3. **HU-02** — Layout y componentes compartidos (prerequisito visual de 04/05/06).
4. **HU-06** — Course (crea `courses.js`, `topics/`, `sync-topics.js`; necesario para 10).
5. **HU-04** — Home (depende de componentes HU-02 y `courses.js` HU-06).
6. **HU-05** — Profile (depende de HU-02).
7. **HU-10** — Rutas consolidadas, redirects, SWA config.
8. **HU-07** — i18n (requiere Home y Profile existentes).
9. **HU-08** — ShareButton (puede ir en paralelo con HU-07; necesita HU-02).
10. **HU-09** — SEO + `generate-meta.js` (cierra el ciclo tras rutas completas).

Dependencias cruzadas clave:
- `App.jsx` se construye incrementalmente: HU-01 (placeholder) → HU-06 (ruta `:curso`) → HU-04 (ruta `/`) → HU-05 (`/perfil-del-profesor/`) → HU-10 (redirects + consolidación).
- `courses.js` se declara en HU-06 pero la Home (HU-04) lo consume; esto obliga a que HU-06 se complete antes o al menos a que HU-06 adelante la creación de `courses.js`.

---

## Preguntas abiertas

1. **Fuentes Google en `index.html`**: ¿cargar los dos `<link>` (`preconnect` + `stylesheet`) en el HTML raíz como el BackUp, o inyectarlas vía React? **Recomendación**: en `index.html` (igual que BackUp), para que `generate-meta.js` las preserve y la primera pintura no espere al bundle.

2. **Globals de Vitest en ESLint**: ¿es necesario añadir `globals.vitest` o `vitest/globals` para evitar warnings sobre `describe`/`it`/`expect`? Con `test.globals: true` en `vite.config.js` las funciones existen, pero ESLint no las conoce por defecto. **Recomendación**: añadir `globals` de Vitest manualmente al `eslint.config.js` en HU-01 si el lint falla; dejar como ajuste condicional.

3. **`copy-static` ¿re-sobrescribe o no?** `fs.cpSync(force: false)` preserva lo que ya está en `public/`; `force: true` sobrescribe BackUp → public cada vez. El CA "Idempotente" + "public como fuente desde el primer copy-static" sugieren `force: false`. **Recomendación**: `force: false` + log claro de cuántos archivos se saltaron.

4. **¿Agregar `fast-glob` o similar?** No es necesario: `fs.cpSync({ recursive: true })` nativo de Node ≥16.7 cubre toda la copia; `fs.readdirSync` cubre el listado de cursos para `sync-topics.js`. **Confirmación**: no se agrega dependencia nueva.

5. **Variante del `Footer`**: ¿usar un solo componente con prop `variant` o tres componentes separados (`HomeFooter`, `CourseFooter`, `ProfileFooter`)? **Recomendación**: un solo componente con `variant`, menos duplicación.

6. **`og:image` compartida**: confirmado por el análisis que los 7 HTML del BackUp usan `https://profejuanfe.dev/assets/img/og-image.png`. No requiere pregunta — solo verificación.

7. **Tests de integración de `App.jsx`**: ¿un solo archivo `App.integration.test.jsx` o tests distribuidos por página? **Recomendación**: un archivo de integración consolidado en HU-10 para los CA de routing y redirect.

8. **`public/favicon.svg` actual (demo de Vite) vs. el del BackUp**: el BackUp no trae `favicon.svg` propio (confirmado: no está en `assets/img/`). **Recomendación**: conservar `public/favicon.svg` actual o sustituirlo por un ícono "JF"; queda fuera del alcance del plan.
