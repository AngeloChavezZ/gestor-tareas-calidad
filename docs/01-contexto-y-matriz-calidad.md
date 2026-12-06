# Fase A — Contexto, matriz de calidad y criterios de aceptación

> Documento elaborado **antes** de ejecutar cualquier prueba. Los criterios de
> aceptación aquí fijados no se modifican después de conocer los resultados
> (ver historial de commits: este archivo se registra antes que `tests/`).

## 1. Producto evaluado

**Gestor de tareas CLI** en JavaScript (Node.js ≥ 22, ES Modules, sin dependencias
de producción) con cuatro operaciones básicas:

| Operación | Comando CLI | Función de servicio |
|-----------|-------------|---------------------|
| Crear | `crear "<título>" [--desc "<texto>"]` | `ServicioTareas.crear()` |
| Consultar | `listar [--estado <e>]`, `ver <id>` | `listar()`, `obtener()` |
| Actualizar estado | `estado <id> <pendiente\|en_progreso\|completada>` | `actualizarEstado()` |
| Eliminar | `eliminar <id>` | `eliminar()` |

Persistencia en un archivo JSON (`data/tareas.json` o la ruta de `TAREAS_ARCHIVO`),
validación de entradas y manejo de errores tipados.

## 2. Usuarios

| Usuario | Necesidad principal | Uso esperado |
|---------|--------------------|--------------|
| U1. Estudiante / profesional individual | Registrar y seguir sus pendientes sin perder información | Uso diario desde la terminal |
| U2. Líder de equipo pequeño | Consultar el estado de las tareas y filtrarlas | Consultas y cambios de estado |
| U3. Desarrollador que mantiene la herramienta | Entender, modificar y probar el código con rapidez | Lectura del código, ejecución de pruebas |

## 3. Funciones y riesgos del producto

| ID | Riesgo | Impacto | Prob. | Nivel | Tratamiento en pruebas |
|----|--------|---------|-------|-------|------------------------|
| R1 | Pérdida o corrupción del archivo de datos (corte durante la escritura, edición manual) | Alto | Media | **Alto** | CP-05, CP-09 (escritura atómica y recuperación) |
| R2 | Aceptar datos inválidos (título vacío, estado inexistente) y guardar registros inconsistentes | Alto | Media | **Alto** | CP-06, CP-07, CP-08 |
| R3 | Operación básica incorrecta (crear, consultar, actualizar, eliminar) | Alto | Baja | Medio | CP-01 a CP-04, CP-10 |
| R4 | Mensajes de error poco claros o fallos no controlados (stack trace al usuario) | Medio | Media | Medio | CP-10 (códigos de salida y mensajes) |
| R5 | Degradación del tiempo de respuesta con muchas tareas | Medio | Baja | Bajo | CP-11 |
| R6 | Instrucciones de instalación no reproducibles | Medio | Media | Medio | CP-12 (manual, clon limpio) |

## 4. Atributos seleccionados de ISO/IEC 25010

Se usa la edición **ISO/IEC 25010:2023** (entre paréntesis el nombre de la edición 2011
cuando cambió). Se seleccionan cuatro características (mínimo exigido: tres):

| Característica | Subcaracterística(s) | Justificación (riesgo que mitiga) |
|----------------|----------------------|-----------------------------------|
| **Adecuación funcional** | Completitud funcional, corrección funcional | R2, R3: las cuatro operaciones deben existir y producir resultados correctos |
| **Fiabilidad** | Tolerancia a fallos, recuperabilidad | R1: los datos del usuario son el activo principal |
| **Mantenibilidad** | Modularidad, capacidad de prueba (*testabilidad*) | R6 y usuario U3: el producto debe poder verificarse y modificarse |
| **Eficiencia de desempeño** | Comportamiento temporal | R5: la respuesta debe mantenerse aceptable al crecer el archivo |

Características **excluidas** y motivo: *Compatibilidad* (no hay interoperación con
otros sistemas), *Seguridad* (herramienta local monousuario sin autenticación; la
integridad de datos se trata en Fiabilidad/Adecuación), *Capacidad de interacción*
(usabilidad) y *Flexibilidad* (portabilidad) se observan solo de forma indirecta en
CP-10 y CP-12, sin métrica propia.

## 5. Matriz de calidad y trazabilidad

Necesidad → atributo → requisito → métrica/criterio → método de prueba → evidencia → decisión.
La columna **Decisión** se completa en la Fase D (ver `docs/04-metricas-y-validacion.md`).

