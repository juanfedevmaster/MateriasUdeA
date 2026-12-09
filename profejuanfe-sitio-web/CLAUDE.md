# profejuanfe-sitio-web
 
Migración a React + Vite del sitio profejuanfe.dev: portal gratuito con el material de las materias de Ingeniería de Sistemas (UdeA) del profesor Juan Felipe Quintana Gómez.
 
## Sitio original
- Está en `../BackUp`. Es de SOLO LECTURA: nunca se modifica.
- Lee `../BackUp/README.md` antes de planear: documenta la estructura, el sistema de diseño "hoja de plano", el visor de diapositivas y cómo se agregan sesiones.
- Desplegado en Azure Static Web Apps (`staticwebapp.config.json`).
- Esto es una MIGRACIÓN, no un rediseño: se conservan contenido, textos, clases visuales, URLs y comportamiento.
- Se permite modificar el workflow de .github/workflows para compilar y publicar el proyecto React.
- Los agentes NO hacen push, merge ni ejecutan el despliegue. Solo editan y validan el YAML.
 
### Inventario
| Página original | Qué es | JS original |
|---|---|---|
| `index.html` | Home: hero, title-block, perfil corto, tarjetas de asignaturas | `i18n.js`, `share.js` |
| `perfil-del-profesor/index.html` | Perfil y trayectoria | `i18n.js`, `share.js` |
| `<curso>/index.html` (x5) | Índice del curso: semanas y sesiones desde `topics.js`, filtro de búsqueda | `main.js`, `course-filter.js`, `share.js` |
| `freetech-community/guia-basica-java/index.html` | Guía larga con estilos propios inline | script inline |
| `<curso>/presentaciones/<slug>/index.html` | Visor de diapositivas (todos los decks de `<curso>/presentaciones/`) | `slides.js`, `deck-nav.js`, `share.js`, `../../topics.js` |
| `<curso>/pdfs/*.pdf` | PDF de cada deck que lo tenga | |
 
Cursos: `tecnicas-de-programacion`, `calidad-de-software`, `arquitectura-de-software`, `diseno-y-analisis-2`, `freetech-community`.
 
## Alcance de la migración
 
### Se migra a React
- Home, Perfil del profesor y los 5 índices de curso.
- Header, footer, marca "JF", title-block, marcas de registro, botón Compartir, selector de idioma y filtro de cursos como componentes reutilizables.
 
### NO se migra (se copia tal cual a `public/`)
- Todos los decks de cada `<curso>/presentaciones/**`, los PDFs de cada `<curso>/pdfs/**` y `freetech-community/guia-basica-java/`.
- Se copian con la MISMA ruta relativa, junto con los archivos que necesitan (`assets/css/slides.css`, `assets/css/variables.css`, `assets/js/slides.js`, `deck-nav.js`, `share.js`), para que sigan funcionando sin cambios y no se rompan enlaces existentes.
- No modificar el HTML de los decks.
 
## Stack
- React + Vite (JavaScript, sin TypeScript)
- react-router-dom
- Vitest + React Testing Library + jsdom
- ESLint
- Fuentes: Google Fonts (Space Grotesk, IBM Plex Mono) cargadas en `index.html`
 
## Comandos
- Instalar: `npm install`
- Desarrollo: `npm run dev`
- Build: `npm run build`
- Pruebas: `npm test`
- Lint: `npm run lint`
- Copia inicial de assets estáticos desde `../BackUp` a `public/`: `npm run copy-static` (idempotente, bajo demanda; `public/` es la fuente desde ese momento)
 
Una tarea está terminada solo si build, pruebas y lint pasan.
 
## Estructura
```
src/
  components/   Header, Footer, BrandMark, TitleBlock, RegMarks, ShareButton, LangToggle, CourseFilter, WeekList
  layouts/      layout común
  pages/        Home, Profile, Course
  data/
    courses.js        metadatos de cada curso (código, título, estado, repo de GitHub)
    topics/<curso>.js sesiones de cada curso (fuente única de verdad)
    seo.js            metadatos y Open Graph por ruta (fuente única de verdad)
  i18n/         es.json, en.json y el contexto de idioma
  styles/       variables.css + una hoja por página, migradas del original
  App.jsx       rutas
public/
  <curso>/presentaciones/**, <curso>/pdfs/**, <curso>/topics.js (generado)
  assets/       solo lo que usan los decks
  staticwebapp.config.json
scripts/
  copy-static.js   copia idempotente de decks, PDFs, guía Java y assets desde ../BackUp a public/ (bajo demanda, NO en prebuild)
  sync-topics.js   genera public/<curso>/topics.js a partir de src/data/topics (predev, prebuild)
  generate-meta.js genera dist/<ruta>/index.html con el Open Graph de cada página (postbuild)
```
 
## Reglas clave
 
### Rutas
- `/` Home, `/perfil-del-profesor/` Perfil, `/:curso/` índice del curso.
- Los enlaces antiguos con `index.html` (`/tecnicas-de-programacion/index.html`) deben seguir funcionando: redirigir a la ruta equivalente.
- Enlaces internos entre páginas React con `<Link>`. Enlaces a decks, PDFs y la guía de Java con `<a href>` normal, porque no son rutas de React.
 
