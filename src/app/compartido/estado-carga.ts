import { Observable, catchError, map, of, startWith } from 'rxjs';
import { mensajeDeError } from '../auth/mensajes';

// Estado de algo que se trae de Firestore: mientras llega, si llegó o si falló.
// Así la plantilla puede mostrar el esqueleto, el error o los datos.
// En el error va el motivo real (sin permiso, sin conexión...) para no adivinar.
export type Carga<T> =
  | { estado: 'cargando' }
  | { estado: 'listo'; datos: T }
  | { estado: 'error'; mensaje: string };

export const CARGANDO = { estado: 'cargando' } as const;

// Operador de RxJS: envuelve cada valor en { estado: 'listo', datos }
// y convierte un error en { estado: 'error' } para que la página no se rompa.
export function conEstado<T>() {
  return (fuente: Observable<T>): Observable<Carga<T>> =>
    fuente.pipe(
      map((datos): Carga<T> => ({ estado: 'listo', datos })),
      startWith<Carga<T>>(CARGANDO),
      // El motivo se le muestra a la persona en la página; no hace falta imprimirlo en la consola
      catchError((error: unknown) => of<Carga<T>>({ estado: 'error', mensaje: mensajeDeError(error) })),
    );
}
