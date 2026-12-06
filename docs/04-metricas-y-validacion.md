# Fases D y E — Ejecución, métricas, riesgos residuales y dictamen

Ambiente: Windows 11, Node.js 24.21.0, npm 11.19.0. Todas las salidas están en `evidencias/`.

## 1. Registro de ejecuciones

| Ejec. | Commit evaluado | Qué se ejecutó | Resultado | Evidencia |
|-------|-----------------|----------------|-----------|-----------|
| E1 | `2552d86` | `npm test` (11 casos automatizados) | **0 de 11 ejecutados**: el script pasaba un directorio a `node --test` → defecto **D-01**. Se aplica el criterio de suspensión del plan | `ejecucion-1.txt` |
| E2 | `234bf85` | `npm test` tras corregir D-01 + cobertura | 11/11 aprobados; líneas 95,89 %, ramas 88,73 % | `ejecucion-2.txt` |
| E2-X | `234bf85` | Sesión exploratoria de la CLI (≈ 20 min, 11 comandos) | Hallazgos **D-02** y **D-03**; fallo de escritura bien controlado | `exploratoria-cli.txt` |
| E3 | `src` de `4382f1f` + pruebas de `b1a9a76` | Pruebas de regresión añadidas antes de corregir | 9/11 aprobados (CP-06 y CP-10 fallan, confirmando D-02 y D-03) | `regresion-antes-de-corregir.txt` |
| E4 | `23b268b` | Reejecución completa + cobertura | **11/11** aprobados; líneas 96,05 %, ramas 89,19 % | `ejecucion-3-reejecucion.txt`, `cobertura.txt` |
| E5 | `2b75fe7` | CP-12 manual: clon limpio **desde GitHub** → `npm test` | Aprobado con 3 comandos, sin `npm install` | `reproduccion-clon-limpio.txt` |
| E6 | `2b75fe7` | Workflow de CI en GitHub Actions (Ubuntu, Node 22 y 24), run 47718433460 | Pruebas y cobertura en verde en ambas versiones | `ci-github-actions.txt` |

## 2. Registro de defectos

| ID | Detectado en | Descripción | Severidad | Causa raíz | Corrección | Reejecución | Estado |
|----|--------------|-------------|-----------|------------|------------|-------------|--------|
| D-01 | E1 | `npm test` no ejecutaba ningún caso: `node --test tests/` interpreta la carpeta como módulo | **Alta** (bloquea toda la verificación y el README) | Suposición no verificada sobre el ejecutor | Patrón `"tests/**/*.test.js"` en `test` y `coverage` (`234bf85`) | E2: 11/11 | Cerrado |
| D-02 | E2-X | `listar --estado` (sin valor) lista **todo** en silencio; `crear "X" --desc` se acepta sin descripción | **Media** (resultado engañoso; alternativa: escribir el valor) | El análisis de argumentos no validaba opciones incompletas; ningún caso diseñado cubría esa partición | `ErrorValidacion` "La opción --x requiere un valor" (`23b268b`) | E3 falla → E4 pasa (CP-10) | Cerrado |
| D-03 | E2-X | Un título con salto de línea se guarda y el listado muestra una tarea en dos líneas | **Media** (salida ambigua para personas y scripts) | Regla de título sin restricción de caracteres de control | Se rechazan caracteres de control en el título; la descripción se muestra en una línea (`23b268b`) | E3 falla → E4 pasa (CP-06) | Cerrado |

## 3. Métricas

### 3.1 Métricas de proceso de prueba (ejecución final E4 + E5)

| Métrica | Fórmula | Valor | Criterio | ¿Cumple? |
|---------|---------|-------|----------|----------|
| Porcentaje de casos aprobados | aprobados / ejecutados | 12 / 12 = **100 %** | ≥ 80 % (CA-3) | Sí |
| Tasa de ejecución | ejecutados / planificados | 12 / 12 = **100 %** | 100 % (CA-4) | Sí |
| Grado de automatización | automatizados / total | 11 / 12 = **91,7 %** | ≥ 5 casos | Sí |
| Cobertura de operaciones básicas | operaciones con caso aprobado / 4 | 4 / 4 = **100 %** | 100 % (CA-1) | Sí |
| Defectos abiertos por severidad | — | Crítica **0** · Alta **0** · Media **0** · Baja **0** | 0 críticos/altos (CA-2) | Sí |
| Defectos encontrados / corregidos | — | 3 / 3 (1 Alta, 2 Media) | — | — |
| Densidad de defectos | defectos / KLOC (328 líneas no vacías de `src/`) | 3 / 0,328 ≈ **9,1 def/KLOC** | informativa | — |
| Evolución del % aprobado | E1 → E2 → E3 → E4 | 0 % → 100 % → 81,8 % → 100 % | — | — |

