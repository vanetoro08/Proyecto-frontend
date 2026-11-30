import { Observable, catchError, map, of, startWith } from 'rxjs';

// Estado de algo que se trae de Firestore: mientras llega, si llegó o si falló.
// Así la plantilla puede mostrar el esqueleto, el error o los datos.
export type Carga<T> = { estado: 'cargando' } | { estado: 'listo'; datos: T } | { estado: 'error' };

export const CARGANDO = { estado: 'cargando' } as const;

// Operador de RxJS: envuelve cada valor en { estado: 'listo', datos }
// y convierte un error en { estado: 'error' } para que la página no se rompa.
export function conEstado<T>() {
  return (fuente: Observable<T>): Observable<Carga<T>> =>
    fuente.pipe(
      map((datos): Carga<T> => ({ estado: 'listo', datos })),
      startWith<Carga<T>>(CARGANDO),
      catchError((error: unknown) => {
        console.error(error);
        return of<Carga<T>>({ estado: 'error' });
      }),
    );
}
