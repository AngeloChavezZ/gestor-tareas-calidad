import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { archivoTemporal, nuevoServicio, conCodigo } from './apoyo.js';

test('CP-06 [N] entradas inválidas se rechazan y el archivo no cambia', (t) => {
  const ruta = archivoTemporal(t);
  const { servicio } = nuevoServicio(ruta);
  servicio.crear({ titulo: 'Existente' });
  const antes = fs.readFileSync(ruta, 'utf8');

  // 'Línea1\nLínea2': prueba de regresión del defecto D-03
  for (const titulo of ['', '   ', undefined, 42, null, 'Línea1\nLínea2']) {
    assert.throws(
      () => servicio.crear({ titulo }),
      conCodigo('VALIDACION', 'titulo'),
      `debería rechazar título ${JSON.stringify(titulo)}`,
    );
  }
  assert.throws(
    () => servicio.crear({ titulo: 'Válido', descripcion: {} }),
    conCodigo('VALIDACION', 'descripcion'),
  );
  assert.throws(() => servicio.crear(), conCodigo('VALIDACION', 'titulo'));

  assert.equal(fs.readFileSync(ruta, 'utf8'), antes);
});

test('CP-07 [L] valores límite de título (1/120/121) y descripción (500/501)', (t) => {
  const { servicio } = nuevoServicio(archivoTemporal(t));

  assert.equal(servicio.crear({ titulo: 'x' }).titulo, 'x');
  assert.equal(servicio.crear({ titulo: 'a'.repeat(120) }).titulo.length, 120);
  assert.throws(() => servicio.crear({ titulo: 'a'.repeat(121) }), conCodigo('VALIDACION', 'titulo'));

  const conDesc = servicio.crear({ titulo: 'Límite', descripcion: 'd'.repeat(500) });
  assert.equal(conDesc.descripcion.length, 500);
  assert.throws(
    () => servicio.crear({ titulo: 'Límite', descripcion: 'd'.repeat(501) }),
    conCodigo('VALIDACION', 'descripcion'),
  );

  assert.equal(servicio.listar().length, 3);
});

test('CP-08 [N] estado inválido, id inexistente o vacío y filtro inválido', (t) => {
  const ruta = archivoTemporal(t);
  const { servicio } = nuevoServicio(ruta);
  const { id } = servicio.crear({ titulo: 'Única' });
  const antes = fs.readFileSync(ruta, 'utf8');

  assert.throws(() => servicio.actualizarEstado(id, 'terminada'), conCodigo('VALIDACION', 'estado'));
  assert.throws(() => servicio.actualizarEstado('no-existe', 'completada'), conCodigo('NO_ENCONTRADO'));
  assert.throws(() => servicio.eliminar(''), conCodigo('VALIDACION', 'id'));
  assert.throws(() => servicio.eliminar('no-existe'), conCodigo('NO_ENCONTRADO'));
  assert.throws(() => servicio.obtener(undefined), conCodigo('VALIDACION', 'id'));
  assert.throws(() => servicio.listar({ estado: 'x' }), conCodigo('VALIDACION', 'estado'));

  assert.equal(fs.readFileSync(ruta, 'utf8'), antes);
  assert.equal(servicio.obtener(id).estado, 'pendiente');
});
