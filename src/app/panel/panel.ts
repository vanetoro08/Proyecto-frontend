import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Sesion } from '../auth/sesion';
import { Avisos } from '../compartido/avisos';
import { Icono } from '../compartido/icono/icono';

// Página temporal para probar el login y el guard.
// La reemplaza el layout privado con los 4 menús.
@Component({
  imports: [Icono],
  selector: 'app-panel',
  styleUrl: './panel.css',
  templateUrl: './panel.html',
})
export class Panel {
  protected sesion = inject(Sesion);
  private avisos = inject(Avisos);
  private router = inject(Router);

  async cerrarSesion() {
    try {
      await this.sesion.cerrarSesion();
      this.avisos.mostrar('Sesión cerrada correctamente');
      await this.router.navigate(['/']);
    } catch {
      this.avisos.mostrar('Error al cerrar sesión', 'error');
    }
  }
}
