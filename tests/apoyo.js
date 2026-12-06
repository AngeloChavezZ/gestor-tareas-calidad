import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { RepositorioJson } from '../src/repositorioJson.js';
import { ServicioTareas } from '../src/servicioTareas.js';

/** Crea un directorio temporal aislado para un caso y devuelve la ruta del archivo de datos. */
export function archivoTemporal(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gestor-tareas-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return path.join(dir, 'tareas.json');
}

/** Reloj fijo para resultados deterministas. */
export const relojFijo = (iso = '2026-12-06T15:00:00.000Z') => () => new Date(iso);

/** Generador de ids secuencial: id-1, id-2, ... */
export function idsSecuenciales() {
  let n = 0;
  return () => `id-${(n += 1)}`;
}

export function nuevoServicio(ruta, opciones = {}) {
  const avisos = [];
  const repositorio = new RepositorioJson(ruta, { alRecuperar: (a) => avisos.push(a) });
  const servicio = new ServicioTareas(repositorio, {
    reloj: opciones.reloj ?? relojFijo(),
    generarId: opciones.generarId ?? idsSecuenciales(),
  });
  return { servicio, repositorio, avisos };
}

/** Comprueba que una función lanza un error con el código indicado. */
export const conCodigo = (codigo, campo) => (error) =>
  error.codigo === codigo && (campo === undefined || error.campo === campo);
