# Historias de usuario — Presentación: Primera clase de Spring Boot
> Carpeta del curso: `freetech-community/`
> Slug propuesto: `primera-clase-spring-boot`
> Ruta final: `freetech-community/primera-clase-spring-boot/index.html`

---

## HU-001: Página HTML estática de la presentación con estructura y navegación

**Como** estudiante de FreeTech Community
**Quiero** acceder a la página de la primera clase de Spring Boot desde el índice del curso
**Para** ver el material de la sesión en mi navegador sin necesidad de descargar nada

### Criterios de aceptación

Escenario: Acceso directo a la URL de la presentación
  Dado que el sitio está desplegado y el archivo existe en `freetech-community/primera-clase-spring-boot/index.html`
  Cuando el estudiante navega a `https://profejuanfe.dev/freetech-community/primera-clase-spring-boot/`
  Entonces la página carga con el título "Primera clase de Spring Boot — FreeTech Community"
  Y se muestra un encabezado con el fondo de cuadrícula azul marino (mismo estilo que `guia-basica-java/`)
  Y aparece el vínculo "JF / profejuanfe.dev" que lleva al home
  Y aparece el vínculo "← FreeTech Community" que lleva al índice del curso

Escenario: Barra de navegación horizontal superior (sticky)
  Dado que la página contiene múltiples secciones temáticas
  Cuando el estudiante hace scroll hacia abajo
  Entonces la barra de navegación permanece fija en la parte superior de la ventana (`position:sticky; top:0`), igual que el patrón `.bar/.nav` de `guia-basica-java/index.html`
  Y los enlaces de la barra permiten scroll horizontal (overflow-x:auto) si no caben en el ancho de la pantalla
  Y cada enlace de la barra lleva con scroll suave a su sección correspondiente

Escenario: `staticwebapp.config.json` excluye la nueva ruta del navigationFallback
  Dado que `public/staticwebapp.config.json` define un `navigationFallback` a `/index.html`
  Cuando se revisa la lista `exclude` de ese fallback
  Entonces contiene la entrada `/freetech-community/primera-clase-spring-boot/*`
  Y al acceder a la URL con barra final en Azure Static Web Apps el servidor devuelve el HTML estático de la presentación, no la SPA de React

### Notas
- La página es un archivo HTML estático con estilos inline en `<style>`, igual que `guia-basica-java/index.html` y `manual-instalacion-spring-boot/index.html`. No usa componentes React.
- Debe colocarse en `public/freetech-community/primera-clase-spring-boot/index.html` para que Vite lo sirva tal cual.
- El encabezado incluye: título de la sesión, subtítulo descriptivo, pills con los temas cubiertos y el nombre del docente.
- Fuentes: Space Grotesk, IBM Plex Mono y JetBrains Mono cargadas desde Google Fonts (igual que las páginas existentes).
- Paleta de colores y tokens: `--navy`, `--sky`, `--pale`, `--bg`, `--card`, `--ink` definidos en `<style>` inline (igual que el patrón existente; no depende de `variables.css` para no romper si la ruta relativa cambia).
- La verificación de que la URL con typo devuelve error es parte del checklist post-deploy, no un criterio de esta historia (la configuración de errores de SWA ya existe y no se modifica para esta funcionalidad).
- Fuera de alcance: internacionalización (la guía de Java tampoco la tiene), autenticación, comentarios o interacción con backend, cambio en el comportamiento de error 404 de SWA.

### Supuestos
- El slug definitivo es `primera-clase-spring-boot`; si el profesor prefiere otro nombre se ajusta antes de crear los archivos.
- La semana asignada en `topics.js` es `week: 1` (primera semana del curso), no `week: 0` que está reservado para material previo a clases.
- No se requiere imagen Open Graph específica para esta página; se reutiliza `assets/img/og-image.png`.

---

## HU-002: Secciones de contenido técnico de Spring Boot

**Como** estudiante de FreeTech Community
**Quiero** leer en la página los conceptos técnicos de la primera clase de Spring Boot
**Para** entender los fundamentos del framework antes o después de la sesión presencial

### Criterios de aceptación

Escenario: Presencia de las seis secciones técnicas
  Dado que la página de la primera clase está abierta
  Cuando el estudiante revisa el índice de la barra de navegación
  Entonces aparecen exactamente las siguientes secciones en este orden:
    1. Arquitectura de Spring Boot
    2. Spring Initializr
    3. Estructura de un proyecto
    4. Inyección de dependencias
    5. Controladores REST
    6. Verbos HTTP

