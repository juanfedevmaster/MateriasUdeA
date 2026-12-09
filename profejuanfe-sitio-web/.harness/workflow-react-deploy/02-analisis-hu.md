# Analisis de historias de usuario

## Veredicto: APROBADA

## Resumen por historia

| ID | INVEST | Criterios | Estado | Observacion principal |
|----|--------|-----------|--------|-----------------------|
| HU-001 | Cumple | Verificables, camino de error cubierto | Aprobada | Supuesto sobre submodulos contradice el checkout actual; es menor. |
| HU-002 | Cumple | Tres escenarios, bordes cubiertos | Aprobada | El escenario de `staticwebapp.config.json` es redundante pero no bloquea. |
| HU-003 | Cumple | Verificables contra el YAML | Aprobada | Sin problemas. |
| HU-004 | Cumple | Tres escenarios, positivo y negativo | Aprobada | Sin problemas. |

---

## Observaciones (mejoras menores, no bloqueantes)

**HU-001: Supuesto sobre submodulos contradice el workflow actual.**
El supuesto dice "el repositorio no usa submódulos que requieran configuracion adicional de checkout". Sin embargo, el workflow actual ya tiene `submodules: true` en `actions/checkout@v3`. El proyecto React vive en un subdirectorio del mismo repo (no es submodulo), pero la instruccion `submodules: true` sugiere que otra parte del repositorio si los usa o los uso en el pasado. El desarrollador debera decidir conscientemente si mantiene `submodules: true` o lo elimina. Que el supuesto diga lo contrario puede generar confusion. Correccion sugerida: cambiar el supuesto a "si el workflow conserva `submodules: true`, el checkout no necesita ajuste adicional para el proyecto React".

**HU-001: La historia no menciona `npm run lint`.**
La solicitud no pide lint en CI y la historia tampoco lo incluye, pero el CLAUDE.md lo lista como comando relevante. Es una omision aceptable si es intencional, pero conviene confirmarlo. No bloquea.

**HU-002: El escenario de `staticwebapp.config.json` le pertenece al build, no al deploy.**
La propia nota de la historia lo reconoce ("Verificarlo es responsabilidad del step de build, no del deploy"). Incluirlo como criterio de HU-002 crea ambiguedad sobre quien lo valida. Sugerencia: moverlo a HU-001 como escenario "El build produce los artefactos esperados" o eliminarlo de ambas y dejarlo como nota. No bloquea porque la nota aclara la intencion.

**HU-002: El escenario de los HTML con Open Graph asume que `generate-meta.js` y `seo.js` estan implementados.**
El script `postbuild` esta registrado en `package.json` y el archivo `scripts/generate-meta.js` debe existir en el repo. Si la migracion React aun no tiene ese script implementado, el criterio fallara en CI aunque el workflow sea correcto. Esto es un riesgo de dependencia de codigo de aplicacion, no del workflow. No bloquea la historia de CI/CD, pero debe registrarse como prerequisito externo.

**HU-003 y HU-004: No se menciona la version de la accion `Azure/static-web-apps-deploy@v1`.**
El workflow actual usa `@v1`. Las historias lo referencian asi. Si Azure depreca `@v1`, el workflow fallara silenciosamente. Es una decision de implementacion aceptable por ahora; solo se recomienda fijar el SHA o revisar periodicamente.

---

## Preguntas para el usuario

- ¿Se debe conservar `submodules: true` en el `actions/checkout` del workflow actualizado, o puede eliminarse dado que el proyecto React no es un submodulo?
- ¿Se quiere agregar `npm run lint` como paso de CI en HU-001, o se decide explicitamente omitirlo para esta iteracion?
- ¿Los scripts `scripts/generate-meta.js` y `src/data/seo.js` ya existen y estan implementados en la rama `feature/reactjs-migration`? Si no, el criterio de los HTML con Open Graph (HU-002) fallara en el primer pipeline aunque el workflow sea correcto.

---

## Orden de implementacion sugerido

1. **HU-003** (conservar secreto y triggers): es la base estructural del YAML; no depende de nada y bloquea todo lo demas si se rompe la autenticacion.
2. **HU-001** (compilar y probar): agrega los pasos de Node antes del deploy; depende de que el YAML base del punto anterior sea correcto.
3. **HU-002** (publicar solo `dist/`): modifica los parametros de `Azure/static-web-apps-deploy`; depende de que el build de HU-001 produzca `dist/`.
4. **HU-004** (conservar job de cierre de PRs): no tiene dependencias funcionales con las otras historias; puede implementarse en paralelo con cualquiera de las anteriores, pero conviene validarlo al final para confirmar que el YAML completo es sintacticamente valido.
