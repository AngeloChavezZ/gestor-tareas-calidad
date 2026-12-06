#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RepositorioJson } from './repositorioJson.js';
import { ServicioTareas } from './servicioTareas.js';
import { ErrorTareas, ErrorValidacion } from './errores.js';
import { ESTADOS } from './validaciones.js';

/** Códigos de salida: 0 éxito, 1 error del usuario, 2 error interno o de almacenamiento. */
export const SALIDA = Object.freeze({ OK: 0, USUARIO: 1, INTERNO: 2 });

const AYUDA = `Uso: tareas <comando> [argumentos]

Comandos:
  crear "<título>" [--desc "<descripción>"]   Crea una tarea pendiente
  listar [--estado <estado>]                  Lista las tareas (opcionalmente filtradas)
  ver <id>                                    Muestra una tarea
  estado <id> <estado>                        Cambia el estado de una tarea
  eliminar <id>                               Elimina una tarea
  ayuda                                       Muestra esta ayuda

Estados válidos: ${ESTADOS.join(', ')}
Archivo de datos: variable TAREAS_ARCHIVO (por defecto ./data/tareas.json)`;

/** Separa argumentos posicionales de opciones `--nombre valor`. */
export function analizarArgumentos(args) {
  const posicionales = [];
  const opciones = {};
  for (let i = 0; i < args.length; i += 1) {
    if (args[i].startsWith('--')) {
      const nombre = args[i].slice(2);
      const valor = args[i + 1];
      // D-02: una opción sin valor no debe ignorarse en silencio.
      if (valor === undefined || valor.startsWith('--')) {
        throw new ErrorValidacion(`La opción --${nombre} requiere un valor.`, nombre);
      }
      opciones[nombre] = valor;
      i += 1;
    } else {
      posicionales.push(args[i]);
    }
  }
  return { posicionales, opciones };
}

function formatear(tarea) {
  const marca = { pendiente: '[ ]', en_progreso: '[~]', completada: '[x]' }[tarea.estado];
  const desc = tarea.descripcion ? ` — ${tarea.descripcion.replace(/\s+/g, ' ')}` : '';
  return `${marca} ${tarea.id}  ${tarea.titulo}${desc}`;
}

/**
 * Ejecuta un comando y devuelve el código de salida. Recibe las dependencias de
 * entrada/salida para poder probarse sin abrir procesos.
 */
export function ejecutar(args, { servicio, salida = console.log, error = console.error }) {
  const [comando, ...resto] = args;
  try {
    const { posicionales, opciones } = analizarArgumentos(resto);
    switch (comando) {
      case 'crear': {
        const tarea = servicio.crear({ titulo: posicionales[0], descripcion: opciones.desc });
        salida(`Tarea creada: ${tarea.id}`);
        break;
      }
      case 'listar': {
        const tareas = servicio.listar({ estado: opciones.estado });
        salida(tareas.length ? tareas.map(formatear).join('\n') : 'No hay tareas.');
        break;
      }
      case 'ver':
        salida(JSON.stringify(servicio.obtener(posicionales[0]), null, 2));
        break;
      case 'estado': {
        const tarea = servicio.actualizarEstado(posicionales[0], posicionales[1]);
        salida(`Tarea ${tarea.id} ahora está "${tarea.estado}".`);
        break;
      }
      case 'eliminar':
        salida(`Tarea eliminada: ${servicio.eliminar(posicionales[0]).titulo}`);
        break;
      case undefined:
      case 'ayuda':
        salida(AYUDA);
        break;
      default:
        error(`Comando desconocido: "${comando}".\n\n${AYUDA}`);
        return SALIDA.USUARIO;
    }
    return SALIDA.OK;
  } catch (e) {
    if (e instanceof ErrorTareas && e.codigo !== 'PERSISTENCIA') {
      error(`Error: ${e.message}`);
      return SALIDA.USUARIO;
    }
    error(`Error interno: ${e.message}`);
    return SALIDA.INTERNO;
  }
}

function principal() {
  const ruta = process.env.TAREAS_ARCHIVO ?? path.join(process.cwd(), 'data', 'tareas.json');
  const repositorio = new RepositorioJson(ruta, {
    alRecuperar: ({ respaldo }) =>
      console.error(`Aviso: el archivo de datos estaba dañado; se respaldó en ${respaldo}.`),
  });
  process.exitCode = ejecutar(process.argv.slice(2), { servicio: new ServicioTareas(repositorio) });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal();
}
