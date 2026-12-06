import { ErrorValidacion } from './errores.js';

export const ESTADOS = Object.freeze(['pendiente', 'en_progreso', 'completada']);
export const TITULO_MAX = 120;
export const DESCRIPCION_MAX = 500;

/**
 * Valida y normaliza el título: obligatorio, texto, 1..TITULO_MAX caracteres
 * después de quitar espacios en los extremos.
 */
export function validarTitulo(titulo) {
  if (typeof titulo !== 'string') {
    throw new ErrorValidacion('El título es obligatorio y debe ser texto.', 'titulo');
  }
  const limpio = titulo.trim();
  if (limpio.length === 0) {
    throw new ErrorValidacion('El título no puede estar vacío.', 'titulo');
  }
  // D-03: saltos de línea o caracteres de control rompen el listado de una línea por tarea.
  if (/\p{Cc}/u.test(limpio)) {
    throw new ErrorValidacion(
      'El título no puede contener saltos de línea ni caracteres de control.',
      'titulo',
    );
  }
  if (limpio.length > TITULO_MAX) {
    throw new ErrorValidacion(
      `El título admite como máximo ${TITULO_MAX} caracteres (recibidos ${limpio.length}).`,
      'titulo',
    );
  }
  return limpio;
}

/** Descripción opcional: si se envía debe ser texto de hasta DESCRIPCION_MAX caracteres. */
export function validarDescripcion(descripcion) {
  if (descripcion === undefined || descripcion === null) return '';
  if (typeof descripcion !== 'string') {
    throw new ErrorValidacion('La descripción debe ser texto.', 'descripcion');
  }
  const limpia = descripcion.trim();
  if (limpia.length > DESCRIPCION_MAX) {
    throw new ErrorValidacion(
      `La descripción admite como máximo ${DESCRIPCION_MAX} caracteres (recibidos ${limpia.length}).`,
      'descripcion',
    );
  }
  return limpia;
}

export function validarEstado(estado) {
  if (!ESTADOS.includes(estado)) {
    throw new ErrorValidacion(
      `Estado "${estado}" no válido. Use uno de: ${ESTADOS.join(', ')}.`,
      'estado',
    );
  }
  return estado;
}

export function validarId(id) {
  if (typeof id !== 'string' || id.trim().length === 0) {
    throw new ErrorValidacion('El id de la tarea es obligatorio.', 'id');
  }
  return id.trim();
}
