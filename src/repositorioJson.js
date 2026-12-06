import fs from 'node:fs';
import path from 'node:path';
import { ErrorPersistencia } from './errores.js';

/**
 * Persistencia de tareas en un archivo JSON.
 *
 * - Escritura atómica: se escribe un archivo temporal y luego se renombra, de modo
 *   que un corte durante la escritura no deja el archivo principal a medias.
 * - Recuperación: si el archivo existe pero no es JSON válido (o no es un arreglo),
 *   se renombra a `<archivo>.corrupto-<marca>` y se continúa con una lista vacía,
 *   avisando mediante el callback `alRecuperar`.
 */
export class RepositorioJson {
  constructor(ruta, { alRecuperar = () => {} } = {}) {
    if (!ruta) throw new ErrorPersistencia('Debe indicarse la ruta del archivo de datos.');
    this.ruta = path.resolve(ruta);
    this.alRecuperar = alRecuperar;
  }

  cargar() {
    let contenido;
    try {
      contenido = fs.readFileSync(this.ruta, 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw new ErrorPersistencia(`No se pudo leer ${this.ruta}: ${error.message}`, error);
    }

    if (contenido.trim() === '') return [];

    try {
      const datos = JSON.parse(contenido);
      if (!Array.isArray(datos)) throw new Error('el contenido no es un arreglo de tareas');
      return datos;
    } catch (error) {
      return this.#recuperar(error);
    }
  }

  guardar(tareas) {
    const temporal = `${this.ruta}.${process.pid}.tmp`;
    try {
      fs.mkdirSync(path.dirname(this.ruta), { recursive: true });
      fs.writeFileSync(temporal, `${JSON.stringify(tareas, null, 2)}\n`, 'utf8');
      fs.renameSync(temporal, this.ruta);
    } catch (error) {
      fs.rmSync(temporal, { force: true });
      throw new ErrorPersistencia(`No se pudo guardar ${this.ruta}: ${error.message}`, error);
    }
  }

  #recuperar(causa) {
    const marca = new Date().toISOString().replace(/[:.]/g, '-');
    const respaldo = `${this.ruta}.corrupto-${marca}`;
    try {
      fs.renameSync(this.ruta, respaldo);
    } catch (error) {
      throw new ErrorPersistencia(
        `El archivo ${this.ruta} está dañado y no se pudo respaldar: ${error.message}`,
        error,
      );
    }
    this.alRecuperar({ respaldo, causa: causa.message });
    return [];
  }
}
