# profejuanfe-sitio-web

Sitio de profejuanfe.dev en React + Vite: portal gratuito con el material de las materias de Ingeniería de Sistemas (UdeA) del profesor Juan Felipe Quintana Gómez.

- SPA en React que genera las páginas de contenido (Home, Perfil y los índices de curso).
- Los decks de presentaciones, los PDFs y la guía de Java son HTML estático servido tal cual desde `public/`.
- Se despliega en Azure Static Web Apps (`public/staticwebapp.config.json`).
- El sitio HTML original (anterior a React) queda archivado en `../BackUp`, de SOLO LECTURA; es la referencia histórica de contenido y assets, nunca se modifica.

Cursos: `tecnicas-de-programacion`, `calidad-de-software`, `arquitectura-de-software`, `diseno-y-analisis-2`, `freetech-community`.

## Stack
- React 19 + Vite (JavaScript, sin TypeScript)
- react-router-dom 7 (`BrowserRouter`)
- Vitest + React Testing Library + jsdom
- ESLint
- Fuentes: Google Fonts (Space Grotesk, IBM Plex Mono) cargadas en `index.html`
- Sin dependencias de prerender/SSR: el SEO se resuelve en build con un script propio.

## Comandos
- Instalar: `npm install`
- Desarrollo: `npm run dev` (ejecuta `predev` → `sync-topics.js`)
- Build: `npm run build` (ejecuta `prebuild` → `sync-topics.js`, y `postbuild` → `generate-meta.js`)
- Pruebas: `npm test`
- Lint: `npm run lint`
- Copiar assets estáticos desde `../BackUp` a `public/`: `npm run copy-static` (idempotente, bajo demanda; `public/` es la fuente de verdad desde ese momento, NO se corre en prebuild)

Un cambio está terminado solo si build, pruebas y lint pasan.

## Estructura
```
src/
  App.jsx             rutas (BrowserRouter)
  main.jsx            punto de entrada
  components/         Header, Footer, BrandMark, TitleBlock, RegMarks, ShareButton,
                      LangToggle, CourseFilter, WeekList
  layouts/
    MainLayout.jsx    layout común (Header + Footer)
  pages/
    Home.jsx          hero, title-block, perfil corto, tarjetas de asignaturas
    Profile.jsx       perfil y trayectoria del profesor
    Course.jsx        índice de curso: semanas/sesiones desde topics + filtro
    IndexHtmlRedirect.jsx  redirige los enlaces antiguos con /index.html
  data/
    courses.js             metadatos de cada curso (código, título, estado, repo)
    seo.js                 metadatos y Open Graph por ruta (fuente única)
    topics/<curso>.js      sesiones de cada curso (fuente única; export default [...])
  i18n/
    es.json, en.json       textos de Home y Perfil
    LangContext.jsx        provider del contexto de idioma
    langContext.js         objeto del contexto
    useLang.js, useT.js    hooks de idioma y traducción
  hooks/
    useSeo.js         aplica title/meta de seo.js al <head> al navegar
  utils/
    normalize.js      normaliza texto (sin mayúsculas ni tildes) para el filtro
  styles/
    variables.css     global: paleta y tokens (NO se modifica)
    home.css, course.css, profile.css   una hoja por página, acotada por clase contenedora
public/
  <curso>/presentaciones/**   decks HTML estáticos (servidos tal cual)
  <curso>/pdfs/**             PDFs de los decks
  <curso>/topics.js           generado por sync-topics.js (const TOPICS = [...])
  freetech-community/guia-basica-java/   guía con estilos propios inline
  assets/                     solo lo que usan los decks (slides.css, variables.css, slides.js, deck-nav.js, share.js)
  staticwebapp.config.json    config de Azure SWA
  favicon.svg
scripts/
  copy-static.js    copia idempotente de decks, PDFs, guía y assets desde ../BackUp (bajo demanda)
  sync-topics.js    genera public/<curso>/topics.js desde src/data/topics (predev, prebuild)
  generate-meta.js  genera dist/<ruta>/index.html con el Open Graph de cada página (postbuild)
```

## Reglas clave

### Rutas
- `/` Home, `/perfil-del-profesor/` Perfil, `/:curso/` índice del curso.
- Los enlaces antiguos con `index.html` (`/tecnicas-de-programacion/index.html`, etc.) siguen funcionando: `IndexHtmlRedirect` los lleva a la ruta equivalente.
- Enlaces internos entre páginas React con `<Link>`. Enlaces a decks, PDFs y la guía de Java con `<a href>` normal, porque NO son rutas de React.

