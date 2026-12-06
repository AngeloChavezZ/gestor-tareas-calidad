/**
 * Errores tipados del dominio. Cada error lleva un `codigo` estable que la CLI
 * traduce a un código de salida y que las pruebas pueden verificar sin depender
 * del texto del mensaje.
 */

export class ErrorTareas extends Error {
  constructor(mensaje, codigo) {
    super(mensaje);
    this.name = this.constructor.name;
    this.codigo = codigo;
  }
}

/** Entrada del usuario que no cumple las reglas (título, estado, id...). */
export class ErrorValidacion extends ErrorTareas {
  constructor(mensaje, campo) {
    super(mensaje, 'VALIDACION');
    this.campo = campo;
  }
}

/** Se pidió una tarea que no existe. */
export class ErrorNoEncontrado extends ErrorTareas {
  constructor(id) {
    super(`No existe una tarea con id "${id}".`, 'NO_ENCONTRADO');
    this.id = id;
  }
}

/** Fallo de lectura/escritura del almacenamiento que no se pudo recuperar. */
export class ErrorPersistencia extends ErrorTareas {
  constructor(mensaje, causa) {
    super(mensaje, 'PERSISTENCIA');
    this.cause = causa;
  }
}
