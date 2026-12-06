import { randomUUID } from 'node:crypto';
import { ErrorNoEncontrado } from './errores.js';
import {
  validarTitulo,
  validarDescripcion,
  validarEstado,
  validarId,
} from './validaciones.js';

/**
 * Reglas de negocio del gestor de tareas. No conoce el formato del archivo ni la
 * consola: recibe un repositorio con `cargar()` / `guardar()` (inyección de
 * dependencias), lo que permite probarlo con archivos temporales.
 */
export class ServicioTareas {
  constructor(repositorio, { reloj = () => new Date(), generarId = randomUUID } = {}) {
    this.repositorio = repositorio;
    this.reloj = reloj;
    this.generarId = generarId;
  }

  crear({ titulo, descripcion } = {}) {
    const tarea = {
      id: this.generarId(),
      titulo: validarTitulo(titulo),
      descripcion: validarDescripcion(descripcion),
      estado: 'pendiente',
      creadaEn: this.reloj().toISOString(),
      actualizadaEn: null,
    };
    const tareas = this.repositorio.cargar();
    tareas.push(tarea);
    this.repositorio.guardar(tareas);
    return { ...tarea };
  }

  listar({ estado } = {}) {
    const tareas = this.repositorio.cargar();
    if (estado === undefined) return tareas;
    validarEstado(estado);
    return tareas.filter((t) => t.estado === estado);
  }

  obtener(id) {
    const buscado = validarId(id);
    const tarea = this.repositorio.cargar().find((t) => t.id === buscado);
    if (!tarea) throw new ErrorNoEncontrado(buscado);
    return tarea;
  }

  actualizarEstado(id, estado) {
    const buscado = validarId(id);
    validarEstado(estado);
    const tareas = this.repositorio.cargar();
    const tarea = tareas.find((t) => t.id === buscado);
    if (!tarea) throw new ErrorNoEncontrado(buscado);
    tarea.estado = estado;
    tarea.actualizadaEn = this.reloj().toISOString();
    this.repositorio.guardar(tareas);
    return { ...tarea };
  }

  eliminar(id) {
    const buscado = validarId(id);
    const tareas = this.repositorio.cargar();
    const indice = tareas.findIndex((t) => t.id === buscado);
    if (indice === -1) throw new ErrorNoEncontrado(buscado);
    const [eliminada] = tareas.splice(indice, 1);
    this.repositorio.guardar(tareas);
    return eliminada;
  }
}
