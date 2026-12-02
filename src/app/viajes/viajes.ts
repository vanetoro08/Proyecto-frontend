import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { mensajeDeError } from '../auth/mensajes';
import { Avisos } from '../compartido/avisos';
import { CARGANDO, Carga, conEstado } from '../compartido/estado-carga';
import { Icono } from '../compartido/icono/icono';
import { Invitacion, Viaje } from '../compartido/modelos';
import { LugaresCercanos } from '../lugares/lugares-cercanos/lugares-cercanos';
import { MiListaLugares } from '../lugares/mi-lista/mi-lista-lugares';
import { DatosViajes } from './datos-viajes';
import { TarjetaViaje } from './tarjeta-viaje/tarjeta-viaje';
import { TiqueteInvitacion } from './tiquete-invitacion/tiquete-invitacion';
import { VentanaViaje } from './ventana-viaje/ventana-viaje';

// Página /app/viajes: los viajes en los que está la persona y sus invitaciones
@Component({
  imports: [RouterLink, Icono, LugaresCercanos, MiListaLugares, TarjetaViaje, TiqueteInvitacion, VentanaViaje],
  selector: 'app-viajes',
  styleUrl: './viajes.css',
  templateUrl: './viajes.html',
})
export class Viajes {
  private datos = inject(DatosViajes);
  private avisos = inject(Avisos);

  // Cada vez que cambia este número se vuelve a pedir todo (botón Reintentar)
  private readonly intento = signal(0);

  protected readonly viajes = toSignal(
    toObservable(this.intento).pipe(switchMap(() => this.datos.misViajes$().pipe(conEstado()))),
    { initialValue: CARGANDO as Carga<Viaje[]> },
  );

  protected readonly invitaciones = toSignal(
    toObservable(this.intento).pipe(switchMap(() => this.datos.misInvitaciones$().pipe(conEstado()))),
    { initialValue: CARGANDO as Carga<Invitacion[]> },
  );

  // Se guarda solo el id: así la ventana recibe siempre la versión más nueva
  // del viaje (por ejemplo, justo después de aportar)
  private readonly idAbierto = signal<string | null>(null);

  protected readonly viajeAbierto = computed(() => {
    const viajes = this.viajes();
    if (viajes.estado !== 'listo') return null;
    return viajes.datos.find((viaje) => viaje.id === this.idAbierto()) ?? null;
  });

  // Id de la invitación que se está respondiendo
  protected readonly respondiendo = signal<string | null>(null);

  protected reintentar() {
    this.intento.update((n) => n + 1);
  }

  protected abrir(viaje: Viaje) {
    this.idAbierto.set(viaje.id);
  }

  protected cerrarVentana() {
    this.idAbierto.set(null);
  }

  protected async responder(invitacion: Invitacion, aceptar: boolean) {
    this.respondiendo.set(invitacion.id);
    try {
      await this.datos.responderInvitacion(invitacion, aceptar);
      this.avisos.mostrar(
        aceptar ? `¡Listo! Ya estás en ${invitacion.nombreViaje}` : 'Invitación rechazada',
      );
    } catch (error) {
      this.avisos.mostrar(mensajeDeError(error), 'error');
    } finally {
      this.respondiendo.set(null);
    }
  }
}
