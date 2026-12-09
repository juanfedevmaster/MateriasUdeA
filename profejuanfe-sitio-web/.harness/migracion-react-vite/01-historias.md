# Historias de usuario — Migración profejuanfe.dev a React + Vite

> Criterio transversal de terminado: `npm run build`, `npm test` y `npm run lint` pasan sin errores ni advertencias en cada historia antes de considerarla entregada.

---

## HU-01 Completar stack base

**Como** desarrollador del sitio
**Quiero** que el proyecto tenga la configuración mínima verificada y sin demo de Vite
**Para** que cualquier historia posterior arranque sobre una base limpia, con build, pruebas y lint operativos desde el primer commit

### Criterios de aceptación

Escenario: Configuración de Vitest presente y funcional
  Dado que el proyecto tiene React + Vite instalados
  Cuando se revisa `vite.config.js`
  Entonces contiene la sección `test` con `environment: 'jsdom'` y referencia a `setupTests.js`

Escenario: `vite.config.js` tiene `base: '/'`
  Dado que el proyecto está configurado para Azure Static Web Apps con rutas en subcarpetas
  Cuando se revisa `vite.config.js`
  Entonces la propiedad `base` tiene el valor `'/'`

Escenario: Script de pruebas disponible
  Dado que el archivo `package.json` existe
  Cuando se ejecuta `npm test`
  Entonces el runner de Vitest inicia, ejecuta el smoke test y termina con código 0

Escenario: Scripts de ciclo de vida presentes
  Dado que `package.json` existe
  Cuando se listan sus scripts
  Entonces existen `test`, `predev`, `prebuild` y `postbuild`

Escenario: Demo de Vite eliminada
  Dado que se inicia desde la plantilla Vite por defecto
  Cuando se revisa el repositorio
  Entonces los archivos `src/App.css`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, `src/index.css` y `public/icons.svg` no existen

Escenario: Smoke test verde
  Dado que existe al menos un archivo de prueba (`App.test.jsx` o equivalente)
  Cuando se ejecuta `npm test`
  Entonces el smoke test pasa (por ejemplo: "App renderiza sin errores")

Escenario: Lint sin errores en la base
  Dado que el código fuente está limpio
  Cuando se ejecuta `npm run lint`
  Entonces no se reportan errores

Escenario: Build sin errores en la base
  Dado que el proyecto está configurado
  Cuando se ejecuta `npm run build`
  Entonces termina con código 0 y genera la carpeta `dist/`

### Notas
- La base React + Vite, react-router-dom, Vitest, React Testing Library y jsdom ya están instalados; esta historia solo verifica y completa la configuración.
- `setupTests.js` debe hacer el `import '@testing-library/jest-dom'` necesario para los matchers de RTL.
- Los scripts `predev` y `prebuild` llamarán a `node scripts/sync-topics.js`; el script puede no existir aún, pero los scripts deben estar declarados (el archivo se crea en HU-06).
- El script `postbuild` llamará a `node scripts/generate-meta.js`; igual, se crea en HU-09.
- `App.jsx` queda como componente placeholder vacío en esta historia; las rutas se van agregando en HU-04, HU-05 y HU-06; HU-10 completa el archivo con redirecciones y consolida la configuración de Azure SWA.
- Fuera de alcance: instalación de dependencias adicionales, configuración de despliegue, `.github/`.

### Supuestos
- Se asume que `eslint.config.js` ya existe y cubre archivos `.jsx`; si no, debe crearse como parte de esta historia.
- Se asume que `src/main.jsx` puede conservarse con un componente `<App />` vacío o de placeholder mientras llegan HU-04 a HU-06.

---

## HU-02 Layout y componentes compartidos

**Como** visitante del portal
**Quiero** ver un encabezado y pie de página consistentes en todas las páginas React, con la marca "JF", las marcas de registro de esquina y el bloque title-block
**Para** reconocer el sistema visual "hoja de plano" sin importar qué página esté visitando

### Criterios de aceptación

Escenario: Header muestra la marca "JF" y el nombre del sitio
  Dado que cualquier página React está cargada
  Cuando se observa la barra de navegación superior
  Entonces aparece la marca `BrandMark` con el texto "JF" y el texto "profejuanfe.dev", igual a la barra en `../BackUp/index.html`

Escenario: Header incluye zona de acciones
  Dado que cualquier página React está cargada
  Cuando se observa `.nav-actions`
  Entonces existe el espacio reservado para `LangToggle` y `ShareButton` (los componentes pueden estar vacíos en esta historia)

Escenario: Footer renderiza
  Dado que cualquier página React está cargada
  Cuando se llega al pie de página
  Entonces el `Footer` renderiza con el contenido equivalente al pie del sitio original (referencia: `../BackUp/index.html`, sección final del `<body>`)

Escenario: Marcas de registro en las esquinas
  Dado que cualquier página con layout completo está cargada
  Cuando se inspecciona la página
  Entonces existen elementos `.reg-mark.tl` y `.reg-mark.tr` (esquinas superiores) como en el sitio original

