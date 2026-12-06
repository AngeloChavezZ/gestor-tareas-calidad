# gestor-tareas-calidad — Auditoría de calidad con ISO/IEC 25010 e ISO/IEC/IEEE 29119

![CI](https://github.com/AngeloChavezZ/gestor-tareas-calidad/actions/workflows/ci.yml/badge.svg)

Gestor de tareas de línea de comandos en **JavaScript (Node.js)** con creación, consulta,
actualización de estado y eliminación; persistencia en **JSON** con escritura atómica,
validación de entradas y manejo de errores. El repositorio incluye la **evaluación de
calidad** del producto: matriz ISO/IEC 25010, plan y casos de prueba según
ISO/IEC/IEEE 29119, evidencias de ejecución, métricas y dictamen.

Actividad de la Unidad 4 — *Verificación y Validación de Software*.
Autor: Angelo Jordan Chavez Zamora.

---

## 1. Requisitos previos

| Herramienta | Versión | Comprobación |
|-------------|---------|--------------|
| Node.js | 22.12 o superior (probado en 24.21.0; CI en 22 y 24) | `node -v` |
| Git | cualquiera reciente | `git --version` |

No hay dependencias de producción ni de desarrollo: **no hace falta `npm install`**.
Las pruebas usan el ejecutor nativo `node:test` y la cobertura nativa de V8.

## 2. Reproducir desde cero (3 comandos)

```bash
git clone https://github.com/AngeloChavezZ/gestor-tareas-calidad.git
cd gestor-tareas-calidad
npm test
```

Resultado esperado: `ℹ tests 11`, `ℹ pass 11`, `ℹ fail 0`.

Métrica técnica (cobertura con umbrales: líneas ≥ 85 %, ramas ≥ 75 %; falla si no se cumplen):

```bash
npm run coverage
```

## 3. Uso de la aplicación

```bash
node src/cli.js crear "Preparar informe U4" --desc "Normas ISO"
node src/cli.js listar
node src/cli.js listar --estado pendiente
node src/cli.js estado <id> en_progreso      # pendiente | en_progreso | completada
node src/cli.js ver <id>
node src/cli.js eliminar <id>
node src/cli.js ayuda
```

* Los datos se guardan en `./data/tareas.json`. Para usar otro archivo:
  `TAREAS_ARCHIVO=/ruta/tareas.json node src/cli.js listar`
  (PowerShell: `$env:TAREAS_ARCHIVO="C:\ruta\tareas.json"`).
* Códigos de salida: `0` éxito · `1` error del usuario (validación, id inexistente,
  comando desconocido) · `2` error interno o de almacenamiento.
* Si el archivo JSON está dañado, se respalda como `tareas.json.corrupto-<fecha>` y la
  aplicación continúa con una lista vacía, mostrando un aviso.

> **Uso monousuario:** la herramienta está pensada para un solo proceso a la vez; dos
> procesos que escriben simultáneamente pueden perder una actualización (riesgo residual
> RR1, ver `docs/04`).

Reglas: título obligatorio de 1 a 120 caracteres, sin saltos de línea; descripción
opcional de hasta 500 caracteres.

## 4. Estructura

```
src/
  cli.js               interfaz de línea de comandos y códigos de salida
  servicioTareas.js    reglas de negocio (CRUD + cambio de estado)
  repositorioJson.js   persistencia JSON atómica y recuperación ante corrupción
  validaciones.js      reglas de entrada
  errores.js           errores tipados con código estable
  index.js             API pública
tests/                 11 casos automatizados (CP-01 a CP-11) + apoyo.js
docs/
  01-contexto-y-matriz-calidad.md   Fase A: usuarios, riesgos, matriz ISO/IEC 25010, criterios
  02-diseno-y-arquitectura.md       Fase B: módulos, modelo de datos, decisiones
  03-plan-y-casos-de-prueba.md      Fase C: plan ISO/IEC/IEEE 29119-3 y 12 casos
  04-metricas-y-validacion.md       Fases D y E: ejecución, defectos, métricas, dictamen
  informe/                          informe PDF de seis apartados (y su fuente HTML)
evidencias/            salidas reales de cada ejecución, cobertura y pruebas manuales
.github/workflows/ci.yml  pruebas y cobertura en Node 22 y 24
```

## 5. Casos de prueba

| ID | Tipo | Qué verifica | Archivo |
|----|------|--------------|---------|
| CP-01 | Positivo | Crear tarea válida | `tests/operaciones.test.js` |
| CP-02 | Positivo | Listar, filtrar y obtener por id | `tests/operaciones.test.js` |
| CP-03 | Positivo | Actualizar estado | `tests/operaciones.test.js` |
| CP-04 | Positivo | Eliminar | `tests/operaciones.test.js` |
| CP-05 | Positivo | Persistencia entre sesiones | `tests/persistencia.test.js` |
| CP-06 | Negativo | Entradas inválidas rechazadas | `tests/validaciones.test.js` |
| CP-07 | Límite | Título 1/120/121, descripción 500/501 | `tests/validaciones.test.js` |
| CP-08 | Negativo | Estado inválido, id inexistente o vacío | `tests/validaciones.test.js` |
| CP-09 | Recuperación | Archivo JSON corrupto | `tests/recuperacion.test.js` |
| CP-10 | Positivo/negativo | CLI de extremo a extremo | `tests/cli.test.js` |
| CP-11 | Desempeño | 500 tareas en ≤ 5 s | `tests/rendimiento.test.js` |
| CP-12 | Manual | Reproducción en clon limpio | `evidencias/reproduccion-clon-limpio.txt` |

## 6. Resultado de la evaluación

| Indicador | Valor |
|-----------|-------|
| Casos aprobados (ejecución final) | 12/12 = 100 % |
| Tasa de ejecución | 12/12 = 100 % |
| Defectos encontrados / abiertos | 3 / 0 |
| Cobertura de `src/` (líneas / ramas) | 96,05 % / 89,19 % |
| **Dictamen** | **Aceptable con condiciones** (ver `docs/04-metricas-y-validacion.md`) |

## 7. Normas de referencia

* ISO/IEC 25010:2023 — *Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model*.
* ISO/IEC/IEEE 29119-2 y 29119-3:2021 — *Software testing — Test processes / Test documentation*.

Licencia MIT.