### 3.2 Métrica técnica verificable

`npm run coverage` (cobertura nativa V8; el comando **falla** si no se alcanzan los umbrales):

| Archivo | Líneas | Ramas | Funciones | Líneas sin cubrir |
|---------|--------|-------|-----------|-------------------|
| cli.js | 97,32 % | 66,67 % | 80,00 % | 96-98 (error interno) |
| errores.js | 91,89 % | 100 % | 75,00 % | 34-36 (`ErrorPersistencia`) |
| repositorioJson.js | 88,06 % | 73,33 % | 80,00 % | 48-50, 59-63 (fallo al guardar / al respaldar) |
| servicioTareas.js | 100 % | 100 % | 100 % | — |
| validaciones.js | 100 % | 100 % | 100 % | — |
| **Total** | **96,05 %** | **89,19 %** | **89,66 %** | CA-7 (≥ 85 % / ≥ 75 %): **cumple** |

Comportamiento temporal (CP-11): 500 creaciones + listado en **1 373 ms** (2,75 ms por
operación) frente a un límite de 5 000 ms → **cumple CA-8** con margen de 3,6×.

### 3.3 Interpretación y limitaciones

* **100 % de aprobados no significa ausencia de defectos.** Los 11 casos diseñados pasaron
  en E2 y, aun así, la exploración encontró dos defectos (D-02, D-03) en particiones que
  el diseño no contempló (opciones de CLI sin valor, caracteres de control). El indicador
  mide la conformidad con *los casos escritos*, no la calidad total.
* **La cobertura es alta pero desigual.** Los caminos no cubiertos son justo los de fallo
  de almacenamiento (`ErrorPersistencia`), es decir, el riesgo R1, el más alto. Ese
  comportamiento solo se verificó manualmente una vez (archivo de solo lectura en E2-X).
  Cobertura de líneas tampoco prueba la calidad de las aserciones (no se midió con
  pruebas de mutación).
* **El rendimiento se midió en un solo equipo** y con una carga pequeña. Como cada operación
  reescribe el archivo completo, el costo crece linealmente con el número de tareas; el
  umbral de 5 s es didáctico.
* **Falta de independencia:** la misma persona desarrolló y probó, lo que introduce sesgo
  de confirmación. Se mitigó fijando criterios antes de probar (commit `1527c17`) y con una
  sesión exploratoria, pero no se elimina.
* **Plataforma:** la evidencia local es de Windows y la de Linux proviene del CI (Node 22 y 24,
  run 47718433460). macOS no se probó.
* CP-12 se repitió clonando desde GitHub (E5); el resultado coincide con el clon local inicial.

## 4. Riesgos residuales

| ID | Riesgo | Prob. | Impacto | Nivel | Tratamiento propuesto |
|----|--------|-------|---------|-------|-----------------------|
| RR1 | Dos procesos escriben a la vez → se pierde la última actualización (sin bloqueo) | Media | Alto | **Alto** | Condición C2 + mejora M1 |
| RR2 | Fallos de escritura/respaldo (disco lleno, permisos) sin prueba automatizada | Baja | Alto | Medio | Mejora M2 |
| RR3 | La recuperación descarta el contenido dañado para la sesión; el usuario debe reparar a mano el respaldo | Baja | Medio | Bajo | Documentado en README |
| RR4 | Degradación lineal con miles de tareas | Baja | Medio | Bajo | Monitorear; índice o almacenamiento incremental si se supera 10 000 tareas |
| RR5 | Comportamiento en macOS no observado (Linux verificado en CI) | Baja | Bajo | Bajo | Agregar `macos-latest` a la matriz de CI |

## 5. Matriz de calidad — decisión por requisito