### Datos de sesiones (topics)
- Fuente única: `src/data/topics/<curso>.js` (módulo ES con `export default [...]`).
- Los decks necesitan `../../topics.js` con `const TOPICS = [...]`; `scripts/sync-topics.js` lo genera en `public/<curso>/topics.js` (predev, prebuild). No duplicar datos a mano.
- Campos: `week`, `slug`, `title`, `subtitle`, `available` y `url` (opcional, para enlaces que no son decks).

### Estilos
- `variables.css` es global y NO se modifica: paleta y tokens (`--color1`..`--color5`, `--text`, `--accent`, `--surface`, `--bg`, `--accent-2`).
- `home.css`, `course.css` y `profile.css` comparten nombres de clase (`.title-block`, `.reg-mark`, `.share-btn`, `.nav-actions`, etc.). En una SPA todo el CSS queda cargado a la vez, así que cada hoja está ACOTADA a su página con una clase contenedora (`.page-home`, `.page-course`, `.page-profile`). Mantener esa acotación al tocar estilos.
- Sin Tailwind, CSS-in-JS ni CSS Modules. Conservar los nombres de clase.

### Idioma (i18n)
- Home y Perfil soportan español e inglés con `es.json` y `en.json`, vía contexto de React (sin librerías).
- Clave de localStorage `site-lang`, español por defecto.
- Algunos textos traen HTML: solo para esos se usa `dangerouslySetInnerHTML` (contenido propio y confiable).
- Al cambiar de idioma se actualizan `document.documentElement.lang` y el título de la página.

### Comportamiento
- Compartir: `navigator.share()` y, si no está disponible, copiar al portapapeles con el texto "¡Enlace copiado!".
- Filtro de cursos: búsqueda sin distinguir mayúsculas ni tildes (`utils/normalize.js`), oculta semanas sin coincidencias, muestra mensaje vacío y actualiza el contador.
- Nada de `document.querySelector` ni manipulación directa del DOM en código React.

### SEO y vista previa al compartir (OBLIGATORIO)
Al compartir el link de cualquier página (home, perfil o curso) en WhatsApp, LinkedIn, Facebook o X, la vista previa debe mostrar el título, la descripción y la imagen de ESA página. Esos servicios no ejecutan JS, así que las etiquetas tienen que venir en el HTML.

- `src/data/seo.js` es la fuente única de metadatos por ruta: `title`, `description`, `canonical`, `ogTitle`, `ogDescription`, `ogImage`, `ogType`, `twitterCard`.
- Las páginas React usan `seo.js` (vía `hooks/useSeo.js`) para su `<title>` y `<meta>`, y se actualizan al navegar dentro de la SPA.
- `scripts/generate-meta.js` corre en `postbuild`: por cada ruta de `seo.js` toma `dist/index.html`, reemplaza `title`, `description`, `canonical`, `og:*` y `twitter:*`, y escribe `dist/<ruta>/index.html`.
- Las URLs de `canonical`, `og:url` y `og:image` son absolutas bajo `https://profejuanfe.dev/`.
- Las rutas de assets del build son absolutas (`base: '/'`) para que los HTML en subcarpetas carguen el bundle.
- Los decks y la guía de Java conservan sus propias etiquetas (se sirven tal cual).
- Sin librerías de prerender/SSR.

Verificación obligatoria tras `npm run build`: cada `dist/<ruta>/index.html` existe y contiene el `og:title` y la `og:description` de su página.

### Azure Static Web Apps
- Las rutas con HTML generado por `generate-meta.js` se sirven con su propio `index.html`.
- `public/staticwebapp.config.json` conserva `globalHeaders` y usa `navigationFallback` a `/index.html`, excluyendo `/*/presentaciones/*`, `/*/pdfs/*`, `/assets/*`, `/freetech-community/guia-basica-java/*` y archivos con extensión.
- Los agentes NO hacen push, merge ni ejecutan el despliegue. Pueden editar y validar el YAML de `.github/workflows` y la config de SWA.

### General
- Componentes funcionales con hooks, un componente por archivo, en PascalCase.
- Contenido del sitio en español; nombres de código en inglés.
- No agregar dependencias sin aprobación.

## Pruebas
Van junto al archivo (`Header.test.jsx`).
- Cada página: se renderiza con su título y contenido principal.
- Course: agrupa por semana, respeta `available` y el filtro funciona (con tildes y sin resultados).
- LangToggle / LangContext: cambia el idioma y lo guarda en localStorage.
- ShareButton: usa `navigator.share` si existe y el portapapeles si no.
- `sync-topics.js`: genera un `topics.js` válido con `const TOPICS`.
- `generate-meta.js`: para cada ruta de `seo.js`, el HTML generado tiene su `title`, `description`, `canonical`, `og:*` y `twitter:*`, y conserva los `<script>` del bundle.
- `seo.js`: todas las rutas de `App.jsx` tienen metadatos.
- `copy-static.js` y `staticwebapp.config.json` tienen sus propias pruebas.
