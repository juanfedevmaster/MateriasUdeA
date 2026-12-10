# Análisis de historias de usuario
> Funcionalidad: Presentación "Primera clase de Spring Boot"
> Fecha de análisis inicial: 2026-12-10
> Fecha de revalidación: 2026-12-10 (v2 — historias corregidas)

---

## Veredicto: APROBADA

**0 observaciones bloqueantes** | 0 observaciones no bloqueantes | 4 preguntas de negocio pendientes para el profesor

---

## Resumen por historia

| ID | INVEST | Criterios | Estado | Observación principal |
|----|--------|-----------|--------|-----------------------|
| HU-001 | Cumple | Escenarios consistentes, cobertura de SWA incluida | APROBADA | — |
| HU-002 | Cumple | Secciones con código listadas explícitamente, temporizador fijo en 1 600 ms, fallback documentado | APROBADA | — |
| HU-003 | Cumple | Done estructural (Parte A) cerrable sin contenido del profesor; Parte B bloqueada por entrega del profesor de forma explícita | APROBADA | — |
| HU-004 | Cumple | Criterios automáticos separados de checklist manual; CSS como texto es testeable en jsdom | APROBADA | — |
| HU-005 | Cumple | Fuente de datos, sync-topics y estado bloqueado cubiertos | APROBADA | — |

---

## Estado de las observaciones del análisis anterior (v1)

### Observaciones bloqueantes

| ID | Historia | Problema original | Estado v2 |
|----|----------|-------------------|-----------|
| OBS-001 | HU-001 | Contradicción "lateral" vs "parte superior" en el diseño de la barra de navegación | RESUELTO — Escenario renombrado a "Barra de navegación horizontal superior (sticky)"; Then es consistente con `position:sticky; top:0` y referencia `.bar/.nav` del patrón existente |
| OBS-002 | HU-001 | Falta actualizar `staticwebapp.config.json` como entregable | RESUELTO — Escenario Gherkin nuevo exige la entrada `/freetech-community/primera-clase-spring-boot/*` en la lista `exclude` del `navigationFallback` |
| OBS-003 | HU-003 | Historia no cerrable ni estimable sin contenido del profesor | RESUELTO — Parte A define un done estructural verificable sin contenido; Parte B documenta la dependencia del contenido del profesor y bloquea el cierre definitivo de forma explícita |
| OBS-004 | HU-004 | Criterios de `@media print` no testables con Vitest+jsdom | RESUELTO — Escenarios separados en dos bloques: automáticos (botón visible, llamada a `window.print`, inspección del CSS como string, fallback sin error) y checklist de verificación manual post-build con procedimiento documentado |

### Observaciones no bloqueantes

| ID | Historia | Problema original | Estado v2 |
|----|----------|-------------------|-----------|
| OBS-005 | HU-002 | "cuando aplique" sin especificar qué secciones llevan código | RESUELTO — Secciones con código listadas explícitamente (Spring Initializr, Inyección de dependencias, Controladores REST); Verbos HTTP con tabla sin código requerido |
| OBS-006 | HU-002 | "aproximadamente dos segundos" no testeable con precisión | RESUELTO — Temporizador fijado en 1 600 ms exactos; notas indican `vi.useFakeTimers()` para los tests |
| OBS-007 | HU-001 | Escenario de URL con typo no es responsabilidad de esta historia | RESUELTO — Movido a checklist post-deploy; eliminado de los criterios de aceptación |
| OBS-008 | HU-002 | Fallback silencioso del botón Copiar podía confundir al usuario | RESUELTO — Fallback documentado con `getSelection().addRange()`, botón muestra "Seleccionado" 1 600 ms y regresa a "Copiar"; replica el patrón de `guia-basica-java/index.html` |

---

## Preguntas para el profesor (solo el negocio puede responderlas)

Estas preguntas no bloquean el inicio del desarrollo. Las historias incluyen mecanismos de placeholder y supuestos documentados que permiten avanzar. El profesor debe responderlas antes del cierre definitivo de cada historia.

1. **Contenido de la sección de IA (HU-003 Parte B):** ¿Qué herramienta de IA recomienda para el curso (GitHub Copilot, ChatGPT, Claude, Cursor u otra)? ¿Tiene disponible el prompt o instrucción de sistema antes del inicio del sprint, o la Parte B se cierra en la iteración siguiente?

2. **Reglas de uso de IA (HU-003 Parte B):** ¿Las reglas están ya redactadas o se crean durante el desarrollo como ejemplo? ¿Cuántas reglas aproximadamente?

3. **Semana de la sesión (HU-005):** ¿Esta presentación corresponde a `week: 1` (primera semana de clases) o a `week: 0` (material previo/prerequisito)? Las dos entradas existentes en `freetech-community.js` usan actualmente `week: 0`; la historia asume `week: 1`.

4. **Contenido textual de las secciones técnicas (HU-002):** ¿Los textos, ejemplos de código (pom.xml/build.gradle, anotaciones de inyección de dependencias, clase `@RestController`) y tabla de verbos HTTP están listos para entregar al developer, o se desarrollan con placeholder y el profesor los revisa en revisión de PR?

---

## Orden de implementación sugerido

1. **HU-005** — Entrada en `src/data/topics/freetech-community.js` y verificación de `sync-topics`. No depende de ninguna otra historia; desbloquea la navegación desde el índice del curso.

2. **HU-001** — Estructura HTML, estilos, barra de navegación, breadcrumb y actualización de `staticwebapp.config.json`. Es la base de las demás historias.

3. **HU-002** — Secciones de contenido técnico. Depende de HU-001. Puede cerrarse la estructura con placeholders si el contenido del profesor no llegó; el cierre definitivo requiere contenido real.

4. **HU-004** — Hoja `@media print` y botón "Descargar PDF". Depende de HU-001. Los tests automáticos (botón visible, `window.print`, inspección del CSS) se pueden escribir en paralelo con HU-002; la verificación manual requiere HU-002 con contenido final.

5. **HU-003** — Sección de IA. Depende de HU-001. La Parte A (done estructural) se puede implementar y cerrar inmediatamente; la Parte B espera contenido del profesor.