| Requisito | Atributo | Criterio | Resultado obtenido | Evidencia | Decisión |
|-----------|----------|----------|--------------------|-----------|----------|
| RF-01 Crear | Adecuación – completitud | Caso aprobado | CP-01, CP-07, CP-10 aprobados | E4 | **Cumple** |
| RF-02 Consultar | Adecuación – corrección | 100 % aserciones | CP-02, CP-10 aprobados | E4 | **Cumple** |
| RF-03 Actualizar estado | Adecuación – corrección | 100 % | CP-03, CP-08 aprobados | E4 | **Cumple** |
| RF-04 Eliminar | Adecuación – completitud | Caso aprobado | CP-04, CP-10 aprobados | E4 | **Cumple** |
| RF-05 Validación | Adecuación – corrección | 100 % inválidas rechazadas, archivo intacto | CP-06/07/08 aprobados tras corregir D-03 | E3 → E4 | **Cumple** (tras corrección) |
| RNF-01 Persistencia | Fiabilidad – recuperabilidad | 0 pérdidas, sin `.tmp` | CP-05 aprobado | E4 | **Cumple** |
| RNF-02 Recuperación | Fiabilidad – tolerancia a fallos | Respaldo + continuidad | CP-09 aprobado (2 escenarios) | E4 | **Cumple** |
| RNF-03 CLI | Adecuación – pertinencia | Códigos 0/1 correctos 100 % | CP-10 aprobado tras corregir D-02 | E3 → E4 | **Cumple** (tras corrección) |
| RNF-04 Rendimiento | Eficiencia – comportamiento temporal | ≤ 5 s | 1,37 s | E4 | **Cumple** |
| RNF-05 Cobertura | Mantenibilidad – capacidad de prueba | ≥ 85 % / ≥ 75 % | 96,05 % / 89,19 % | `cobertura.txt` | **Cumple** (con RR2) |
| RNF-06 Modularidad | Mantenibilidad – modularidad | Módulos ≤ 200 líneas; CLI sin acceso a archivo | Máx. 112 líneas; CLI solo usa el servicio | `docs/02` | **Cumple** |
| RNF-07 README | Mantenibilidad – capacidad de prueba | ≤ 3 comandos | 3 comandos desde GitHub | E5 | **Cumple** |

## 6. Dictamen

**ACEPTABLE CON CONDICIONES.**

Fundamento:

1. Se cumplen los tres criterios obligatorios: 100 % de operaciones básicas cubiertas
   (CA-1), 0 defectos críticos o altos abiertos (CA-2) y 100 % de casos aprobados, por
   encima del 80 % (CA-3).
2. También se cumplen los criterios complementarios CA-4 a CA-9 (ejecución 100 %,
   validación, recuperación, cobertura 96,05 %/89,19 %, 1,37 s para 500 tareas,
   README en 3 comandos).
3. Sin embargo, la regla de decisión clasifica como *con condiciones* el caso en que
   **quedan riesgos residuales que requieren acciones**: RR1 (pérdida de actualizaciones
   por concurrencia) es de nivel **alto** y no está mitigado en el código, y RR2 deja sin
   prueba automatizada el camino de fallo del riesgo más importante (R1). Por eso no se
   emite «aceptable» a secas.

Condiciones para la entrega:

| ID | Condición | Responsable | Plazo |
|----|-----------|-------------|-------|
| C1 | Publicar el repositorio, confirmar el workflow de CI en verde (Node 22 y 24 en Linux) y repetir CP-12 desde GitHub | Angelo Chavez | Cumplida (run 47718433460 y E5) |
| C2 | Declarar en el README que la herramienta es de uso monousuario/un proceso a la vez hasta implementar M1 | Angelo Chavez | Antes de la entrega (hecho) |

## 7. Mejoras priorizadas

| Prioridad | Mejora | Riesgo que reduce | Atributo ISO/IEC 25010 | Indicador de éxito |
|-----------|--------|-------------------|------------------------|--------------------|
| **1 (Alta)** | Bloqueo de archivo (archivo `.lock` con reintentos) o comprobación de versión antes de guardar, para impedir actualizaciones perdidas | RR1 | Fiabilidad – tolerancia a fallos | Nuevo caso con 2 procesos concurrentes: 0 actualizaciones perdidas en 100 repeticiones |
| **2 (Media)** | Automatizar los fallos de almacenamiento inyectando errores (ruta que es un directorio, archivo de solo lectura, `fs` simulado) | RR2 | Fiabilidad / Mantenibilidad – capacidad de prueba | Ramas de `repositorioJson.js` y `cli.js` ≥ 90 %; `ErrorPersistencia` cubierto |
| **3 (Media)** | Ampliar el diseño de casos con la partición de argumentos de la CLI y medir la fuerza de las pruebas con pruebas de mutación (p. ej. Stryker) | Defectos tipo D-02/D-03 no detectados por los casos | Mantenibilidad – capacidad de prueba | Puntuación de mutación ≥ 80 % |
