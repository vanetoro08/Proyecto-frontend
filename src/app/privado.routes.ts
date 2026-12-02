import { Routes } from '@angular/router';
import { sesionGuard } from './auth/sesion-guard';
import { LayoutPrivado } from './layout/layout-privado/layout-privado';

// Rutas de la parte privada. Se descargan solo cuando alguien entra a /app,
// y con ellas Firebase y el guard.
// El guard va en el padre, así protege de una vez las 4 páginas hijas.
export const rutasPrivadas: Routes = [
  {
    path: '',
    canActivate: [sesionGuard],
    component: LayoutPrivado,
    children: [
      // /app sola lleva a Viajes
      { path: '', pathMatch: 'full', redirectTo: 'viajes' },
      {
        path: 'viajes',
        title: 'Viajes · Vaquita viajera',
        loadComponent: () => import('./viajes/viajes').then((m) => m.Viajes),
      },
      {
        path: 'viajes/nuevo',
        title: 'Nuevo viaje · Vaquita viajera',
        loadComponent: () => import('./viajes/nuevo-viaje/nuevo-viaje').then((m) => m.NuevoViaje),
      },
      {
        path: 'prestamos',
        title: 'Préstamos · Vaquita viajera',
        loadComponent: () => import('./prestamos/prestamos').then((m) => m.Prestamos),
      },
      {
        path: 'resumen',
        title: 'Resumen · Vaquita viajera',
        loadComponent: () => import('./resumen/resumen').then((m) => m.Resumen),
      },
      {
        path: 'perfil',
        title: 'Mi perfil · Vaquita viajera',
        loadComponent: () => import('./perfil/perfil').then((m) => m.Perfil),
      },
    ],
  },
];
