import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Avisos } from '../compartido/avisos';
import { Sesion } from './sesion';

// Protege la parte privada: solo entra quien tiene sesión y cuenta verificada
export const sesionGuard: CanActivateFn = async () => {
  const sesion = inject(Sesion);
  const router = inject(Router);
  const avisos = inject(Avisos);

  const acceso = await sesion.revisarAcceso();

  if (acceso === 'permitido') return true;

  if (acceso === 'google-sin-registro') {
    avisos.mostrar('Por favor completa tu registro', 'error');
    return router.createUrlTree(['/registro']);
  }
  if (acceso === 'sin-verificar') {
    avisos.mostrar('Por favor verifica tu correo electrónico', 'error');
  }
  return router.createUrlTree(['/login']);
};