Escenario: TitleBlock renderiza con sus cuatro celdas para cursos UdeA
  Dado que el componente `TitleBlock` recibe props de un curso UdeA (por ejemplo Arquitectura de Software)
  Cuando se monta en la página del índice de curso
  Entonces muestra las etiquetas Código, Docente, Semestre y Estado con su valor correspondiente, igual a `.title-block` del `../BackUp/arquitectura-de-software/index.html`

Escenario: TitleBlock renderiza con sus dos celdas para FreeTech Community
  Dado que el componente `TitleBlock` recibe props del curso FreeTech Community
  Cuando se monta en la página `/freetech-community/`
  Entonces muestra solo las etiquetas Docente y Estado, tal como aparece en `../BackUp/freetech-community/index.html`

Escenario: RegMarks renderiza las cuatro marcas
  Dado que el componente `RegMarks` está en el layout
  Cuando se renderiza la página
  Entonces existen las cuatro marcas de esquina (tl, tr, bl, br) según corresponda al diseño de cada página

Escenario: Prueba unitaria del Header
  Dado que existe `Header.test.jsx`
  Cuando se ejecuta `npm test`
  Entonces la prueba verifica que el Header renderiza la marca "JF"

### Notas
- Los componentes son: `Header`, `Footer`, `BrandMark`, `TitleBlock`, `RegMarks`. Un componente por archivo en `src/components/`, PascalCase.
- Los estilos se migran de `../BackUp/assets/css/` a `src/styles/`; `variables.css` se importa globalmente sin modificaciones.
- Cada hoja de página (`home.css`, `course.css`, `profile.css`) debe quedar acotada bajo su clase contenedora (`.page-home`, `.page-course`, `.page-profile`) para evitar colisiones en la SPA.
- No usar Tailwind, CSS Modules ni CSS-in-JS; conservar los nombres de clase originales.
- Los enlaces internos entre páginas React usan `<Link>` de react-router-dom; los externos usan `<a href>`.
- Fuera de alcance: `LangToggle` y `ShareButton` (HU-07 y HU-08), lógica de rutas (HU-10), contenido específico de cada página.

### Supuestos
- Se asume que el layout común en `src/layouts/` envuelve a todas las páginas React con Header y Footer.
- Se asume que el diseño del Footer es el mismo en todas las páginas; si difiere entre home, perfil y cursos, el desarrollador debe ajustarlo según `../BackUp/<ruta>`.

---

## HU-03 Copia de decks, PDFs y guía de Java a `public/`

**Como** desarrollador del sitio
**Quiero** que todos los decks, los PDFs y la guía de Java queden disponibles bajo `public/` con sus rutas originales intactas
**Para** que los visitantes puedan seguir accediendo a esos recursos con las mismas URLs, sin modificar su contenido

### Criterios de aceptación

Escenario: Decks accesibles por su ruta original
  Dado que `scripts/copy-static.js` ha sido ejecutado con `npm run copy-static`
  Cuando se abre `public/tecnicas-de-programacion/presentaciones/fundamentos-del-lenguaje-java/index.html`
  Entonces el archivo existe y no fue modificado respecto a `../BackUp/tecnicas-de-programacion/presentaciones/fundamentos-del-lenguaje-java/index.html`

Escenario: Todos los decks del BackUp quedan copiados
  Dado que `npm run copy-static` ha terminado
  Cuando se compara el listado de `public/<curso>/presentaciones/*/index.html` con el de `../BackUp/<curso>/presentaciones/*/index.html` para los cinco cursos
  Entonces cada deck que existe en `../BackUp/` existe en `public/` con ruta equivalente y contenido idéntico

Escenario: PDFs accesibles por su ruta original
  Dado que `npm run copy-static` ha terminado
  Cuando se solicita cualquier archivo de `public/<curso>/pdfs/<slug>.pdf`
  Entonces el archivo existe y es idéntico al de `../BackUp/<curso>/pdfs/<slug>.pdf`

Escenario: Guía de Java accesible
  Dado que `npm run copy-static` ha terminado
  Cuando se solicita `public/freetech-community/guia-basica-java/index.html`
  Entonces el archivo existe y es idéntico al de `../BackUp/freetech-community/guia-basica-java/index.html`

Escenario: Assets de decks copiados a `public/assets/`
  Dado que `npm run copy-static` ha terminado
  Cuando los decks cargan en el navegador
  Entonces `public/assets/css/slides.css`, `public/assets/css/variables.css`, `public/assets/js/slides.js`, `public/assets/js/deck-nav.js` y `public/assets/js/share.js` existen con el mismo contenido que en `../BackUp/assets/`

Escenario: Script idempotente
  Dado que `npm run copy-static` ya fue ejecutado una vez
  Cuando se ejecuta por segunda vez
  Entonces termina sin error y el contenido de `public/` no cambia

Escenario: `public/` como fuente desde el primer `copy-static`
  Dado que `npm run copy-static` ha sido ejecutado y el resultado se ha versionado en git
  Cuando se agregan nuevos decks o PDFs al sitio
  Entonces se colocan directamente en `public/<curso>/presentaciones/` o `public/<curso>/pdfs/`; no se vuelve a tomar de `../BackUp/`

Escenario: Ningún deck fue modificado
  Dado que los decks están en `public/`
  Cuando se compara cualquier `public/<curso>/presentaciones/<slug>/index.html` con su equivalente en `../BackUp/`
  Entonces el contenido es byte a byte idéntico