Escenario: Contenido mínimo por sección técnica
  Dado que el estudiante navega a cualquiera de las seis secciones
  Cuando lee su contenido
  Entonces encuentra al menos una descripción en prosa y un diagrama o tabla visual
  Y las secciones Spring Initializr, Inyección de dependencias y Controladores REST incluyen adicionalmente un bloque de código de ejemplo
  Y la sección Verbos HTTP incluye una tabla con al menos GET, POST, PUT, DELETE y PATCH con su semántica y código de respuesta esperado (sin bloque de código requerido)
  Y la sección Arquitectura de Spring Boot incluye un diagrama de capas (puede ser HTML/CSS con clases `.layers`, `.layer`, `.larrow` del patrón existente) sin bloque de código requerido

Escenario: Bloque de código con botón Copiar — camino feliz
  Dado que el estudiante ve un bloque de código en la sección "Controladores REST"
  Cuando hace clic en el botón "Copiar"
  Entonces el texto del bloque se copia al portapapeles
  Y el botón muestra el texto "Copiado" durante exactamente 1 600 ms
  Y transcurridos los 1 600 ms el botón regresa a su texto original "Copiar"

Escenario: Navegador sin soporte de Clipboard API
  Dado que el estudiante usa un navegador que no expone `navigator.clipboard`
  Cuando hace clic en "Copiar"
  Entonces el texto del bloque queda seleccionado visualmente mediante `getSelection().addRange()`
  Y el botón muestra el texto "Seleccionado" durante 1 600 ms y luego regresa a "Copiar"
  Y no se muestra ningún mensaje de error

### Notas
- El comportamiento del botón Copiar (incluyendo el fallback con `getSelection`) replica exactamente el patrón de `guia-basica-java/index.html`.
- El temporizador de 1 600 ms es el mismo valor del patrón existente; en los tests automáticos se usará `vi.useFakeTimers()` para avanzar el tiempo exacto.
- El contenido de cada sección (textos, ejemplos de código, tabla de verbos) lo proporciona el profesor. Las historias no prescriben el texto exacto, solo la estructura de la sección. Si el contenido no llega antes del desarrollo, el analista de código usará marcadores de posición visibles (`<!-- TODO: contenido -->`) y la historia no se cerrará hasta que el contenido real esté incorporado.
- Los ejemplos de código usarán Java 21 y Spring Boot 3.x (versión LTS vigente al momento de redacción).
- Fuera de alcance: ejecutar código en el navegador, integración con ningún IDE o herramienta externa.

### Supuestos
- Spring Initializr: el bloque de código muestra el `pom.xml` o `build.gradle` con las dependencias mínimas del curso; el profesor confirma cuáles son.
- Inyección de dependencias: el bloque de código muestra anotaciones `@Component` y `@Autowired` (o `@Bean`/constructor injection); el profesor confirma el estilo preferido.
- Controladores REST: el bloque de código muestra una clase `@RestController` con al menos un endpoint `@GetMapping`; el profesor confirma el ejemplo.
- Verbos HTTP: la tabla no requiere bloque de código; si el profesor quiere agregar ejemplos `curl` se trataría como ampliación de esta historia.

---

## HU-003: Sección de IA como asistente del curso

**Como** estudiante de FreeTech Community
**Quiero** leer en la misma página las instrucciones para usar un asistente de IA en el curso
**Para** saber cómo configurar el agente y cuáles son las reglas de uso que establece el profesor

### Criterios de aceptación

#### Parte A — Done estructural (cerrable sin contenido final del profesor)

Escenario: La sección de IA existe con estructura y marcadores de posición
  Dado que la página de la primera clase está abierta
  Cuando el estudiante llega al final del índice de la barra de navegación
  Entonces encuentra una sección con un encabezado que incluye el texto "IA" (título exacto lo define el profesor antes del merge)
  Y la sección contiene dos subsecciones identificables: una de configuración del agente y una de reglas de uso
  Y cada subsección sin contenido final muestra un marcador de posición en comentario HTML (`<!-- TODO: ... -->`) visible durante revisión de código pero no en pantalla
  Y la sección tiene un estilo visual diferenciado respecto a las técnicas (p. ej. borde de color `--accent-2`/vino o icono SVG alusivo)

Escenario: La sección de IA no mezcla contenido técnico de Spring Boot
  Dado que el estudiante lee las secciones técnicas (HU-002)
  Cuando busca referencias a herramientas de IA
  Entonces no hay mezcla de contenido de IA con el contenido técnico de Spring Boot
  Y cualquier mención a herramientas externas enlaza a la sección de IA, no duplica su contenido

