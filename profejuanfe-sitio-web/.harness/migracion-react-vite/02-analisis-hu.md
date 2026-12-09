# Análisis de historias de usuario — Migración profejuanfe.dev a React + Vite
# Revalidación tras ajustes del redactor-hu

## Veredicto: APROBADA

---

## Estado de los bloqueantes previos

| Bloqueante anterior | Historia | Resuelto | Evidencia |
|---|---|---|---|
| Slug de ejemplo `introduccion-a-la-programacion` inexistente en BackUp | HU-03 | Resuelto | La historia ahora usa `fundamentos-del-lenguaje-java`, slug verificado en `../BackUp/tecnicas-de-programacion/presentaciones/fundamentos-del-lenguaje-java/index.html` |
| Ruta `dist/assets/js/` sin garantía de que Vite la copie sin hash | HU-03 | Resuelto | Las notas aclaran que los assets van a `public/assets/js/` y `public/assets/css/`; Vite los copia sin modificar y quedan bajo `dist/assets/js/` con `base: '/'` |
| Parametrización del TitleBlock por curso no definida en ninguna historia | HU-06 | Resuelto | HU-06 define la estructura de `courses.js` (campos `slug`, `code`, `title`, `titleBlock: { docente, semestre?, estado }`, `repo`); los valores se copian literalmente del BackUp; los criterios de aceptación verifican las celdas Código/Docente/Semestre/Estado para UdeA y solo Docente/Estado para FreeTech |
| Nota de HU-07 señalaba `i18n.js` como fuente de cadenas (incorrecto) | HU-07 | Resuelto | La nota corregida indica explícitamente que la fuente son `../BackUp/assets/i18n/es.json` y `../BackUp/assets/i18n/en.json`, y que `i18n.js` es solo un cargador de runtime que no contiene cadenas |
| Ambigüedad sobre qué campos deben diferir entre rutas en `seo.js` | HU-09 | Resuelto | Las notas listan explícitamente los campos únicos por ruta (`title`, `ogTitle`, `ogDescription`, `canonical`, `ogUrl`) y declaran que `ogImage` puede ser compartida; los criterios de aceptación reflejan esto |
| Prueba de cobertura de `seo.js` dependía de importar `App.jsx` dinámicamente | HU-09 | Resuelto | El criterio ahora compara contra una lista fija de siete rutas, sin importar `App.jsx`; la dependencia circular queda eliminada |
| Ambigüedad en responsabilidad de `App.jsx` y dependencia bidireccional HU-09/HU-10 | HU-10 | Resuelto | Las notas de HU-04, HU-05, HU-06 y HU-10 documentan la evolución incremental de `App.jsx`; la tabla de dependencias incluye `HU-09 depende de HU-10`; HU-10 consolida las redirecciones |

---

## Resumen por historia (versión revalidada)

| ID | INVEST | Criterios | Estado | Observación |
|----|--------|-----------|--------|-------------|
| HU-01 | PASS | PASS | Aprobada | Incluye `base: '/'` en criterios y la lista completa de archivos demo a eliminar (incluyendo `src/index.css` y `public/icons.svg`). |
| HU-02 | PASS | PASS | Aprobada | TitleBlock diferenciado UdeA/FreeTech con criterios separados. Vaguedad menor en "según corresponda" para RegMarks sigue presente pero no bloquea; el BackUp es referencia definitiva. |
| HU-03 | PASS | PASS | Aprobada | Slug de ejemplo corregido y verificado. Estrategia de copia (`copy-static`, bajo demanda, no en prebuild, resultado versionado) alineada con las respuestas de negocio. |
| HU-04 | PASS | PASS | Aprobada | Tres secciones home explicitadas (Asignaturas UdeA, Repositorios del semestre, FreeTech Community). Tarjeta FreeTech con criterio propio. |
| HU-05 | PASS | PASS | Aprobada | |
| HU-06 | PASS | PASS | Aprobada | Estructura de `courses.js` definida con todos los campos necesarios para el TitleBlock. Entorno de prueba para `sync-topics.test.js` especificado (`environment: 'node'`). |
| HU-07 | PASS | PASS | Aprobada | Fuente de cadenas corregida a los JSON del BackUp. |
| HU-08 | PASS | PASS | Aprobada | Comportamiento del texto del botón diferenciado: reactivo al idioma en Home y Perfil, fijo "Compartir" en índices de curso. |
| HU-09 | PASS | PASS | Aprobada | Campos únicos/compartidos declarados. Prueba de cobertura sin dependencia de `App.jsx`. Dependencia de HU-10 en tabla. |
| HU-10 | PASS | PASS | Aprobada | Responsabilidad de `App.jsx` aclarada como consolidación final; evolución incremental documentada en notas de cada historia. |

---

## Observaciones menores remanentes (no bloqueantes)

- **HU-02 / RegMarks:** La frase "según corresponda al diseño de cada página" sigue sin especificar cuántas marcas tiene cada página. No bloquea: el BackUp es la referencia definitiva y el desarrollador puede consultarlo directamente.
- **HU-04 / courses.js y la home:** La nota menciona que `courses.js` tiene entradas para los 5 cursos con índice React, pero la home muestra 4 tarjetas UdeA más 1 FreeTech. La selección de qué tarjetas mostrar en cada sección queda implícita en el contenido del BackUp; no bloquea porque el criterio pide replicar `../BackUp/index.html` literalmente.

---

## Orden de implementación sugerido

1. HU-01 — Base técnica limpia; todo lo demás parte de aquí.
2. HU-03 — Copia de estáticos a `public/`; independiente de React, puede hacerse en paralelo con HU-02.
3. HU-02 — Layout y componentes compartidos; prerequisito visual para HU-04/05/06.
4. HU-06 — Índice de curso (define `src/data/topics/`, `src/data/courses.js` y `sync-topics.js`; los datos son prerequisito para HU-10 vía `navigationFallback`).
5. HU-04 — Home (requiere layout de HU-02 y estructura de `courses.js`).
6. HU-05 — Perfil del profesor (requiere layout de HU-02).
7. HU-10 — Rutas completas en `App.jsx`, redirecciones y `staticwebapp.config.json` (consolida HU-04/05/06).
8. HU-07 — i18n (requiere Home y Perfil renderizando para verificar cambio de textos).
9. HU-08 — ShareButton (puede hacerse en paralelo con HU-07; requiere layout de HU-02).
10. HU-09 — SEO y `generate-meta.js` (requiere rutas de HU-10 y componentes de HU-04/05/06 completos).