### Datos de sesiones (topics)
- Fuente única: `src/data/topics/<curso>.js` (módulo ES con `export default [...]`), migrado de `<curso>/topics.js`.
- Los decks necesitan `../../topics.js` con `const TOPICS = [...]`. `scripts/sync-topics.js` lo genera en `public/<curso>/topics.js` y se ejecuta en `predev` y `prebuild`.
- No duplicar los datos a mano en dos lugares.
- Respetar los campos `week`, `slug`, `title`, `subtitle`, `available` y `url` (opcional, para enlaces que no son decks).
 
### Estilos
- `variables.css` es global y no se modifica: tiene la paleta y los tokens (`--color1`..`--color5`, `--text`, `--accent`, `--surface`, `--bg`, `--accent-2`).
- `home.css`, `course.css` y `profile.css` comparten nombres de clase con estilos distintos (`.title-block`, `.reg-mark`, `.share-btn`, `.nav-actions`, etc.). En una SPA todo el CSS queda cargado a la vez, así que cada hoja debe quedar ACOTADA a su página con una clase contenedora (`.page-home`, `.page-course`, `.page-profile`).
- Conservar los nombres de clase originales. No migrar a Tailwind, CSS-in-JS ni CSS Modules.
 
### Idioma (i18n)
- Home y Perfil soportan español e inglés con `es.json` y `en.json`.
- Implementarlo con un contexto de React, sin librerías nuevas. Conservar la clave de localStorage `site-lang` y el español por defecto.
- Algunos textos traen HTML: solo para esos usar `dangerouslySetInnerHTML` (el contenido es propio y confiable).
- Actualizar `document.documentElement.lang` y el título de la página al cambiar de idioma.
 
### Comportamiento a conservar
- Compartir: `navigator.share()` y, si no está disponible, copiar al portapapeles con el texto "¡Enlace copiado!".
- Filtro de cursos: búsqueda sin distinguir mayúsculas ni tildes, oculta semanas sin coincidencias, muestra mensaje vacío y actualiza el contador.
- Ningún `document.querySelector` ni manipulación directa del DOM en código React.
 
### SEO y vista previa al compartir (OBLIGATORIO)
Requisito: al compartir el link de cualquier página (home, perfil o un curso) en WhatsApp, LinkedIn, Facebook o X, la vista previa debe mostrar el título, la descripción y la imagen de ESA página, igual que en el sitio original. Esos servicios no ejecutan JavaScript, así que las etiquetas tienen que venir en el HTML.
 
Cómo se resuelve, sin dependencias nuevas:
- `src/data/seo.js` es la fuente única de metadatos por ruta: `title`, `description`, `canonical`, `ogTitle`, `ogDescription`, `ogImage`, `ogType`, `twitterCard`. Los valores se copian de las etiquetas `<head>` de cada HTML original; no se inventan.
- Las páginas React usan `seo.js` para su `<title>` y sus `<meta>` (React 19 los permite dentro del componente), y así se actualizan al navegar dentro de la SPA.
- `scripts/generate-meta.js` se ejecuta en `postbuild`: por cada ruta de `seo.js` toma `dist/index.html`, reemplaza `title`, `description`, `canonical`, `og:*` y `twitter:*`, y escribe `dist/<ruta>/index.html` (por ejemplo `dist/tecnicas-de-programacion/index.html`).
- Las URLs de `canonical`, `og:url` y `og:image` son absolutas bajo `https://profejuanfe.dev/`.
- Las rutas de assets del build deben ser absolutas (`base: '/'`) para que los HTML generados en subcarpetas carguen el bundle.
- Los decks y la guía de Java conservan sus propias etiquetas porque se copian tal cual.
- No agregar librerías de prerender o SSR.
 
Verificación obligatoria después de `npm run build`: cada `dist/<ruta>/index.html` existe y contiene el `og:title` y la `og:description` de su página.
 
### Azure Static Web Apps
- Las rutas con HTML generado por `generate-meta.js` se sirven directamente con su propio `index.html`.
- `public/staticwebapp.config.json` conserva `globalHeaders` y agrega `navigationFallback` a `/index.html`, excluyendo `/*/presentaciones/*`, `/*/pdfs/*`, `/assets/*`, `/freetech-community/guia-basica-java/*` y archivos con extensión.
 
### General
- Componentes funcionales con hooks, un componente por archivo, en PascalCase.
- Contenido del sitio en español; nombres de código en inglés.
- No agregar dependencias sin aprobación.
 
## Pruebas
- Cada página: se renderiza con su título y contenido principal.
- Course: agrupa por semana, respeta `available` y el filtro funciona (con tildes y sin resultados).
- LangToggle: cambia el idioma y lo guarda en localStorage.
- ShareButton: usa `navigator.share` si existe y el portapapeles si no.
- `sync-topics.js`: genera un `topics.js` válido con `const TOPICS`.
- `generate-meta.js`: para cada ruta de `seo.js`, el HTML generado tiene su `title`, `description`, `canonical`, `og:*` y `twitter:*`, y conserva los `<script>` del bundle.
- `seo.js`: todas las rutas de `App.jsx` tienen metadatos.
- Las pruebas van junto al archivo: `Header.test.jsx`.
