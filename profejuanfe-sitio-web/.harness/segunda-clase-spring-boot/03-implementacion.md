# Implementación: Segunda clase de Spring Boot

## Historias implementadas
HU-01 (estructura/metadatos/nav), HU-02 (5 secciones técnicas), HU-03 (sección IA), HU-04 (botón PDF + enlace PPTX + @media print), HU-05 (topic en semana 1). Todas con pruebas.

## Archivos creados
- `public/freetech-community/segunda-clase-spring-boot/index.html`
- `public/freetech-community/segunda-clase-spring-boot/index.test.js`
- `public/freetech-community/segunda-clase-spring-boot/presentaciones/.gitkeep`
- `src/data/topics/freetech-community.test.js`

## Archivos modificados
- `src/data/topics/freetech-community.js` (alta del topic)

## Build y pruebas
- Pruebas nuevas: 65/65 ✓. Lint: ✓. Build: ✓ (postbuild genera meta, 7 archivos).
- Suite completa: 472/473 ✓. 1 fallo preexistente y ajeno: `scripts/copy-static.test.js` (separador `\` vs `/` en Windows); archivo no modificado.

## Desviaciones y pendientes
- Ninguna desviación del plan.
- Pendiente del profesor: subir `presentaciones/SegundaClaseSpringBoot.pptx` (el enlace ya apunta a esa ruta, acordado) y revisar los `<!-- TODO -->` de contenido.
