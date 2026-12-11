# Historias: Segunda clase de Spring Boot — DTOs, validación y excepciones

Página HTML estática en `public/freetech-community/segunda-clase-spring-boot/index.html`, con los mismos estilos, estructura y controles de descarga que la primera clase. Se agrega como sesión de la semana 1 en el índice del curso FreeTech Community.

## HU-01: Estructura, metadatos y navegación de la página
Como estudiante de FreeTech Community, quiero abrir la segunda clase con el mismo diseño y navegación que la primera, para orientarme sin reaprender la interfaz.

### Criterios de aceptación
Escenario: Título y metadatos propios de la sesión
  Dado el archivo `index.html` de la segunda clase
  Cuando se inspecciona el `<head>`
  Entonces el `<title>` es "Segunda clase de Spring Boot — FreeTech Community"
  Y existe `og:title` con ese mismo texto
  Y `canonical`, `og:url` apuntan a `https://profejuanfe.dev/freetech-community/segunda-clase-spring-boot/`
  Y `og:image` apunta a `https://profejuanfe.dev/assets/img/og-image.png`

Escenario: Header y breadcrumb
  Dado el header de la página
  Cuando se inspecciona
  Entonces contiene la marca "JF" con enlace a `../../index.html`
  Y contiene el enlace "FreeTech Community" a `../index.html`
  Y el `<h1>` es "Segunda clase de Spring Boot"

Escenario: Barra sticky y scroll suave
  Dado el CSS inline de la página
  Cuando se inspecciona
  Entonces define `position:sticky` y `top:0` para la barra
  Y define `scroll-behavior:smooth` y `scroll-padding-top:80px`
  Y la barra `.nav` usa `overflow-x:auto`

Escenario: Anclas de navegación en orden
  Dada la barra `.nav`
  Cuando se listan sus enlaces
  Entonces están, en orden: `#dtos`, `#mapeo`, `#validacion`, `#excepciones`, `#respuestas-error`, `#ia`

### Fuera de alcance
- Cambios en `variables.css` o en las hojas globales de React.

## HU-02: Secciones técnicas del tema
Como estudiante, quiero secciones claras sobre DTOs, mapeo, validación, excepciones y respuestas de error, para seguir la clase y repasarla después.

### Criterios de aceptación
Escenario: Las secciones existen con su título y en orden
  Dado el `<main>` de la página
  Cuando se listan las secciones `.card`
  Entonces existen, en orden, con estos `id` y `<h2>`:
    | id               | h2                                   |
    | dtos             | ¿Qué es un DTO y por qué usarlo?      |
    | mapeo            | Mapeo entre entidad y DTO             |
    | validacion       | Validación con Bean Validation        |
    | excepciones      | Manejo de excepciones                 |
    | respuestas-error | Respuestas de error estandarizadas    |

Escenario: Cada sección técnica trae ejemplo de código
  Dado el contenido de `#dtos`, `#mapeo`, `#validacion` y `#excepciones`
  Cuando se inspecciona cada sección
  Entonces cada una contiene al menos un bloque `.code`

Escenario: Validación lista las anotaciones clave
  Dada la sección `#validacion`
  Cuando se inspecciona
  Entonces contiene una tabla que menciona `@Valid`, `@NotNull`, `@NotBlank` y `@Size`

Escenario: Respuestas de error documenta códigos HTTP
  Dada la sección `#respuestas-error`
  Cuando se inspecciona
  Entonces contiene una tabla que menciona `400`, `404` y `409`

Escenario: Botón Copiar en los bloques de código
  Dada la página cargada en el navegador
  Cuando se hace clic en el botón "Copiar" de un bloque de código
  Entonces el texto cambia a "Copiado" (o "Seleccionado" si no hay portapapeles) y vuelve a "Copiar" tras 1600 ms

### Fuera de alcance
- Contenido editorial final: lleva comentarios `<!-- TODO -->` para revisión del profesor, igual que la primera clase.

## HU-03: Sección de IA diferenciada
Como estudiante, quiero una sección de IA con estilo propio, consistente con la primera clase, para ver las pautas de uso de IA del curso.

### Criterios de aceptación
Escenario: Sección de IA con estilo diferenciado
  Dado el `<main>`
  Cuando se inspecciona la última sección
  Entonces tiene `id="ia"` y clase `card ia`
  Y el CSS define `.card.ia` usando `--accent-2`
  Y su `<h2>` menciona "IA"
  Y contiene al menos dos `<h3>` y menciona "Claude"
  Y contiene al menos un comentario `<!-- TODO`

## HU-04: Controles de descarga (PDF e impresión y PPTX)
Como estudiante, quiero descargar la sesión en PDF e ir a la presentación, igual que en la primera clase, para estudiar sin conexión.

### Criterios de aceptación
Escenario: Botón Descargar PDF por impresión
  Dada la barra de acciones
  Cuando se inspecciona
  Entonces existe un botón "Descargar PDF" con `id="print-btn"` sin ocultamiento inline
  Y al hacer clic llama a `window.print()` exactamente una vez
  Y no lanza error si `window.print` no existe

Escenario: Enlace a la presentación PPTX
  Dada la barra de acciones
  Cuando se inspecciona
  Entonces existe un enlace con `id="pptx-link"`, atributo `download`, texto "Descargar presentación (PPTX)"
  Y su `href` es `presentaciones/SegundaClaseSpringBoot.pptx`

Escenario: Reglas de impresión
  Dado el CSS inline
  Cuando se inspecciona `@media print`
  Entonces oculta `.bar`, `#print-btn` y `#pptx-link`
  Y usa `break-inside:avoid`, `page-break-inside:avoid` y `print-color-adjust:exact`

### Fuera de alcance
- Crear el archivo `.pptx`: lo sube el profesor luego; el enlace queda apuntando a la ruta esperada.

## HU-05: Sesión visible en el índice del curso
Como estudiante, quiero ver la segunda clase en la semana 1 del índice de FreeTech Community, para acceder a ella desde el curso.

### Criterios de aceptación
Escenario: Topic de la segunda clase
  Dado `src/data/topics/freetech-community.js`
  Cuando se lee el export
  Entonces incluye un topic con `week: 1`, `slug: 'segunda-clase-spring-boot'`, `url: 'segunda-clase-spring-boot/index.html'`, `available: true`
  Y aparece después de `primera-clase-spring-boot`

## Supuestos
- Dominio de ejemplo sigue siendo la "tienda de productos" (`com.freetech.tienda`, entidad `Producto`), para continuidad con la primera clase.
- La página es HTML estático autocontenido (CSS y JS inline), servido tal cual desde `public/`, sin tocar el bundle React ni `seo.js` (los decks y HTML estáticos conservan sus propias etiquetas).
- Las pruebas de la página van en `index.test.js` junto al HTML, con el mismo patrón de inspección de string + jsdom que la primera clase.
