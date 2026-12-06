import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { archivoTemporal } from './apoyo.js';

const CLI = fileURLToPath(new URL('../src/cli.js', import.meta.url));

function tareas(ruta, ...args) {
  const r = spawnSync(process.execPath, [CLI, ...args], {
    env: { ...process.env, TAREAS_ARCHIVO: ruta },
    encoding: 'utf8',
  });
  return { codigo: r.status, salida: r.stdout.trim(), error: r.stderr.trim() };
}

test('CP-10 [P/N] CLI de extremo a extremo: códigos de salida y mensajes sin trazas', (t) => {
  const ruta = archivoTemporal(t);

  // Flujo válido completo
  const creada = tareas(ruta, 'crear', 'Entregar tarea U4', '--desc', 'VVS');
  assert.equal(creada.codigo, 0);
  const id = creada.salida.match(/Tarea creada: (\S+)/)[1];

  const listado = tareas(ruta, 'listar');
  assert.equal(listado.codigo, 0);
  assert.match(listado.salida, /\[ \] .* Entregar tarea U4 — VVS/);

  assert.equal(tareas(ruta, 'estado', id, 'completada').codigo, 0);
  assert.match(tareas(ruta, 'listar', '--estado', 'completada').salida, /\[x\]/);
  assert.equal(JSON.parse(tareas(ruta, 'ver', id).salida).estado, 'completada');
  assert.equal(tareas(ruta, 'ayuda').codigo, 0);

  // Errores de usuario → código 1, mensaje claro y sin stack trace
  for (const args of [
    ['estado', id, 'terminada'],
    ['ver', 'inexistente'],
    ['crear', '   '],
    ['volar'],
    ['listar', '--estado'], // regresión D-02
    ['crear', 'Con desc vacía', '--desc'], // regresión D-02
  ]) {
    const r = tareas(ruta, ...args);
    assert.equal(r.codigo, 1, `"${args.join(' ')}" debe salir con 1`);
    assert.match(r.error, /Error|desconocido/);
    assert.equal(r.salida, '', 'un error no debe producir salida normal');
    assert.doesNotMatch(r.error, /\n\s+at /, 'no debe mostrar la traza interna');
  }

  const borrada = tareas(ruta, 'eliminar', id);
  assert.equal(borrada.codigo, 0);
  assert.equal(tareas(ruta, 'listar').salida, 'No hay tareas.');
});
