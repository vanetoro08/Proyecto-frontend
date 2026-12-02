import { DestroyRef, Service, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { fromEvent, merge, startWith, switchMap, throttleTime, timer } from 'rxjs';
import { Avisos } from '../compartido/avisos';
import { Sesion } from './sesion';

// Minutos sin mover el mouse, tocar o escribir antes de cerrar la sesión
const MINUTOS_LIMITE = 30;

// Cierra la sesión si la persona deja la página abierta y quieta mucho tiempo.
// Cada clic, tecla o toque vuelve a empezar la cuenta (switchMap cancela el temporizador anterior).
@Service()
export class Inactividad {
  private sesion = inject(Sesion);
  private router = inject(Router);
  private avisos = inject(Avisos);

  // Se llama desde el layout privado; deja de vigilar cuando el layout se destruye
  vigilar(destruir: DestroyRef): void {
    merge(
      fromEvent(document, 'pointerdown'),
      fromEvent(document, 'keydown'),
      fromEvent(document, 'scroll', { passive: true }),
    )
      .pipe(
        // No hace falta reiniciar en cada píxel de scroll: con una vez por segundo basta
        throttleTime(1000),
        startWith(null),
        switchMap(() => timer(MINUTOS_LIMITE * 60 * 1000)),
        takeUntilDestroyed(destruir),
      )
      .subscribe(() => void this.cerrar());
  }

  private async cerrar() {
    await this.sesion.cerrarSesion();
    this.avisos.mostrar(`Cerramos tu sesión porque pasaron ${MINUTOS_LIMITE} minutos sin actividad`);
    await this.router.navigate(['/login']);
  }
}