### Notas
- La copia se realiza con el script `scripts/copy-static.js`, ejecutable bajo demanda con `npm run copy-static`. Este script es idempotente y NO se agrega a `predev` ni a `prebuild`.
- Se ejecuta una sola vez para poblar `public/`. A partir de ese momento `public/` es la fuente de verdad para decks y PDFs, y el resultado se versiona en git.
- Los assets de los decks van a `public/assets/js/` y `public/assets/css/` para que Vite los copie sin modificar al hacer el build, quedando disponibles bajo `dist/assets/js/` y `dist/assets/css/` con `base: '/'`.
- No se modifica el HTML de ningún deck.
- Los decks y la guía de Java conservan sus propias etiquetas `<head>` de SEO; no hace falta que `generate-meta.js` las toque.
- Fuera de alcance: modificar el comportamiento de `slides.js`, `deck-nav.js` o `share.js`; migrar el visor a React; generar PDFs nuevos.

### Supuestos
- Se asume que `public/assets/` contiene exclusivamente los assets que necesitan los decks; los assets del bundle de React van a `dist/assets/` gestionados por Vite y no colisionan con los de los decks.

---

## HU-04 Home

**Como** visitante del portal
**Quiero** ver la página de inicio con el hero, el title-block, el perfil corto del profesor, las tarjetas de asignaturas y la sección de FreeTech Community
**Para** orientarme rápidamente sobre el sitio y navegar a la asignatura o comunidad que me interesa

### Criterios de aceptación

Escenario: Página renderiza con contenido principal
  Dado que el visitante navega a `/`
  Cuando la página carga
  Entonces se muestran el hero, el título principal, el párrafo descriptivo, el title-block y las secciones de contenido con el mismo texto y estructura que `../BackUp/index.html`

Escenario: Sección "Asignaturas · Universidad de Antioquia" muestra las 4 tarjetas UdeA
  Dado que la página home está cargada
  Cuando el visitante observa la sección "Asignaturas · Universidad de Antioquia"
  Entonces aparecen exactamente cuatro tarjetas: Técnicas de Programación, Análisis y Diseño 2, Arquitectura de Software y Calidad de Software, con el mismo contenido que `../BackUp/index.html` (líneas ~96–152)

Escenario: Sección "FreeTech Community" muestra su tarjeta
  Dado que la página home está cargada
  Cuando el visitante observa la sección "FreeTech Community"
  Entonces aparece la tarjeta "Backend con Spring Boot" con el mismo contenido que `../BackUp/index.html` (líneas ~200–218)

Escenario: Tarjetas de asignaturas enlazan a sus cursos
  Dado que la página home está cargada
  Cuando el visitante hace clic en la tarjeta de una asignatura UdeA (por ejemplo "Arquitectura de Software")
  Entonces navega a la ruta `/arquitectura-de-software/` usando `<Link>` de react-router-dom

Escenario: Tarjeta FreeTech Community enlaza a su índice de curso
  Dado que la página home está cargada
  Cuando el visitante hace clic en la tarjeta "Backend con Spring Boot"
  Entonces navega a `/freetech-community/` usando `<Link>` de react-router-dom

Escenario: La página queda enrutada en `App.jsx`
  Dado que `src/App.jsx` existe
  Cuando se revisan sus rutas
  Entonces existe `<Route path='/' element={<Home />} />` y la página Home se monta al navegar a `/`

Escenario: Estilos acotados a `.page-home`
  Dado que la SPA tiene todos los CSS cargados simultáneamente
  Cuando se renderiza la página home
  Entonces los estilos de `home.css` solo aplican dentro del contenedor `.page-home` y no afectan a otras páginas

Escenario: Prueba unitaria de Home
  Dado que existe `Home.test.jsx`
  Cuando se ejecuta `npm test`
  Entonces la prueba verifica que la página renderiza su título principal y que están presentes las cuatro tarjetas de asignaturas y la tarjeta de FreeTech Community

### Notas
- El contenido (textos, clases CSS, estructura HTML) es el mismo que `../BackUp/index.html`; el desarrollador extrae el contenido directamente de ese archivo.
- La home tiene tres secciones `<section class="home-courses">`: "Asignaturas · Universidad de Antioquia" (4 tarjetas), "Repositorios del semestre" (3 tarjetas con enlaces a GitHub) y "FreeTech Community" (1 tarjeta). Las tres deben migrarse tal cual.
- Los metadatos de SEO (title, description, og:*) se manejan en HU-09; esta historia solo se ocupa del contenido visual.
- El botón Compartir y el selector de idioma se integran desde los componentes de HU-07 y HU-08.
- Los datos de las asignaturas (código, título, estado) provienen de `src/data/courses.js`.
- `App.jsx` evoluciona incrementalmente: HU-01 lo deja como placeholder; esta historia agrega la ruta `/`; HU-10 consolida las redirecciones y la configuración de Azure SWA.
- Fuera de alcance: i18n (HU-07), ShareButton (HU-08), SEO (HU-09).

### Supuestos
- Se asume que el perfil corto del profesor en la home es un bloque de texto fijo, igual a `../BackUp/index.html`, y no se consume de un API.

---

## HU-05 Perfil del profesor

