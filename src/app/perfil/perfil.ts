import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Sesion } from '../auth/sesion';
import { mensajeDeCampo, mensajeDeError } from '../auth/mensajes';
import { Usuarios } from '../auth/usuarios';
import { Avisos } from '../compartido/avisos';
import { Consentimiento } from '../compartido/consentimiento';
import { CARGANDO, Carga, conEstado } from '../compartido/estado-carga';
import { iniciales } from '../compartido/formato';
import { Icono } from '../compartido/icono/icono';
import { Viaje } from '../compartido/modelos';
import { UbicacionRecordada } from '../lugares/ubicacion-recordada';
import { DatosViajes } from '../viajes/datos-viajes';

// Página /app/perfil: datos de la cuenta, cambiar el nombre, las cookies y cerrar sesión
@Component({
  imports: [ReactiveFormsModule, Icono],
  selector: 'app-perfil',
  styleUrl: './perfil.css',
  templateUrl: './perfil.html',
})
export class Perfil implements OnInit {
  private fb = inject(NonNullableFormBuilder);
  private sesion = inject(Sesion);
  private usuarios = inject(Usuarios);
  private datosViajes = inject(DatosViajes);
  private avisos = inject(Avisos);
  private router = inject(Router);
  private ubicacionRecordada = inject(UbicacionRecordada);
  protected readonly consentimiento = inject(Consentimiento);

  // Lo que dice la cookie de ubicación al abrir la página; null si no hay
  protected readonly ubicacion = signal(this.ubicacionRecordada.leer());

  protected readonly nombre = this.usuarios.nombreActual;
  protected readonly iniciales = computed(() => iniciales(this.nombre()));
  protected readonly correo = computed(() => this.sesion.usuario()?.email ?? '');
  protected readonly conGoogle = computed(
    () => this.sesion.usuario()?.providerData.some((p) => p.providerId === 'google.com') ?? false,
  );

  // "noviembre de 2026"; queda vacío si el perfil no tiene fecha
  protected readonly miembroDesde = signal('');

  // Para los datos curiosos de abajo
  private readonly viajes = toSignal(this.datosViajes.misViajes$().pipe(conEstado()), {
    initialValue: CARGANDO as Carga<Viaje[]>,
  });

  protected readonly totalViajes = computed(() => {
    const viajes = this.viajes();
    return viajes.estado === 'listo' ? viajes.datos.length : null;
  });

  protected readonly metasCumplidas = computed(() => {
    const viajes = this.viajes();
    return viajes.estado === 'listo' ? viajes.datos.filter((v) => v.recaudado >= v.meta).length : null;
  });

  protected readonly formulario = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(40)]],
  });

  protected readonly guardando = signal(false);

  async ngOnInit() {
    const usuario = this.sesion.usuario();
    if (!usuario) return;
    const perfil = await this.usuarios.obtener(usuario.uid);
    // reset() deja el formulario "sin tocar", así Guardar empieza deshabilitado
    this.formulario.reset({ nombre: perfil?.nombre ?? this.nombre() });
    const fecha = perfil?.createdAt?.toDate();
    if (fecha) {
      this.miembroDesde.set(new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' }).format(fecha));
    }
  }

  protected errorNombre(): string | null {
    return mensajeDeCampo(this.formulario.controls.nombre);
  }

  protected async guardar() {
    const usuario = this.sesion.usuario();
    if (this.formulario.invalid || !usuario) {
      this.formulario.markAllAsTouched();
      return;
    }
    const nombre = this.formulario.getRawValue().nombre.trim();
    this.guardando.set(true);
    try {
      await this.usuarios.actualizarNombre(usuario.uid, nombre);
      this.formulario.reset({ nombre });
      this.avisos.mostrar('Listo, ya te llamamos ' + nombre);
    } catch (error) {
      this.avisos.mostrar(mensajeDeError(error), 'error');
    } finally {
      this.guardando.set(false);
    }
  }

  protected olvidarUbicacion() {
    this.ubicacionRecordada.olvidar();
    this.ubicacion.set(null);
    this.avisos.mostrar('Listo, olvidamos tu ubicación');
  }

  protected borrarCookies() {
    this.consentimiento.reiniciar();
    this.ubicacion.set(null);
    this.avisos.mostrar('Borramos tus cookies. Puedes elegir de nuevo en el aviso');
  }

  protected async cerrarSesion() {
    try {
      await this.sesion.cerrarSesion();
      this.avisos.mostrar('Sesión cerrada. ¡Vuelve pronto!');
      await this.router.navigate(['/']);
    } catch {
      this.avisos.mostrar('No se pudo cerrar la sesión', 'error');
    }
  }
}
