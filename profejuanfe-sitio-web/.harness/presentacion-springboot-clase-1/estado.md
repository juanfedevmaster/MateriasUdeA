# Bitácora — presentacion-springboot-clase-1

| Fecha | Etapa | Subagente | Resultado | Aprobación usuario |
|---|---|---|---|---|
| 2026-12-10 | Preparación | orquestador | Carpeta creada, 00-solicitud.md y estado.md escritos | — |
| 2026-12-10 | Redactar HU | redactor-hu | 5 historias (HU-001..005) en 01-historias.md | — |
| 2026-12-10 | Analizar HU (ciclo 1) | analista-hu | REQUIERE AJUSTES: 4 bloqueantes, 4 no bloqueantes | — |
| 2026-12-10 | Corregir HU (ciclo 1) | redactor-hu | Observaciones aplicadas en 01-historias.md | — |
| 2026-12-10 | Analizar HU (ciclo 2) | analista-hu | APROBADA: 4 bloqueantes resueltas | APROBADO (Aprobación 1) |
| 2026-12-10 | Plan técnico | analista-codigo | 03-plan-tecnico.md: 2 crear + 2 modificar | APROBADO (Aprobación 2) |
| 2026-12-10 | Implementación | desarrollador | 04-implementacion.md. Build OK, Lint OK, Pruebas 336/337 (1 fallo preexistente ajeno) | — |
| 2026-12-10 | Incremento: enlace descarga PPTX | desarrollador | Enlace a `presentaciones/PrimeraClaseSpringBoot.pptx` junto al botón PDF, oculto en print + 4 pruebas. Build OK, Lint OK, Pruebas 344/345 (mismo fallo preexistente) | Solicitado por el usuario 2026-12-10 |

## Decisiones y notas
- Nueva presentación "Primera clase de Spring Boot" bajo `freetech-community/`, página estática en public/ (patrón `guia-basica-java`).
- PDF: print stylesheet + botón `window.print()`, sin dependencias nuevas.
- Descarga PPTX: enlace `<a download>` a `presentaciones/PrimeraClaseSpringBoot.pptx`, mismo estilo del botón PDF, oculto en `@media print`.

## Respuestas del profesor (Aprobación 1)
1. IA: **Claude**; solo estructura básica de prompt (se arma en clase).
2. Reglas de uso de IA: de **ejemplo**.
3. Semana: **week: 1**.
4. Contenido técnico: **placeholders**; ejemplos de **tienda de productos online**.

## Defaults aprobados (Aprobación 2)
- Maven + Java 21 + Spring Boot 3.x, Spring Web. Inyección por constructor. `ProductoController` con GET/POST/PUT/DELETE. og y subtítulo placeholder. HU-003 Parte B en iteración siguiente.

## Resultado final
- Archivos creados: `public/freetech-community/primera-clase-spring-boot/index.html`, `…/index.test.js`.
- Archivos modificados: `src/data/topics/freetech-community.js`, `public/staticwebapp.config.json`, `public/staticwebapp.test.js`, `src/pages/Course.test.jsx`, y (incremento) `index.html` + `index.test.js` con el enlace PPTX.
- Build OK · Lint OK · Pruebas 344/345 (1 fallo PREEXISTENTE y ajeno: `scripts/copy-static.test.js > walk`, separador de ruta en Windows).

## Pendientes para el profesor
- HU-003 Parte B: entregar prompt final de Claude y reglas de uso definitivas (reemplazar TODOs en `#ia`).
- Revisar contenido técnico de las 6 secciones (TODOs): versión de Spring Boot en pom.xml, si se agrega JPA en clase 1, formas de inyección a mostrar.
- Checklist manual PDF (HU-004): Chrome → Ctrl+P → Guardar como PDF (barra oculta, sin cortes en código/tablas, fondo del header impreso).
