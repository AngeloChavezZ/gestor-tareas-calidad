# Fase B — Diseño y arquitectura

## 1. Vista de módulos

```
          ┌──────────────┐
 usuario →│   cli.js     │  analiza argumentos, muestra resultados,
          │ (presentación)│  traduce errores a códigos de salida 0/1/2
          └──────┬───────┘
                 │ usa
          ┌──────▼──────────────┐      ┌──────────────────┐
          │  servicioTareas.js  │─────▶│  validaciones.js │  reglas de entrada
          │  (reglas de negocio)│      └──────────────────┘
          └──────┬──────────────┘
                 │ cargar()/guardar()  (dependencia inyectada)
          ┌──────▼──────────────┐
          │ repositorioJson.js  │  escritura atómica + recuperación
          │   (persistencia)    │  ante archivo corrupto
          └──────┬──────────────┘
                 ▼
          data/tareas.json

 errores.js: ErrorValidacion · ErrorNoEncontrado · ErrorPersistencia (usado por todas las capas)
```

| Módulo | Responsabilidad única | Líneas |
|--------|-----------------------|--------|
| `src/cli.js` | Interfaz de línea de comandos y códigos de salida | 112 |
| `src/servicioTareas.js` | Crear, consultar, actualizar estado y eliminar | 72 |
| `src/repositorioJson.js` | Leer y escribir el archivo JSON de forma segura | 67 |
| `src/validaciones.js` | Reglas de título, descripción, estado e id | 66 |
| `src/errores.js` | Jerarquía de errores con `codigo` estable | 37 |
| `src/index.js` | API pública del paquete | 4 |

Criterio RNF-06 (modularidad): ningún módulo supera 200 líneas y la CLI no accede al
archivo: solo conoce `ServicioTareas`. **Cumple** (inspección estática).

## 2. Modelo de datos

```json
{
  "id": "b0eb4fea-2338-4f26-9a18-cc0322700cae",
  "titulo": "Estudiar ISO 25010",
  "descripcion": "capítulo 4",
  "estado": "pendiente",
  "creadaEn": "2026-12-06T15:00:00.000Z",
  "actualizadaEn": null
}
```

| Campo | Regla |
|-------|-------|
| `id` | UUID v4 generado por `crypto.randomUUID()` |
| `titulo` | Obligatorio, texto, 1–120 caracteres tras `trim()` |
| `descripcion` | Opcional, texto, 0–500 caracteres tras `trim()` |
| `estado` | `pendiente` (inicial), `en_progreso` o `completada` |
| `creadaEn` / `actualizadaEn` | Fechas ISO 8601; `actualizadaEn` se fija al cambiar el estado |

## 3. Decisiones de diseño orientadas a la calidad

| Decisión | Atributo ISO/IEC 25010 | Motivo |
|----------|------------------------|--------|
| Escritura en archivo temporal + `rename` | Fiabilidad – tolerancia a fallos | Un corte a mitad de escritura no deja el JSON a medias |
| Respaldo `.corrupto-<fecha>` y continuar con lista vacía | Fiabilidad – recuperabilidad | El usuario no pierde el archivo dañado y puede seguir trabajando |
| Validación centralizada con errores tipados | Adecuación funcional – corrección | Ningún dato inválido llega al archivo; las pruebas verifican `codigo` y no textos |
| Inyección de dependencias (repositorio, reloj, generador de id) | Mantenibilidad – capacidad de prueba | Pruebas deterministas con archivos temporales y fechas fijas |
| `ejecutar(args, {servicio, salida, error})` separado de `process` | Mantenibilidad – capacidad de prueba | La CLI se prueba en proceso y también como proceso hijo |
| Sin dependencias de producción; pruebas con `node:test` | Mantenibilidad / reproducibilidad | `npm test` funciona sin `npm install` y sin vulnerabilidades de terceros |

## 4. Manejo de errores

| Situación | Error | Código de salida CLI |
|-----------|-------|----------------------|
| Título vacío, demasiado largo, estado inválido, id vacío | `ErrorValidacion` (`VALIDACION`) | 1 |
| Id inexistente | `ErrorNoEncontrado` (`NO_ENCONTRADO`) | 1 |
| Comando desconocido | — | 1 |
| Archivo ilegible o imposible de guardar | `ErrorPersistencia` (`PERSISTENCIA`) | 2 |
| Error inesperado | `Error` | 2 |
| Archivo JSON corrupto | Se recupera (aviso por `stderr`) | 0 |

## 5. Limitaciones conocidas del diseño

* Sin control de concurrencia: dos procesos que escriben a la vez pueden pisarse
  (último en escribir gana). Aceptable para uso monousuario; documentado como riesgo residual.
* Cada operación lee y reescribe el archivo completo: O(n) por operación.
* La recuperación descarta el contenido dañado de la sesión (queda respaldado, no reparado).
