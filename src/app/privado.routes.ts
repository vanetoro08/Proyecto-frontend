import { Routes } from '@angular/router';
import { sesionGuard } from './auth/sesion-guard';
import { Panel } from './panel/panel';

// Rutas de la parte privada. Se descargan solo cuando alguien entra a /app,
// y con ellas Firebase y el guard.
// Por ahora hay una página de prueba; aquí va el layout privado con los 4 menús.
export const rutasPrivadas: Routes = [
  {
    path: '',
    canActivate: [sesionGuard],
    component: Panel,
  },
];
