import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { archivoTemporal, nuevoServicio, relojFijo, conCodigo } from './apoyo.js';

test('CP-01 [P] crear una tarea válida la guarda como pendiente con título recortado', (t) => {
  const ruta = archivoTemporal(t);
  const { servicio } = nuevoServicio(ruta);

  const tarea = servicio.crear({ titulo: '  Preparar informe  ', descripcion: 'Unidad 4' });

  assert.deepEqual(tarea, {
    id: 'id-1',
    titulo: 'Preparar informe',
    descripcion: 'Unidad 4',
    estado: 'pendiente',
    creadaEn: '2026-12-06T15:00:00.000Z',
    actualizadaEn: null,
  });
  const enArchivo = JSON.parse(fs.readFileSync(ruta, 'utf8'));
  assert.deepEqual(enArchivo, [tarea]);
});

test('CP-02 [P] consultar: listar todas, filtrar por estado y obtener por id', (t) => {
  const { servicio } = nuevoServicio(archivoTemporal(t));
  servicio.crear({ titulo: 'A' });
  const b = servicio.crear({ titulo: 'B' });
  servicio.crear({ titulo: 'C' });
  servicio.actualizarEstado(b.id, 'completada');

  assert.equal(servicio.listar().length, 3);
  assert.deepEqual(
    servicio.listar({ estado: 'completada' }).map((x) => x.titulo),
    ['B'],
  );
  assert.deepEqual(
    servicio.listar({ estado: 'pendiente' }).map((x) => x.titulo),
    ['A', 'C'],
  );
  assert.equal(servicio.obtener(b.id).titulo, 'B');
});

test('CP-03 [P] actualizar estado pendiente → en_progreso → completada registra la fecha', (t) => {
  const ruta = archivoTemporal(t);
  const { servicio: creador } = nuevoServicio(ruta);
  const { id } = creador.crear({ titulo: 'Revisar matriz' });
  const { servicio } = nuevoServicio(ruta, { reloj: relojFijo('2026-12-07T10:30:00.000Z') });

  assert.equal(servicio.actualizarEstado(id, 'en_progreso').estado, 'en_progreso');
  const final = servicio.actualizarEstado(id, 'completada');

  assert.equal(final.estado, 'completada');
  assert.equal(final.actualizadaEn, '2026-12-07T10:30:00.000Z');
  assert.equal(servicio.obtener(id).estado, 'completada');
});

test('CP-04 [P] eliminar una tarea la quita sin afectar a las demás', (t) => {
  const { servicio } = nuevoServicio(archivoTemporal(t));
  const uno = servicio.crear({ titulo: 'Borrar' });
  const dos = servicio.crear({ titulo: 'Conservar' });

  const eliminada = servicio.eliminar(uno.id);

  assert.equal(eliminada.titulo, 'Borrar');
  assert.throws(() => servicio.obtener(uno.id), conCodigo('NO_ENCONTRADO'));
  assert.deepEqual(servicio.listar(), [dos]);
});
