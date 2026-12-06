import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { archivoTemporal, nuevoServicio } from './apoyo.js';

const ESCENARIOS = [
  ['JSON truncado', '[{"id": "a", "titulo":'],
  ['JSON válido que no es un arreglo', '{}'],
];

test('CP-09 [R] recuperación ante archivo corrupto (JSON truncado y no-arreglo)', (t) => {
  for (const [escenario, contenidoDanado] of ESCENARIOS) {
    const ruta = archivoTemporal(t);
    fs.writeFileSync(ruta, contenidoDanado, 'utf8');
    const { servicio, avisos } = nuevoServicio(ruta);

    // 1. No se interrumpe: arranca con lista vacía y avisa.
    assert.deepEqual(servicio.listar(), [], escenario);
    assert.equal(avisos.length, 1, escenario);

    // 2. El contenido dañado queda respaldado sin modificar.
    const respaldo = avisos[0].respaldo;
    assert.match(path.basename(respaldo), /^tareas\.json\.corrupto-/, escenario);
    assert.equal(fs.readFileSync(respaldo, 'utf8'), contenidoDanado, escenario);

    // 3. Se puede seguir trabajando y lo nuevo se guarda bien.
    const nueva = servicio.crear({ titulo: 'Después de recuperar' });
    assert.deepEqual(JSON.parse(fs.readFileSync(ruta, 'utf8')), [nueva], escenario);
    assert.equal(avisos.length, 1, `${escenario}: la recuperación ocurre una sola vez`);
  }
});