**Como** visitante del portal
**Quiero** ver la página de perfil del profesor con su trayectoria, formación y datos de contacto
**Para** conocer al docente antes de consumir su material

### Criterios de aceptación

Escenario: Página renderiza con contenido principal
  Dado que el visitante navega a `/perfil-del-profesor/`
  Cuando la página carga
  Entonces se muestran los bloques de trayectoria, formación y datos de contacto con el mismo texto y estructura que `../BackUp/perfil-del-profesor/index.html`

Escenario: La página queda enrutada en `App.jsx`
  Dado que `src/App.jsx` existe
  Cuando se revisan sus rutas
  Entonces existe `<Route path='/perfil-del-profesor/' element={<Profile />} />` y el componente Profile se monta al navegar a esa ruta

Escenario: Estilos acotados a `.page-profile`
  Dado que la SPA tiene todos los CSS cargados simultáneamente
  Cuando se renderiza la página de perfil
  Entonces los estilos de `profile.css` solo aplican dentro del contenedor `.page-profile`

Escenario: Enlace de regreso al Home funciona
  Dado que el visitante está en `/perfil-del-profesor/`
  Cuando hace clic en el enlace o la marca "JF" del header
  Entonces navega a `/` usando `<Link>`

Escenario: Prueba unitaria de Profile
  Dado que existe `Profile.test.jsx`
  Cuando se ejecuta `npm test`
  Entonces la prueba verifica que la página renderiza el nombre del profesor

### Notas
- El contenido es el mismo que `../BackUp/perfil-del-profesor/index.html`; el desarrollador extrae el contenido directamente de ese archivo.
- El botón Compartir y el selector de idioma se integran desde HU-07 y HU-08.
- `App.jsx` evoluciona incrementalmente: HU-01 lo deja como placeholder; esta historia agrega la ruta `/perfil-del-profesor/`; HU-10 consolida las redirecciones y la configuración de Azure SWA.
- Fuera de alcance: i18n (HU-07), ShareButton (HU-08), SEO (HU-09).

### Supuestos
- Se asume que la imagen de perfil (`juanfe-profile.png`) se sirve desde `public/assets/img/` igual que en el sitio original.

---

## HU-06 Índice de curso

**Como** visitante del portal
**Quiero** ver el listado de semanas y sesiones de un curso, con un filtro de búsqueda
**Para** encontrar rápidamente la presentación o material que necesito

### Criterios de aceptación

Escenario: Página renderiza el índice del curso correcto
  Dado que el visitante navega a `/:curso/` (por ejemplo `/tecnicas-de-programacion/`)
  Cuando la página carga
  Entonces se muestran el title-block del curso, las semanas y sesiones agrupadas por semana, con el mismo contenido que `../BackUp/tecnicas-de-programacion/index.html` (y equivalente para los otros cuatro cursos)

Escenario: TitleBlock del curso muestra los campos correctos
  Dado que el visitante navega a un índice de curso UdeA (por ejemplo `/arquitectura-de-software/`)
  Cuando la página carga
  Entonces el `TitleBlock` muestra las celdas Código, Docente, Semestre y Estado con los valores literales del `../BackUp/<curso>/index.html` correspondiente, tomados de `src/data/courses.js`

Escenario: TitleBlock de FreeTech Community solo muestra Docente y Estado
  Dado que el visitante navega a `/freetech-community/`
  Cuando la página carga
  Entonces el `TitleBlock` muestra solo las celdas Docente y Estado, igual a `../BackUp/freetech-community/index.html`

Escenario: `src/data/courses.js` tiene la estructura mínima por curso
  Dado que `src/data/courses.js` existe
  Cuando se revisa su contenido
  Entonces cada entrada tiene al menos los campos `slug`, `title`, `titleBlock` (con `docente`, `semestre` opcional y `estado`) y `code` (si aplica para cursos UdeA); y un campo `repo` opcional para el enlace a GitHub

Escenario: Un solo componente parametrizado por curso
  Dado que existen cinco cursos (`tecnicas-de-programacion`, `calidad-de-software`, `arquitectura-de-software`, `diseno-y-analisis-2`, `freetech-community`)
  Cuando se navega a cualquiera de sus rutas
  Entonces todos usan el mismo componente `Course` leyendo el parámetro `:curso` de la URL; no hay cinco componentes distintos

Escenario: La página queda enrutada en `App.jsx`
  Dado que `src/App.jsx` existe
  Cuando se revisan sus rutas
  Entonces existe `<Route path='/:curso/' element={<Course />} />` y el componente Course se monta al navegar a cualquier ruta de curso

Escenario: Sesiones no disponibles se muestran como no clicables
  Dado que una sesión tiene `available: false` en `src/data/topics/<curso>.js`
  Cuando se renderiza el índice del curso
  Entonces esa sesión aparece en la lista pero sin enlace activo (igual que en el sitio original)

Escenario: Sesiones disponibles enlazan al deck correspondiente
  Dado que una sesión tiene `available: true`
  Cuando el visitante hace clic en ella
  Entonces navega a `/<curso>/presentaciones/<slug>/` usando `<a href>` normal (no `<Link>`, porque es un archivo estático)