| Necesidad | Atributo ISO/IEC 25010 | Requisito | Métrica / criterio de aceptación | Método de prueba | Evidencia | Decisión |
|-----------|------------------------|-----------|----------------------------------|------------------|-----------|----------|
| N1. Registrar pendientes | Adecuación funcional – completitud | RF-01 Crear tarea con título (1–120 car.) y descripción opcional (≤ 500) | Operaciones básicas cubiertas por ≥ 1 caso aprobado = **100 %** | Caja negra, partición de equivalencia (CP-01) | `evidencias/ejecucion-*.txt` | Pendiente |
| N2. Ver mis tareas | Adecuación funcional – corrección | RF-02 Listar, filtrar por estado y consultar por id | Resultado obtenido = esperado en el **100 %** de aserciones | Caja negra (CP-02) | idem | Pendiente |
| N3. Seguir el avance | Adecuación funcional – corrección | RF-03 Cambiar estado entre `pendiente`, `en_progreso`, `completada` | Estado y fecha de actualización correctos en **100 %** de casos | Caja negra (CP-03) | idem | Pendiente |
| N4. Depurar la lista | Adecuación funcional – completitud | RF-04 Eliminar tarea por id | Tarea eliminada no consultable; resto intacto | Caja negra (CP-04) | idem | Pendiente |
| N5. No perder datos | Fiabilidad – recuperabilidad | RNF-01 Persistencia JSON entre sesiones con escritura atómica | **0** tareas perdidas tras reiniciar; sin archivos temporales residuales | Integración con archivo real (CP-05) | idem | Pendiente |
| N6. Datos consistentes | Adecuación funcional – corrección | RF-05 Rechazar entradas inválidas con error tipado | **100 %** de entradas inválidas rechazadas; archivo sin cambios | Partición de equivalencia + valores límite (CP-06, CP-07, CP-08) | idem | Pendiente |
| N7. Seguir trabajando ante fallos | Fiabilidad – tolerancia a fallos | RNF-02 Ante JSON corrupto: respaldar el archivo y continuar con lista vacía | Proceso no se interrumpe; respaldo `.corrupto-*` creado en **100 %** de los intentos | Inyección de fallos (CP-09) | idem | Pendiente |
| N8. Mensajes claros | Adecuación funcional – pertinencia | RNF-03 CLI con códigos de salida 0/1/2 y mensaje sin traza interna | Código de salida esperado en **100 %** de comandos probados | Extremo a extremo con proceso hijo (CP-10) | idem | Pendiente |
| N9. Respuesta ágil | Eficiencia de desempeño – comportamiento temporal | RNF-04 Crear 500 tareas y listarlas | Tiempo total **≤ 5 s** en equipo de referencia | Prueba de rendimiento automatizada (CP-11) | idem | Pendiente |
| N10. Código verificable | Mantenibilidad – capacidad de prueba | RNF-05 Cobertura de pruebas automatizadas en `src/` | Líneas **≥ 85 %** y ramas **≥ 75 %** | Medición con `node --experimental-test-coverage` | `evidencias/cobertura.txt` | Pendiente |
| N11. Código modificable | Mantenibilidad – modularidad | RNF-06 Separación en módulos con responsabilidad única | Ningún módulo de `src/` > 200 líneas; la CLI no accede al archivo directamente | Revisión estática (inspección) | `docs/02-diseno-y-arquitectura.md` | Pendiente |
| N12. Instalar y probar sin ayuda | Mantenibilidad – capacidad de prueba | RNF-07 README reproducible | Clon limpio → pruebas en verde con **≤ 3 comandos** | Prueba manual guiada (CP-12) | `evidencias/reproduccion-clon-limpio.txt` | Pendiente |

## 6. Criterios de aceptación (fijados antes de probar)

> Los umbrales son **didácticos**, propuestos por la actividad y por el equipo; no
> son exigencias de las normas ISO/IEC 25010 ni ISO/IEC/IEEE 29119.

| ID | Criterio | Umbral | Tipo |
|----|----------|--------|------|
| CA-1 | Operaciones básicas (crear, consultar, actualizar estado, eliminar) cubiertas por casos aprobados | 100 % | **Obligatorio** |
| CA-2 | Defectos de severidad crítica o alta abiertos | 0 | **Obligatorio** |
| CA-3 | Casos aprobados / casos ejecutados (en la ejecución final) | ≥ 80 % | **Obligatorio** |
| CA-4 | Tasa de ejecución (ejecutados / planificados) | 100 % | Complementario |
| CA-5 | Entradas inválidas rechazadas sin modificar el archivo | 100 % | Complementario |
| CA-6 | Recuperación ante archivo corrupto con respaldo | Sí | Complementario |
| CA-7 | Cobertura de `src/` (líneas / ramas) | ≥ 85 % / ≥ 75 % | Complementario |
| CA-8 | Crear y listar 500 tareas | ≤ 5 s | Complementario |
| CA-9 | README reproducible en clon limpio | ≤ 3 comandos | Complementario |

### Regla de decisión para el dictamen

* **Aceptable**: se cumplen todos los criterios CA-1 a CA-9.
* **Aceptable con condiciones**: se cumplen CA-1, CA-2 y CA-3, pero falla algún
  criterio complementario o quedan riesgos residuales que requieren acciones con
  responsable y plazo.
* **Requiere correcciones**: falla cualquiera de CA-1, CA-2 o CA-3.

### Escala de severidad de defectos

| Severidad | Definición |
|-----------|------------|
| Crítica | Pérdida o corrupción de datos, o caída del proceso sin control |
| Alta | Una operación básica produce un resultado incorrecto sin alternativa |
| Media | Validación o mensaje incorrecto con alternativa disponible |
| Baja | Defecto cosmético o de documentación |
