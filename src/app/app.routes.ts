import { Routes } from '@angular/router';
import { LayoutPublico } from './layout/layout-publico/layout-publico';
import { Inicio } from './inicio/inicio';

export const routes: Routes = [
  // Parte privada: solo con sesión abierta (el guard está en privado.routes.ts).
  // Va antes de la pública porque la pública termina en '**', que atrapa cualquier dirección.
  {
    path: 'app',
    loadChildren: () => import('./privado.routes').then((m) => m.rutasPrivadas),
  },

  // Parte pública: todo lo que va dentro del menú de la landing y el pie
  {
    path: '',
    component: LayoutPublico,
    children: [
      { path: '', component: Inicio },
      // /login y /registro comparten la caja deslizante de Acceso.
      // Como es el mismo componente, al pasar de una a otra no se recrea y se ve la animación.
      {
        path: '',
        loadComponent: () => import('./auth/acceso/acceso').then((m) => m.Acceso),
        children: [
          { path: 'login', children: [] },
          { path: 'registro', children: [] },
        ],
      },
      {
        path: '**',
        loadComponent: () => import('./no-encontrada/no-encontrada').then((m) => m.NoEncontrada),
      },
    ],
  },
];