#### Parte B — Done con contenido real (requiere entrega del profesor; bloquea cierre definitivo)

Escenario: Subsección de configuración del agente con contenido real
  Dado que el profesor ha entregado el contenido de configuración
  Cuando el estudiante navega a la subsección de configuración
  Entonces encuentra instrucciones paso a paso para configurar el agente de IA recomendado para proyectos Spring Boot
  Y, si el profesor lo indica, hay un bloque de código o texto copiable con el prompt o instrucción de sistema recomendada

Escenario: Subsección de reglas de uso con contenido real
  Dado que el profesor ha entregado las reglas de uso
  Cuando el estudiante navega a la subsección de reglas
  Entonces encuentra una lista de las reglas de uso del asistente de IA para el curso
  Y cada regla está redactada de forma que el estudiante puede verificar su cumplimiento (no ambigua)

### Notas
- La historia se puede cerrar en la Parte A si el contenido del profesor no llega antes del sprint; la Parte B se cierra en la iteración siguiente una vez entregado el contenido.
- Si hay bloque de código copiable en la subsección de configuración, aplica el mismo patrón de botón "Copiar" de HU-002.
- El nombre exacto del agente o herramienta de IA a recomendar lo define el profesor (supuesto registrado abajo).
- Fuera de alcance: integración real con ninguna API de IA, credenciales, ni links de afiliado.

### Supuestos
- El profesor indicará el nombre de la herramienta de IA (por ejemplo, GitHub Copilot, ChatGPT, Claude, Cursor) antes de que el analista de código redacte el contenido de la Parte B.
- El prompt o instrucción de sistema de configuración del agente lo proporciona el profesor; si no llega antes del desarrollo, se deja un marcador de posición visible en el código.
- Las reglas de uso del asistente son texto libre del profesor, no requisitos de accesibilidad ni términos legales propios del sitio.

---

## HU-004: Exportación a PDF mediante hoja de impresión del navegador

**Como** estudiante de FreeTech Community
**Quiero** exportar la presentación de la primera clase a un archivo PDF desde el navegador
**Para** conservar el material fuera de línea como mis "memorias" del curso

### Criterios de aceptación

#### Escenarios automáticos (verificables con Vitest + jsdom)

Escenario: Botón de impresión visible en la página
  Dado que el estudiante está en la página de la primera clase
  Cuando la página termina de cargar
  Entonces existe en el DOM un botón o enlace con la etiqueta "Descargar PDF" (o "Imprimir / Guardar como PDF")
  Y el elemento es visible (no tiene `display:none` ni `visibility:hidden`)

Escenario: El botón activa `window.print()`
  Dado que el estudiante hace clic en el botón de descarga como PDF
  Cuando se ejecuta el manejador del clic
  Entonces se llama a `window.print()` exactamente una vez

Escenario: El CSS de la página contiene una regla `@media print`
  Dado que el `<style>` inline de la página ha sido construido
  Cuando se inspecciona su contenido como texto
  Entonces contiene al menos una regla `@media print { … }`
  Y dentro de esa regla existe una declaración que oculta la barra `.bar` (p. ej. `display:none`)
  Y dentro de esa regla existe al menos una declaración `page-break-inside: avoid` o `break-inside: avoid`

Escenario: Navegador sin soporte de `window.print`
  Dado que `window.print` no está definido en el entorno
  Cuando el estudiante hace clic en el botón
  Entonces no se produce un error visible que rompa la página

#### Verificación manual post-build (checklist — no automatizable con Vitest+jsdom)

Los siguientes ítems se verifican manualmente en Chrome, abriendo el diálogo de impresión (Ctrl+P) con destino "Guardar como PDF":

- [ ] La barra de navegación sticky desaparece en la previsualización de impresión.
- [ ] El contenido de cada sección ocupa su propio espacio legible sin cortes de página en medio de bloques de código o tablas.
- [ ] Los colores de fondo del encabezado se imprimen (`print-color-adjust: exact`).
- [ ] No aparecen encabezados ni pies de página del navegador (el estudiante es instruido en la interfaz a desactivarlos).

### Notas
- La implementación usa exclusivamente `@media print` en el `<style>` inline de la página. No se agrega ninguna dependencia nueva (ni jsPDF, ni Puppeteer en cliente, ni nada similar).
- El PDF se genera desde el navegador del estudiante, no en el servidor. No hay ningún endpoint de backend.
- Se recomienda mostrar una nota o tooltip junto al botón indicando al usuario que desactive "Encabezados y pies de página" en el diálogo de impresión para un resultado limpio.
- Fuera de alcance: generación automática de PDF en el pipeline de CI/CD, almacenamiento del PDF en el repositorio (a diferencia de los decks de diapositivas del sitio UdeA que sí tienen PDF en `pdfs/`).

