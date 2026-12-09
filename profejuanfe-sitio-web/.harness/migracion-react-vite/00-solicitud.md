# Solicitud

Migra el sitio de `../BackUp` a este proyecto siguiendo el `CLAUDE.md`.

## Contexto (referencia a `CLAUDE.md`)

Migración del sitio estático `profejuanfe.dev` (en `../BackUp`, solo lectura) a React + Vite, conservando contenido, textos, clases visuales, URLs y comportamiento.

### Alcance que SÍ se migra a React
- Home (`index.html`)
- Perfil del profesor (`perfil-del-profesor/index.html`)
- Índices de los 5 cursos (`<curso>/index.html`):
  - `tecnicas-de-programacion`
  - `calidad-de-software`
  - `arquitectura-de-software`
  - `diseno-y-analisis-2`
  - `freetech-community`
- Componentes reutilizables: Header, Footer, BrandMark, TitleBlock, RegMarks, ShareButton, LangToggle, CourseFilter, WeekList.

### NO se migra (copiar tal cual a `public/`)
- 128 decks `<curso>/presentaciones/**`
- 132 PDFs `<curso>/pdfs/**`
- Guía `freetech-community/guia-basica-java/`
- Assets que necesitan los decks (`assets/css/slides.css`, `assets/css/variables.css`, `assets/js/slides.js`, `deck-nav.js`, `share.js`).

### Fuera del alcance
- Despliegue, `.github/`.

### Requisitos clave del `CLAUDE.md`
- Stack: React + Vite (JS, sin TS), react-router-dom, Vitest + RTL + jsdom, ESLint. Sin dependencias nuevas sin aprobación.
- Rutas: `/`, `/perfil-del-profesor/`, `/:curso/`. Compatibilidad con enlaces `index.html` antiguos.
- Datos de sesiones: fuente única `src/data/topics/<curso>.js`; `scripts/sync-topics.js` genera `public/<curso>/topics.js` en `predev` y `prebuild`.
- Estilos: `variables.css` global; cada hoja de página acotada con clase contenedora (`.page-home`, `.page-course`, `.page-profile`). Sin Tailwind/CSS-in-JS/CSS Modules.
- i18n: contexto propio, `es.json`/`en.json`, `localStorage` `site-lang`, español por defecto. Solo Home y Perfil.
- Compartir: `navigator.share()` con fallback a portapapeles ("¡Enlace copiado!").
- Filtro de cursos: insensible a mayúsculas/tildes, oculta semanas vacías, mensaje vacío, contador.
- SEO obligatorio: `src/data/seo.js` fuente única; `scripts/generate-meta.js` en `postbuild` genera `dist/<ruta>/index.html` con `title`, `description`, `canonical`, `og:*`, `twitter:*` absolutos a `https://profejuanfe.dev/`. Vite `base: '/'`. Sin SSR/prerender nuevos.
- Azure SWA: `public/staticwebapp.config.json` con `globalHeaders` y `navigationFallback` excluyendo `presentaciones/*`, `pdfs/*`, `assets/*`, `guia-basica-java/*` y archivos con extensión.
- Pruebas obligatorias: cada página renderiza; Course agrupa y filtra; LangToggle cambia y persiste; ShareButton usa share/clipboard; `sync-topics.js` y `generate-meta.js` validados; `seo.js` cubre todas las rutas.
- Terminado solo si `npm run build`, `npm test` y `npm run lint` pasan.
