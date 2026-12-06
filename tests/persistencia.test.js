import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { archivoTemporal, nuevoServicio } from './apoyo.js';

test('CP-05 [P] las tareas persisten entre sesiones y no quedan archivos temporales', (t) => {
  const ruta = archivoTemporal(t);
  const { servicio: sesion1 } = nuevoServicio(ruta);
  const a = sesion1.crear({ titulo: 'Persistir A' });
  const b = sesion1.crear({ titulo: 'Persistir B', descripcion: 'con descripción' });

  // Nueva instancia = simula cerrar y volver a abrir la aplicación.
  const { servicio: sesion2 } = nuevoServicio(ruta);

  assert.deepEqual(sesion2.listar(), [a, b]);
  const residuos = fs.readdirSync(path.dirname(ruta)).filter((f) => f.endsWith('.tmp'));
  assert.deepEqual(residuos, []);
});