Escenario: Filtro de búsqueda — coincidencia simple
  Dado que el visitante está en el índice de un curso
  Cuando escribe un término en el campo de búsqueda (por ejemplo "java")
  Entonces solo se muestran las sesiones cuyo título o subtítulo contiene ese término, sin distinguir mayúsculas ni tildes

Escenario: Filtro de búsqueda — término con tilde
  Dado que el visitante escribe "introduccion" (sin tilde)
  Cuando hay una sesión titulada "Introducción a la programación"
  Entonces esa sesión aparece en los resultados

Escenario: Filtro sin resultados muestra mensaje vacío
  Dado que el visitante escribe un término que no coincide con ninguna sesión
  Cuando el filtro procesa la búsqueda
  Entonces se muestra un mensaje de "sin resultados" y el contador de sesiones visibles refleja cero

Escenario: Contador de sesiones visibles se actualiza al filtrar
  Dado que el visitante está en el índice de un curso con el filtro activo
  Cuando el filtro devuelve un subconjunto de sesiones
  Entonces el contador visible (número de sesiones coincidentes) se actualiza en tiempo real, igual que el comportamiento definido en `../BackUp/assets/js/course-filter.js`

Escenario: Semanas sin coincidencias se ocultan
  Dado que el filtro activo no devuelve sesiones para una semana determinada
  Cuando se renderiza el índice
  Entonces el encabezado de esa semana y sus sesiones no son visibles

Escenario: sync-topics genera `public/<curso>/topics.js` válido
  Dado que `src/data/topics/<curso>.js` existe con `export default [...]`
  Cuando se ejecuta `node scripts/sync-topics.js`
  Entonces se crea `public/<curso>/topics.js` con `const TOPICS = [...]` para cada uno de los cinco cursos, con el mismo contenido de sesiones

Escenario: Prueba del componente Course
  Dado que existe `Course.test.jsx`
  Cuando se ejecuta `npm test`
  Entonces las pruebas verifican: (a) agrupa sesiones por semana, (b) respeta `available: false`, (c) el filtro funciona con y sin tildes, (d) el filtro sin resultados muestra mensaje vacío

Escenario: Prueba de sync-topics.js
  Dado que existe `sync-topics.test.js`
  Cuando se ejecuta `npm test` con entorno Vitest `environment: 'node'`
  Entonces la prueba importa el script como módulo, lo invoca con un directorio temporal como destino y verifica que el archivo generado contiene `const TOPICS` y es un array válido con el mismo número de sesiones que la fuente

### Notas
- Fuente única de datos de sesiones: `src/data/topics/<curso>.js` (módulo ES con `export default [...]`), migrado desde `../BackUp/<curso>/topics.js`.
- Los campos a respetar son: `week`, `slug`, `title`, `subtitle`, `available` y `url` (opcional, para enlaces que no son decks).
- Los valores del `TitleBlock` para cada curso se copian literalmente de cada `../BackUp/<curso>/index.html` y se almacenan en `src/data/courses.js`. Los campos son: `slug`, `code` (si aplica), `title`, `titleBlock: { docente, semestre?, estado }`, y `repo` (opcional).
- `scripts/sync-topics.js` se ejecuta en los scripts `predev` y `prebuild` de `package.json`.
- El filtro no distingue mayúsculas ni tildes (normalización Unicode antes de comparar), oculta semanas sin coincidencias, muestra mensaje vacío y actualiza el contador de sesiones visibles; el comportamiento de referencia es `../BackUp/assets/js/course-filter.js`.
- Ningún `document.querySelector` ni manipulación directa del DOM; toda la lógica del filtro vive en estado de React.
- `App.jsx` evoluciona incrementalmente: HU-01 lo deja como placeholder; esta historia agrega la ruta `/:curso/`; HU-10 consolida las redirecciones y la configuración de Azure SWA.
- Fuera de alcance: i18n en la página de curso (los índices de curso están solo en español), ShareButton (HU-08), SEO (HU-09).

### Supuestos
- Se asume que el componente `WeekList` y `CourseFilter` pueden ser sub-componentes dentro de `Course` o componentes independientes en `src/components/`; el desarrollador decide.

---

## HU-07 Idioma español / inglés

**Como** visitante del portal
**Quiero** poder cambiar el idioma del sitio entre español e inglés mediante un botón en la barra de navegación
**Para** acceder al contenido en mi idioma preferido y que la preferencia se recuerde entre visitas

### Criterios de aceptación

Escenario: Idioma por defecto es español
  Dado que el visitante accede al sitio por primera vez (sin `site-lang` en localStorage)
  Cuando carga la Home o el Perfil del profesor
  Entonces los textos se muestran en español y `document.documentElement.lang` es `"es"`

Escenario: Cambio a inglés
  Dado que el idioma activo es español
  Cuando el visitante hace clic en el botón `LangToggle`
  Entonces los textos de Home y Perfil cambian al inglés según `src/i18n/en.json`, `document.documentElement.lang` pasa a `"en"` y el título de la página se actualiza

Escenario: Cambio a español
  Dado que el idioma activo es inglés
  Cuando el visitante hace clic en `LangToggle`
  Entonces los textos vuelven al español según `src/i18n/es.json`

