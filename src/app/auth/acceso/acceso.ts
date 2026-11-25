import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { Login } from '../login/login';
import { Registro } from '../registro/registro';

// Caja con los dos formularios y el panel que se desliza (como en MyBubble).
// /login y /registro muestran esta misma caja; la ruta decide de qué lado está el panel.
@Component({
  imports: [RouterLink, Login, Registro],
  selector: 'app-acceso',
  styleUrl: './acceso.css',
  templateUrl: './acceso.html',
})
export class Acceso {
  private ruta = inject(ActivatedRoute);
  private router = inject(Router);

  // Ruta hija activa: 'login' o 'registro'. Se actualiza en cada navegación.
  private rutaHija = toSignal(
    this.router.events.pipe(
      filter((evento) => evento instanceof NavigationEnd),
      map(() => this.ruta.snapshot.firstChild?.routeConfig?.path),
    ),
    { initialValue: this.ruta.snapshot.firstChild?.routeConfig?.path },
  );

  registro = computed(() => this.rutaHija() === 'registro');
}
