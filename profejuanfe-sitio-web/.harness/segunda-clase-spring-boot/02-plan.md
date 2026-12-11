# Plan: Segunda clase de Spring Boot — DTOs, validación y excepciones

## Archivos
| Acción | Ruta | Para qué |
|---|---|---|
| Crear | `public/freetech-community/segunda-clase-spring-boot/index.html` | Página HTML estática de la sesión (CSS + JS inline, mismos estilos que la primera clase) |
| Crear | `public/freetech-community/segunda-clase-spring-boot/index.test.js` | Pruebas (string + jsdom) de HU-01..HU-04 |
| Crear | `public/freetech-community/segunda-clase-spring-boot/presentaciones/.gitkeep` | Carpeta destino del PPTX que subirá el profesor |
| Modificar | `src/data/topics/freetech-community.js` | Alta del topic en semana 1 (HU-05) |
| Crear | `src/data/topics/freetech-community.test.js` | Prueba del topic (HU-05) si no existe ya una equivalente |

## Diseño
Página autocontenida copiada de `primera-clase-spring-boot/index.html`: mismo `<style>` inline completo (paleta, header blueprint, barra sticky, `.card`, `.code`, `.layer`, `.card.ia`, `@media print`), mismo `<script>` inline (botón Copiar + `window.print`). Cambios respecto a la primera clase:

- `<head>`: `title`, `og:title`, `og:description`, `canonical`, `og:url` → segunda clase. `og:image` igual.
- Header `<h1>` → "Segunda clase de Spring Boot"; `lead`, `pills` y `docente` adaptados al tema.
- Barra `.nav`: anclas `#dtos #mapeo #validacion #excepciones #respuestas-error #ia`.
- Enlace PPTX → `presentaciones/SegundaClaseSpringBoot.pptx` (archivo aún no existe; es el patrón acordado).
- `<main>`: 5 secciones técnicas + sección IA:
  1. `#dtos` — qué es un DTO, por qué (no exponer la entidad), ejemplo `ProductoDTO` (record Java 21). Bloque `.code`.
  2. `#mapeo` — mapeo manual entidad↔DTO en el service (`toDTO`/`toEntity`). Bloque `.code`. Nota sobre MapStruct como TODO.
  3. `#validacion` — `spring-boot-starter-validation`, tabla de anotaciones (`@Valid @NotNull @NotBlank @Size @Positive`), DTO anotado + `@Valid` en el controller. Bloque `.code` + tabla.
  4. `#excepciones` — excepción de dominio `ProductoNoEncontradoException`, `@ControllerAdvice` + `@ExceptionHandler`. Bloque `.code`.
  5. `#respuestas-error` — formato JSON de error estandarizado (`ApiError`) + tabla de códigos (400, 404, 409, 500). Bloque `.code` + tabla.
  6. `#ia` (`card ia`) — dos `<h3>` (prompt para generar DTOs/validación + reglas de uso), menciona Claude, con `<!-- TODO -->`.

Cada sección técnica lleva comentarios `<!-- TODO: revisar con el profesor -->` como la primera clase. El JS inline recorre `table.stack` y `.code` igual que el original, sin cambios de lógica.

Topic nuevo en `freetech-community.js`, al final del arreglo (después de primera clase):
```js
{ week: 1, slug: 'segunda-clase-spring-boot', url: 'segunda-clase-spring-boot/index.html',
  title: 'Segunda clase de Spring Boot',
  subtitle: 'DTOs, mapeo entidad↔DTO, Bean Validation y manejo de excepciones', available: true }
```

## Pruebas por criterio
| Historia | Escenario | Archivo de prueba |
|---|---|---|
| HU-01 | title/og/canonical de la sesión | `segunda-clase-spring-boot/index.test.js` |
| HU-01 | header "JF", enlaces `../../` y `../`, h1 | idem |
| HU-01 | sticky/top:0/scroll-behavior/scroll-padding/overflow-x | idem |
| HU-01 | 6 anclas en orden en `.nav` | idem |
| HU-02 | 5 secciones con id+h2, en orden | idem |
| HU-02 | `.code` en #dtos/#mapeo/#validacion/#excepciones | idem |
| HU-02 | tabla validación con @Valid/@NotNull/@NotBlank/@Size | idem |
| HU-02 | tabla respuestas-error con 400/404/409 | idem |
| HU-02 | botón Copiar: feliz y fallback (jsdom, 1600 ms) | idem |
| HU-03 | #ia con `card ia`, `.card.ia`+`--accent-2`, 2×h3, Claude, TODO | idem |
| HU-04 | #print-btn visible, click → window.print una vez, sin error si no existe | idem |
| HU-04 | #pptx-link con download, texto y href al pptx | idem |
| HU-04 | `@media print` oculta .bar/#print-btn/#pptx-link + break/page-break/color-adjust | idem |
| HU-05 | topic week 1, slug, url, available, orden tras primera clase | `src/data/topics/freetech-community.test.js` |

## Dependencias nuevas
Ninguna.

## Riesgos y preguntas abiertas
- El archivo `SegundaClaseSpringBoot.pptx` no existe; el enlace queda apuntando a la ruta esperada (acordado con el usuario). No rompe build ni pruebas.
- `sync-topics.js` regenera `public/freetech-community/topics.js` en predev/prebuild; no se edita a mano.
- Verificación final obligatoria: `npm run build`, `npm test`, `npm run lint` en verde.