Escenario: Preferencia persiste en localStorage
  Dado que el visitante cambió el idioma a inglés
  Cuando recarga la página o navega a otra página React
  Entonces el idioma sigue siendo inglés (clave `site-lang` en localStorage con valor `"en"`)

Escenario: Textos con HTML renderizados correctamente
  Dado que algunos valores en `src/i18n/es.json` o `src/i18n/en.json` contienen etiquetas HTML (por ejemplo `<strong>`)
  Cuando se renderiza ese texto
  Entonces se usa `dangerouslySetInnerHTML` y el HTML se interpreta, no se escapa

Escenario: Solo Home y Perfil soportan i18n
  Dado que el visitante está en el índice de un curso (`/:curso/`)
  Cuando observa el contenido
  Entonces el texto es siempre en español y el botón `LangToggle` puede no estar presente o estar inactivo

Escenario: Prueba de LangToggle
  Dado que existe `LangToggle.test.jsx`
  Cuando se ejecuta `npm test`
  Entonces las pruebas verifican: (a) el idioma inicial es español, (b) al hacer clic cambia a inglés, (c) la preferencia se guarda en localStorage con la clave `site-lang`

### Notas
- Implementar con un contexto de React propio (`src/i18n/`); no agregar librerías de i18n externas.
- Los archivos fuente de las cadenas son `../BackUp/assets/i18n/es.json` y `../BackUp/assets/i18n/en.json`, que ya existen y están completos. Se migran literalmente a `src/i18n/es.json` y `src/i18n/en.json`, conservando la estructura exacta. El archivo `../BackUp/assets/js/i18n.js` es solo un cargador de runtime; NO contiene las cadenas y no es la fuente a consultar.
- Conservar la clave de localStorage `site-lang` y el valor `"es"` como defecto.
- Fuera de alcance: traducción de los índices de curso, decks y guía de Java.

### Supuestos
- Se asume que las cadenas de `en.json` son las mismas que ya existen en `../BackUp/assets/i18n/en.json` y no requieren nueva traducción.
- Se asume que el botón `LangToggle` muestra el idioma alternativo (cuando el idioma activo es español muestra "English", y viceversa), igual que en el sitio original.

---

## HU-08 Botón Compartir

**Como** visitante del portal
**Quiero** poder compartir la URL de la página que estoy viendo con un solo clic
**Para** enviar el enlace de una asignatura o del sitio a otras personas fácilmente

### Criterios de aceptación

Escenario: Compartir con Web Share API disponible
  Dado que el navegador soporta `navigator.share`
  Cuando el visitante hace clic en el botón Compartir
  Entonces se invoca `navigator.share()` con la URL de la página actual

Escenario: Fallback a portapapeles cuando Web Share API no está disponible
  Dado que el navegador no soporta `navigator.share`
  Cuando el visitante hace clic en el botón Compartir
  Entonces la URL se copia al portapapeles y el botón muestra el texto "¡Enlace copiado!" durante un par de segundos

Escenario: Botón disponible en Home, Perfil e índices de curso
  Dado que el visitante está en cualquier página React
  Cuando observa la barra de navegación
  Entonces el botón Compartir está visible (igual que en `../BackUp/index.html`, `../BackUp/perfil-del-profesor/index.html` y los índices de curso)

Escenario: Texto del botón responde al idioma en Home y Perfil
  Dado que el visitante está en la Home o en el Perfil del profesor
  Cuando el idioma activo es español
  Entonces el botón muestra el texto "Compartir"; cuando el idioma activo es inglés, muestra "Share", usando el contexto i18n de HU-07

Escenario: Texto del botón fijo en los índices de curso
  Dado que el visitante está en el índice de un curso (`/:curso/`)
  Cuando observa el botón Compartir
  Entonces el botón siempre muestra el texto "Compartir", independientemente del idioma, porque los índices de curso no tienen i18n

Escenario: Prueba de ShareButton — con `navigator.share`
  Dado que existe `ShareButton.test.jsx` y `navigator.share` está simulado
  Cuando se ejecuta `npm test`
  Entonces la prueba verifica que `navigator.share` se llama al hacer clic

Escenario: Prueba de ShareButton — sin `navigator.share`
  Dado que `navigator.share` no está disponible en el entorno de prueba
  Cuando se ejecuta `npm test`
  Entonces la prueba verifica que el portapapeles recibe la URL y el botón muestra "¡Enlace copiado!"

### Notas
- El comportamiento es el mismo que `../BackUp/assets/js/share.js`, reimplementado como componente React sin `document.querySelector`.
- El texto "¡Enlace copiado!" es exactamente ese en ambos idiomas; no varía con el contexto i18n (es el mismo comportamiento del sitio original).
- Fuera de alcance: el botón Compartir dentro de los decks (esos usan `share.js` del sitio estático copiado en HU-03).

### Supuestos
- Se asume que la URL a compartir es `window.location.href` en el momento del clic.
- Se asume que el tiempo de visualización de "¡Enlace copiado!" es de 2 segundos, igual que en el sitio original.

---

## HU-09 SEO y vista previa al compartir

**Como** desarrollador del sitio
**Quiero** que cada página tenga sus etiquetas `<title>`, `<meta description>`, `<canonical>`, `og:*` y `twitter:*` correctas en el HTML servido
**Para** que las vistas previas en WhatsApp, LinkedIn, Facebook y X muestren el título, descripción e imagen de cada página específica

