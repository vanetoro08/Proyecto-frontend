import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Sesion } from '../../auth/sesion';
import { Usuarios } from '../../auth/usuarios';
import { Avisos } from '../../compartido/avisos';
import { Icono } from '../../compartido/icono/icono';
import { MenuPrivado } from '../menu-privado/menu-privado';

// Marco de la parte privada: encabezado arriba, menú y la página que toque.
// Las 4 páginas se pintan dentro de <router-outlet />.
@Component({
  imports: [RouterOutlet, RouterLink, Icono, MenuPrivado],
  selector: 'app-layout-privado',
  styleUrl: './layout-privado.css',
  templateUrl: './layout-privado.html',
})
export class LayoutPrivado implements OnInit {
  private sesion = inject(Sesion);
  private usuarios = inject(Usuarios);
  private avisos = inject(Avisos);
  private router = inject(Router);

  protected readonly nombre = signal('');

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
    const perfil = await this.usuarios.obtener(usuario.uid);
    this.nombre.set(perfil?.nombre ?? usuario.displayName ?? usuario.email?.split('@')[0] ?? '');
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
