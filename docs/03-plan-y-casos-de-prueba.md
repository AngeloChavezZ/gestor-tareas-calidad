# Fase C — Plan de pruebas y especificación de casos

Estructura basada en ISO/IEC/IEEE 29119-3 (Plan de pruebas y Especificación de
casos de prueba), adaptada al tamaño del proyecto.

## 1. Plan de pruebas

| Elemento | Contenido |
|----------|-----------|
| **Identificador** | PP-GT-01 v1.0 |
| **Objetivo** | Obtener evidencia objetiva para decidir si el gestor de tareas v1.0 cumple los criterios CA-1 a CA-9 (`docs/01`) y puede entregarse. |
| **Elementos de prueba** | `src/` del commit evaluado: servicio, validaciones, repositorio JSON y CLI. |
| **Alcance — incluido** | Las cuatro operaciones básicas, validación de entradas y valores límite, persistencia, recuperación ante archivo corrupto, CLI de extremo a extremo, rendimiento con 500 tareas, reproducibilidad del README. |
| **Alcance — excluido** | Concurrencia entre procesos, seguridad (no hay autenticación), otros sistemas operativos además del de referencia y CI, accesibilidad, internacionalización. |
| **Niveles y tipos** | Unitario y de integración (servicio + archivo real), sistema/extremo a extremo (CLI como proceso hijo), no funcional (rendimiento), manual (reproducción en clon limpio). |
| **Técnicas de diseño** | Partición de equivalencia, análisis de valores límite, inyección de fallos (archivo corrupto), pruebas basadas en riesgos (R1–R6). |
| **Ambiente** | Windows 11, Node.js 24.21.0, npm 11.19.0, ejecutor `node:test` con cobertura nativa V8; cada caso usa un directorio temporal propio (`os.tmpdir()`), por lo que los casos son independientes y repetibles. CI opcional en GitHub Actions (Ubuntu, Node 22 y 24). |
| **Datos de prueba** | Generados en cada caso (títulos de 1, 120 y 121 caracteres; descripción de 500 y 501; JSON truncado; objeto en lugar de arreglo). Reloj y generador de id inyectados donde se necesitan valores deterministas. |
| **Riesgos del proyecto de prueba** | (a) Tiempo de rendimiento dependiente del equipo → se fija equipo de referencia y umbral holgado; (b) un mismo autor diseña y prueba (sesgo de confirmación) → criterios fijados antes de probar y casos negativos explícitos; (c) diferencias de sistema de archivos Windows/Linux → CI en Linux. |
| **Responsables** | Angelo Chavez: diseño, automatización, ejecución y análisis. Docente: revisión del dictamen. (Proyecto individual: los roles de *tester* y desarrollador recaen en la misma persona, lo que se declara como limitación.) |
| **Criterio de entrada** | Código compila/importa sin errores; `docs/01` con criterios de aceptación registrado en git. |
| **Criterio de suspensión** | Un defecto crítico que impida ejecutar el resto de casos. **Reanudación**: tras corregirlo y reejecutar el caso afectado. |
| **Criterio de salida** | 100 % de casos planificados ejecutados, defectos registrados con severidad y reejecución de los corregidos. |
| **Entregables** | Este plan, casos automatizados en `tests/`, evidencias en `evidencias/`, registro de defectos y métricas (`docs/04`), dictamen. |
| **Comandos** | `npm test` (casos automatizados), `npm run coverage` (métrica técnica con umbrales). |

## 2. Especificación de casos de prueba

Tipos: **P** = positivo, **N** = negativo, **L** = valor límite, **R** = recuperación, **D** = desempeño.
Resumen: 12 casos (5 positivos, 4 negativos/límite, 1 de recuperación, 1 de desempeño, 1 manual de
reproducibilidad); **11 automatizados** y 1 manual.