### Supuestos
- No se requiere que el PDF tenga un número de página específico ni una portada separada; el orden del PDF sigue el orden de lectura de la página.
- Si el profesor posteriormente quiere un PDF curado idéntico al de los decks de diapositivas (generado con Chrome headless), eso es una historia futura diferente.

---

## HU-005: Tarjeta de acceso en el índice del curso FreeTech Community

**Como** estudiante que visita el índice de FreeTech Community (`/freetech-community/`)
**Quiero** ver una tarjeta o enlace a la presentación de la primera clase de Spring Boot
**Para** encontrar el material desde el índice del curso sin necesitar la URL directa

### Criterios de aceptación

Escenario: Tarjeta visible en el índice del curso
  Dado que el estudiante navega a `/freetech-community/`
  Cuando la página termina de cargar
  Entonces aparece una tarjeta con el título "Primera clase de Spring Boot" y su subtítulo descriptivo
  Y la tarjeta está marcada como disponible (no bloqueada ni con estilo "próximamente")
  Y al hacer clic dirige directamente a `freetech-community/primera-clase-spring-boot/index.html`

Escenario: Entrada registrada en la fuente de datos del curso
  Dado que el archivo `src/data/topics/freetech-community.js` es la fuente única de verdad
  Cuando se agrega la nueva sesión al array exportado
  Entonces el objeto tiene al menos los campos: `week`, `slug`, `url`, `title`, `subtitle`, `available: true`
  Y el campo `url` apunta a `primera-clase-spring-boot/index.html` (ruta relativa dentro del curso)

Escenario: El script sync-topics genera el topics.js público correctamente
  Dado que `src/data/topics/freetech-community.js` incluye la nueva entrada
  Cuando se ejecuta `npm run build` (que incluye sync-topics como prebuild)
  Entonces `public/freetech-community/topics.js` contiene la entrada con `slug: "primera-clase-spring-boot"`
  Y el archivo sigue siendo válido JavaScript con `const TOPICS = [...]`

Escenario: Sesión no disponible (estado futuro)
  Dado que por algún motivo el profesor marca `available: false` en la entrada
  Cuando el estudiante visita el índice
  Entonces la tarjeta se muestra con el estilo "bloqueado" / "próximamente" según el componente WeekList existente
  Y el enlace no es navegable

### Notas
- La entrada en `src/data/topics/freetech-community.js` usa `url: 'primera-clase-spring-boot/index.html'` (igual que `guia-basica-java`) porque el destino es HTML estático, no una ruta de React.
- El componente `WeekList` ya maneja el campo `url` para abrir enlaces externos con `<a href>`. No requiere cambio en el componente.
- Fuera de alcance: cambios en el componente `CourseFilter`, en el layout del índice del curso, ni en el diseño de las tarjetas existentes.

### Supuestos
- El subtítulo de la tarjeta será algo como "Arquitectura, Spring Initializr, inyección de dependencias, controladores REST y uso de IA" pero el texto exacto lo aprueba el profesor.
- La semana de la entrada es `week: 1`; si el profesor considera que esta sesión es "material previo" se cambiaría a `week: 0`.

---

## Preguntas abiertas para el profesor (punto de aprobación)

1. **Diseño de la barra de navegación:** Se asume barra horizontal en la parte superior (igual que `guia-basica-java`). ¿Confirma este diseño o prefiere un sidebar lateral? Si es lateral, ¿en cuál lado y con qué comportamiento en móvil?

2. **Contenido de la sección de IA:** ¿Qué herramienta de IA recomienda para el curso (GitHub Copilot, ChatGPT, Claude, Cursor u otra)? ¿Tiene disponible el prompt o instrucción de sistema antes del inicio del desarrollo, o HU-003 Parte B debe cerrarse en un segundo sprint?

3. **Reglas de uso de IA:** ¿Las reglas son texto ya redactado o se crean durante el desarrollo como ejemplo? ¿Cuántas reglas aproximadamente?

4. **Semana de la sesión:** ¿Esta presentación corresponde a `week: 1` (primera semana de clases) o a `week: 0` (material previo/prerequisito)? Las dos entradas existentes en `freetech-community.js` usan actualmente `week: 0`.

5. **Contenido textual de las secciones técnicas:** ¿Los textos, ejemplos de código y tabla de verbos HTTP están listos para entregar al developer, o se desarrollan con placeholder y el profesor los revisa en revisión de PR?