### Criterios de aceptación

Escenario: `seo.js` cubre la lista fija de rutas esperadas
  Dado que `src/data/seo.js` existe
  Cuando se compara contra la lista fija de rutas esperadas
  Entonces existe una entrada con metadatos para cada una de estas siete rutas: `/`, `/perfil-del-profesor/`, `/tecnicas-de-programacion/`, `/calidad-de-software/`, `/arquitectura-de-software/`, `/diseno-y-analisis-2/`, `/freetech-community/`

Escenario: Campos únicos por ruta en `seo.js`
  Dado que `src/data/seo.js` está completo
  Cuando se comparan las entradas de las siete rutas
  Entonces los campos `title`, `ogTitle`, `ogDescription`, `canonical` y `ogUrl` son distintos entre cada ruta; `ogImage` puede ser compartida

Escenario: Metadatos en las páginas React al navegar
  Dado que el visitante navega a `/tecnicas-de-programacion/`
  Cuando la página carga
  Entonces `<title>`, `<meta name="description">` y las etiquetas `og:*` del `<head>` reflejan los metadatos de esa ruta según `seo.js`

Escenario: `generate-meta.js` produce un HTML por ruta en `dist/`
  Dado que se ejecuta `npm run build` (que incluye `postbuild`)
  Cuando se revisa `dist/`
  Entonces existen `dist/index.html`, `dist/perfil-del-profesor/index.html`, `dist/tecnicas-de-programacion/index.html`, `dist/calidad-de-software/index.html`, `dist/arquitectura-de-software/index.html`, `dist/diseno-y-analisis-2/index.html` y `dist/freetech-community/index.html`

Escenario: Cada HTML generado tiene sus campos SEO únicos correctos
  Dado que `npm run build` ha terminado
  Cuando se abre `dist/tecnicas-de-programacion/index.html`
  Entonces contiene un `og:title`, `og:description`, `canonical` y `og:url` distintos a los de `dist/index.html`; el `og:image` puede coincidir

Escenario: URLs absolutas bajo `https://profejuanfe.dev/`
  Dado que `dist/tecnicas-de-programacion/index.html` ha sido generado
  Cuando se inspeccionan `canonical`, `og:url` y `og:image`
  Entonces todos comienzan con `https://profejuanfe.dev/`

Escenario: Los `<script>` del bundle se conservan
  Dado que `generate-meta.js` modifica el HTML del build
  Cuando se abre cualquier `dist/<ruta>/index.html`
  Entonces los tags `<script type="module">` generados por Vite siguen presentes e intactos

Escenario: Rutas de assets absolutas
  Dado que `vite.config.js` tiene `base: '/'`
  Cuando se abre `dist/tecnicas-de-programacion/index.html` en un servidor
  Entonces los assets del bundle se cargan correctamente desde la raíz, no desde rutas relativas

Escenario: Prueba de `generate-meta.js`
  Dado que existe `generate-meta.test.js`
  Cuando se ejecuta `npm test`
  Entonces la prueba verifica que para cada ruta de `seo.js` el HTML generado contiene su `title`, `description`, `canonical`, `og:*` y `twitter:*`, y que los `<script>` del bundle no fueron eliminados

Escenario: Prueba de cobertura de `seo.js`
  Dado que existe una prueba para `seo.js`
  Cuando se ejecuta `npm test`
  Entonces se verifica que `seo.js` contiene una entrada para cada una de las siete rutas de la lista fija (`/`, `/perfil-del-profesor/`, `/tecnicas-de-programacion/`, `/calidad-de-software/`, `/arquitectura-de-software/`, `/diseno-y-analisis-2/`, `/freetech-community/`), sin importar `App.jsx` dinámicamente

### Notas
- `src/data/seo.js` es la fuente única de metadatos; los valores se copian de las etiquetas `<head>` de cada HTML original en `../BackUp/`; no se inventan.
- Los campos por ruta son: `title`, `description`, `canonical`, `ogTitle`, `ogDescription`, `ogImage`, `ogType`, `twitterCard`.
- Los campos `title`, `ogTitle`, `ogDescription`, `canonical` y `ogUrl` DEBEN ser únicos por ruta. `ogImage` puede compartirse entre todas las rutas.
- `scripts/generate-meta.js` se ejecuta en el script `postbuild`; toma `dist/index.html` como plantilla, reemplaza las etiquetas SEO con las de cada ruta y escribe `dist/<ruta>/index.html`.
- No agregar librerías de prerender, SSR ni rendering del lado del servidor.
- Los decks y la guía de Java conservan sus propias etiquetas `<head>`; `generate-meta.js` no los toca.
- Fuera de alcance: metadatos para rutas de decks, PDFs o la guía de Java.

### Supuestos
- Se asume que `og:image` es la misma para todas las rutas React (`https://profejuanfe.dev/assets/img/og-image.png`), igual que en el sitio original. Es un supuesto confirmado; los criterios lo reflejan explícitamente.
- Se asume que React 19 permite declarar `<title>` y `<meta>` directamente dentro del componente de página para la actualización dinámica al navegar; si la versión instalada no lo soporta, el desarrollador debe usar un mecanismo equivalente sin librerías nuevas.

