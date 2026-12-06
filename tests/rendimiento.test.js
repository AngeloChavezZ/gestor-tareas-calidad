import { test } from 'node:test';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { archivoTemporal, nuevoServicio } from './apoyo.js';

const N = 500;
const LIMITE_MS = 5000; // criterio CA-8 fijado en docs/01

test(`CP-11 [D] crear y listar ${N} tareas en ≤ ${LIMITE_MS} ms`, (t) => {
  const { servicio } = nuevoServicio(archivoTemporal(t));

  const inicio = performance.now();
  for (let i = 1; i <= N; i += 1) servicio.crear({ titulo: `Tarea ${i}` });
  const total = servicio.listar().length;
  const ms = performance.now() - inicio;

  t.diagnostic(`tiempo medido: ${ms.toFixed(0)} ms (${(ms / N).toFixed(2)} ms por creación)`);
  assert.equal(total, N);
  assert.ok(ms <= LIMITE_MS, `tardó ${ms.toFixed(0)} ms (límite ${LIMITE_MS} ms)`);
});
