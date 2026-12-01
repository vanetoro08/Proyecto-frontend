import { Component, DestroyRef, OnInit, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Inactividad } from '../../auth/inactividad';
import { Sesion } from '../../auth/sesion';
import { Usuarios } from '../../auth/usuarios';
import { AvisoCookies } from '../../compartido/aviso-cookies/aviso-cookies';
import { Avisos } from '../../compartido/avisos';
import { Icono } from '../../compartido/icono/icono';
import { MenuPrivado } from '../menu-privado/menu-privado';

// Marco de la parte privada: encabezado arriba, menú y la página que toque.
// Las 4 páginas se pintan dentro de <router-outlet />.
@Component({
  imports: [RouterOutlet, RouterLink, AvisoCookies, Icono, MenuPrivado],
  selector: 'app-layout-privado',
  styleUrl: './layout-privado.css',
  templateUrl: './layout-privado.html',
})
export class LayoutPrivado implements OnInit {
  private sesion = inject(Sesion);
  private usuarios = inject(Usuarios);
  private avisos = inject(Avisos);
  private router = inject(Router);

  constructor() {
    // Mientras se esté en la parte privada, se vigila la inactividad
    inject(Inactividad).vigilar(inject(DestroyRef));
  }

  // Viene de Usuarios para que cambie apenas se edita en Mi perfil
  protected readonly nombre = this.usuarios.nombreActual;

  // "Kate Ceballos" -> "KC"
  protected readonly iniciales = computed(() =>
    this.nombre()
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) => parte[0].toUpperCase())
      .join(''),
  );

  // El nombre de los usuarios de correo está en Firestore, no en Firebase Auth
  async ngOnInit() {
    const usuario = this.sesion.usuario();
    if (!usuario) return;
    await this.usuarios.cargarNombre(usuario);
  }

  async cerrarSesion() {
    try {
      await this.sesion.cerrarSesion();
      this.avisos.mostrar('Sesión cerrada. ¡Vuelve pronto!');
      await this.router.navigate(['/']);
    } catch {
      this.avisos.mostrar('No se pudo cerrar la sesión', 'error');
    }
  }
}
