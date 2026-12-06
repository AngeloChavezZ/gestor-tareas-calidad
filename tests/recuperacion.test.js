import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { archivoTemporal, nuevoServicio } from './apoyo.js';

for (const [descripcion, contenidoDanado] of [
  ['JSON truncado', '[{"id": "a", "titulo":'],
  ['JSON válido que no es un arreglo', '{}'],
]) {
  test(`CP-09 [R] recuperación ante archivo corrupto (${descripcion})`, (t) => {
    const ruta = archivoTemporal(t);
    fs.writeFileSync(ruta, contenidoDanado, 'utf8');
    const { servicio, avisos } = nuevoServicio(ruta);

    // 1. No se interrumpe: arranca con lista vacía y avisa.
    assert.deepEqual(servicio.listar(), []);
    assert.equal(avisos.length, 1);

    // 2. El contenido dañado queda respaldado sin modificar.
    const respaldo = avisos[0].respaldo;
    assert.match(path.basename(respaldo), /^tareas\.json\.corrupto-/);
    assert.equal(fs.readFileSync(respaldo, 'utf8'), contenidoDanado);

    // 3. Se puede seguir trabajando y lo nuevo se guarda bien.
    const nueva = servicio.crear({ titulo: 'Después de recuperar' });
    assert.deepEqual(JSON.parse(fs.readFileSync(ruta, 'utf8')), [nueva]);
    assert.equal(avisos.length, 1, 'la recuperación ocurre una sola vez');
  });
}