---

## HU-10 Rutas, redirecciones de `index.html` y `staticwebapp.config.json`

**Como** visitante del portal
**Quiero** que las URLs antiguas con `/index.html` sigan funcionando y que la SPA resuelva correctamente las rutas al recargar
**Para** no encontrar errores 404 al seguir un enlace guardado o al recargar una página

### Criterios de aceptación

Escenario: URL antigua con `index.html` redirige a la ruta limpia
  Dado que un visitante accede a `/tecnicas-de-programacion/index.html`
  Cuando el servidor procesa la petición
  Entonces es redirigido a `/tecnicas-de-programacion/` sin mostrar un 404

Escenario: Redirección de `index.html` para todas las rutas
  Dado que existen rutas con `index.html` para home, perfil y los cinco cursos
  Cuando se accede a `/index.html`, `/perfil-del-profesor/index.html` y `/<curso>/index.html`
  Entonces cada una redirige a su ruta canónica (`/`, `/perfil-del-profesor/`, `/<curso>/`)

Escenario: Recarga directa en una ruta React no produce 404
  Dado que el visitante está en `/calidad-de-software/` y recarga la página
  Cuando Azure Static Web Apps procesa la petición
  Entonces sirve `dist/index.html` (o el HTML generado por `generate-meta.js` si existe) y la SPA carga la ruta correcta

Escenario: `navigationFallback` no afecta a decks ni PDFs
  Dado que el `staticwebapp.config.json` tiene `navigationFallback`
  Cuando se solicita `/tecnicas-de-programacion/presentaciones/fundamentos-del-lenguaje-java/index.html`
  Entonces el servidor sirve ese archivo estático, no el `index.html` de la SPA

Escenario: `navigationFallback` no afecta a assets con extensión
  Dado que el `staticwebapp.config.json` excluye archivos con extensión
  Cuando se solicita cualquier archivo con extensión (`.css`, `.js`, `.pdf`, `.png`, etc.)
  Entonces el servidor sirve el archivo directamente

Escenario: `globalHeaders` conservados del original
  Dado que `../BackUp/staticwebapp.config.json` define `globalHeaders` con `Cache-Control: no-cache`
  Cuando se revisa `public/staticwebapp.config.json`
  Entonces esa sección está presente con los mismos valores

Escenario: Rutas React completas en `App.jsx`
  Dado que `src/App.jsx` existe y HU-04, HU-05 y HU-06 ya agregaron sus rutas incrementalmente
  Cuando se revisan sus rutas en esta historia
  Entonces están definidas: `/` (Home), `/perfil-del-profesor/` (Profile), `/:curso/` (Course), y las reglas de redirección de URLs con `index.html`

Escenario: Prueba de que la app renderiza en `/perfil-del-profesor/` via router
  Dado que existe una prueba de integración con `MemoryRouter`
  Cuando se renderiza la app en la ruta `/perfil-del-profesor/`
  Entonces el componente Profile es el que se monta

### Notas
- Las redirecciones de URLs con `index.html` se pueden implementar en `staticwebapp.config.json` con reglas `redirect` o en `App.jsx` con rutas adicionales que hagan redirect; el desarrollador elige el mecanismo compatible con Azure SWA.
- `public/staticwebapp.config.json` debe incluir `globalHeaders` (igual a `../BackUp/staticwebapp.config.json`) y `navigationFallback` apuntando a `/index.html`, excluyendo: `/*/presentaciones/*`, `/*/pdfs/*`, `/assets/*`, `/freetech-community/guia-basica-java/*` y cualquier archivo con extensión.
- `App.jsx` evoluciona incrementalmente a lo largo del sprint: HU-01 lo deja como placeholder; HU-04 agrega la ruta `/`; HU-05 agrega `/perfil-del-profesor/`; HU-06 agrega `/:curso/`; esta historia (HU-10) consolida las redirecciones de `index.html` y la configuración final de `staticwebapp.config.json`. HU-09 depende de HU-10 para que la prueba de cobertura de rutas pueda correr sobre un `App.jsx` completo.
- Los enlaces internos entre páginas React usan `<Link>`; los enlaces a decks, PDFs y la guía de Java usan `<a href>` normal.
- Fuera de alcance: configuración de GitHub Actions, despliegue en Azure, dominio personalizado.

### Supuestos
- Se asume que Azure SWA soporta la propiedad `navigationFallback` con exclusiones mediante expresiones glob, como está documentado; si hay limitaciones, el desarrollador ajusta las exclusiones.
- Se asume que los `dist/<ruta>/index.html` generados por `generate-meta.js` (HU-09) ya actúan como "HTML estático" y Azure SWA los sirve directamente, complementando el `navigationFallback`.

---

## Dependencias entre historias

| Historia | Depende de |
|---|---|
| HU-02 | HU-01 |
| HU-03 | HU-01 |
| HU-04 | HU-01, HU-02 |
| HU-05 | HU-01, HU-02 |
| HU-06 | HU-01, HU-02 |
| HU-07 | HU-02, HU-04, HU-05 |
| HU-08 | HU-02, HU-07 |
| HU-09 | HU-04, HU-05, HU-06, HU-10 |
| HU-10 | HU-04, HU-05, HU-06 |
