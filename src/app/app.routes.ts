import { Routes } from '@angular/router';
import { LayoutPublico } from './layout/layout-publico/layout-publico';
import { Inicio } from './inicio/inicio';

export const routes: Routes = [
  // Parte pública: todo lo que va dentro del menú de la landing y el pie
  {
    path: '',
    component: LayoutPublico,
    children: [
      { path: '', component: Inicio },
      {
        path: 'login',
        loadComponent: () => import('./auth/login/login').then((m) => m.Login),
      },
      {
        path: 'registro',
        loadComponent: () => import('./auth/registro/registro').then((m) => m.Registro),
      },
      {
        path: '**',
        loadComponent: () => import('./no-encontrada/no-encontrada').then((m) => m.NoEncontrada),
      },
    ],
  },
];
