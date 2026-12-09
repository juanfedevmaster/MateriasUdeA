# Estado — migracion-react-vite

## Bitácora

| Fecha | Etapa | Subagente | Resultado | Aprobación usuario |
|---|---|---|---|---|
| 2026-12-08 | Preparar | orquestador | Carpeta creada, `00-solicitud.md` escrito | — |
| 2026-12-08 | Aclaraciones | orquestador | Granularidad 10 HU, base instalada, BackUp oráculo | Sí |
| 2026-12-08 | Redactar HU v1 | redactor-hu | 10 HU redactadas | — |
| 2026-12-08 | Analizar HU v1 | analista-hu | REQUIERE AJUSTES (4 bloqueantes) | — |
| 2026-12-08 | Aclaraciones v2 | orquestador | Respondidas 4 preguntas de negocio | Sí |
| 2026-12-08 | Redactar HU v2 | redactor-hu | 10 HU corregidas | — |
| 2026-12-08 | Analizar HU v2 | analista-hu | APROBADO | Sí (aprobación 1) |
| 2026-12-08 | Plan técnico | analista-codigo | Plan completo, 6 preguntas abiertas | — |
| 2026-12-08 | Aclaraciones v3 | orquestador | 6 preguntas respondidas; CLAUDE.md actualizado | Sí (aprobación 2) |
| 2026-12-08 | HU-01 | desarrollador | Stack base + stubs; 1 test, build/lint/test OK | — |
| 2026-12-08 | HU-03 | desarrollador | 128 decks, 127 PDFs, guía Java y assets copiados a `public/`; 14 tests | — |
| 2026-12-08 | HU-02 | desarrollador | MainLayout + Header + Footer + BrandMark + TitleBlock + RegMarks; 36 tests | — |
| 2026-12-08 | HU-06 | desarrollador | `Course` parametrizado, `courses.js`, 5 topics, `sync-topics.js`, filtro con tildes; 65 tests | — |
| 2026-12-08 | HU-04 | desarrollador | Home (Asignaturas + Repositorios + FreeTech); 84 tests | — |
| 2026-12-08 | HU-05 | desarrollador | Perfil del profesor; 94 tests | — |
| 2026-12-08 | HU-10 | desarrollador | Rutas en `App.jsx`, redirects `index.html` (SPA + 301 SWA), `staticwebapp.config.json`; 137 tests | — |
| 2026-12-08 | HU-07 | desarrollador | i18n contexto propio, es/en, `site-lang`, LangToggle; 162 tests | — |
| 2026-12-08 | HU-08 | desarrollador | ShareButton (navigator.share + clipboard fallback); i18n solo Home/Perfil; 169 tests | — |
| 2026-12-08 | HU-09 | desarrollador | `seo.js`, `useSeo`, `generate-meta.js` postbuild; 7/7 rutas con og únicos; 182 tests | — |

## Decisiones (acumuladas)

- 10 HU implementadas en orden: HU-01, HU-03, HU-02, HU-06, HU-04, HU-05, HU-10, HU-07, HU-08, HU-09.
- Home: 3 secciones (Asignaturas 4 UdeA + Repositorios 3 GitHub + FreeTech 1).
- TitleBlock: Código, Docente, Semestre, Estado (FreeTech: Docente, Estado).
- Compartir: i18n solo Home/Perfil; fijo "Compartir" en cursos.
- `copy-static.js` idempotente, `force: false`, bajo demanda.
- `App.jsx` evolutivo + redirects `index.html` consolidados en HU-10.
- Prueba `seo.js` contra lista fija de 7 rutas.
- ESLint globals Vitest solo en override para test files.
- Footer único con prop `variant`.
- Google Fonts en `index.html`.
- CLAUDE.md actualizado: sin cifras fijas de decks.

## Resultado final

- Build: exit 0.
- Lint: exit 0.
- Tests: 182 pruebas en 20 archivos, todas pasan.
- `dist/` incluye `index.html` + 6 subcarpetas (`perfil-del-profesor/`, 4 UdeA, `freetech-community/`) con SEO único por ruta.
- `public/` con 128 decks, 127 PDFs, guía Java, assets de decks.
- `staticwebapp.config.json` con `globalHeaders` literal del BackUp + `navigationFallback` + 7 reglas 301.

## Pendientes

- Ninguno dentro del alcance.