| ID | Tipo | Requisito | Precondición | Pasos / datos | Resultado esperado | Automatizado en |
|----|------|-----------|--------------|---------------|--------------------|-----------------|
| CP-01 | P | RF-01 | Archivo inexistente | Crear `{titulo:"  Preparar informe  ", descripcion:"Unidad 4"}` | Tarea con id, título recortado, estado `pendiente`, `creadaEn` ISO; guardada en el archivo | `tests/operaciones.test.js` |
| CP-02 | P | RF-02 | 3 tareas, una `completada` | `listar()`, `listar({estado:"completada"})`, `obtener(id)` | 3 tareas; filtro devuelve 1; `obtener` devuelve la tarea exacta | `tests/operaciones.test.js` |
| CP-03 | P | RF-03 | 1 tarea `pendiente` | `actualizarEstado(id,"en_progreso")` y luego `"completada"` | Estado final `completada`; `actualizadaEn` con la fecha del reloj | `tests/operaciones.test.js` |
| CP-04 | P | RF-04 | 2 tareas | `eliminar(id1)` | Devuelve la eliminada; `obtener(id1)` lanza `NO_ENCONTRADO`; la otra sigue | `tests/operaciones.test.js` |
| CP-05 | P | RNF-01 | — | Crear 2 tareas con una instancia; abrir **otra** instancia sobre el mismo archivo | Las 2 tareas se recuperan iguales; no quedan `*.tmp` | `tests/persistencia.test.js` |
| CP-06 | N | RF-05 | 1 tarea guardada | Crear con título `""`, `"   "`, `undefined`, `42`; descripción `{}` | `ErrorValidacion` en cada caso; archivo idéntico al inicial | `tests/validaciones.test.js` |
| CP-07 | L | RF-05 | — | Título de 1, 120 y 121 caracteres; descripción de 500 y 501 | 1, 120 y 500 se aceptan; 121 y 501 se rechazan con campo correcto | `tests/validaciones.test.js` |
| CP-08 | N | RF-03/05 | 1 tarea | `actualizarEstado(id,"terminada")`, `actualizarEstado("no-existe","completada")`, `eliminar("")`, `listar({estado:"x"})` | `VALIDACION`, `NO_ENCONTRADO`, `VALIDACION`, `VALIDACION`; datos sin cambios | `tests/validaciones.test.js` |
| CP-09 | R | RNF-02 | Archivo con `{"id": "a", "titulo":` (truncado) y otro con `{}` | Abrir el servicio, listar y crear una tarea nueva | Lista vacía, aviso con ruta del respaldo, respaldo con el contenido original, nueva tarea guardada | `tests/recuperacion.test.js` |
| CP-10 | P/N | RNF-03 | Archivo temporal vía `TAREAS_ARCHIVO` | Proceso hijo: `crear`, `listar`, `estado`, `ver`, `eliminar`, `estado <id> terminada`, `ver inexistente`, comando `volar` | Salida 0 en operaciones válidas, 1 en errores de usuario; `stderr` sin trazas (`at ...`) | `tests/cli.test.js` |
| CP-11 | D | RNF-04 | Archivo vacío | Crear 500 tareas y listarlas | 500 tareas listadas en ≤ 5 000 ms | `tests/rendimiento.test.js` |
| CP-12 | P (manual) | RNF-07 | Equipo con Node ≥ 22 y git | `git clone …`, `cd …`, `npm test` | Pruebas en verde con 3 comandos, sin `npm install` | Manual — `evidencias/reproduccion-clon-limpio.txt` |

## 3. Trazabilidad requisito → caso

| Requisito | Casos | Atributo |
|-----------|-------|----------|
| RF-01 Crear | CP-01, CP-07, CP-10 | Adecuación funcional |
| RF-02 Consultar | CP-02, CP-10 | Adecuación funcional |
| RF-03 Actualizar estado | CP-03, CP-08, CP-10 | Adecuación funcional |
| RF-04 Eliminar | CP-04, CP-10 | Adecuación funcional |
| RF-05 Validación | CP-06, CP-07, CP-08 | Adecuación funcional |
| RNF-01 Persistencia | CP-05 | Fiabilidad |
| RNF-02 Recuperación | CP-09 | Fiabilidad |
| RNF-03 CLI y errores | CP-10 | Adecuación funcional – pertinencia |
| RNF-04 Rendimiento | CP-11 | Eficiencia de desempeño |
| RNF-05 Cobertura | `npm run coverage` | Mantenibilidad |
| RNF-07 README | CP-12 | Mantenibilidad |
