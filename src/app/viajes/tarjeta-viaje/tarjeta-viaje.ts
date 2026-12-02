import { Component, computed, inject, input, output } from '@angular/core';
import { Sesion } from '../../auth/sesion';
import { DineroPipe } from '../../compartido/dinero-pipe';
import { iniciales, porcentaje } from '../../compartido/formato';
import { Viaje } from '../../compartido/modelos';
import { BarraAlcancia } from '../barra-alcancia/barra-alcancia';

// Máximo de avatares que se dibujan; el resto se resume en "+N"
const MAX_AVATARES = 4;

// Un viaje dentro de la lista "Viajes en los que estás"
@Component({
  imports: [DineroPipe, BarraAlcancia],
  selector: 'app-tarjeta-viaje',
  styleUrl: './tarjeta-viaje.css',
  templateUrl: './tarjeta-viaje.html',
})
export class TarjetaViaje {
  private sesion = inject(Sesion);

  viaje = input.required<Viaje>();
  abrir = output<void>();

  protected readonly avance = computed(() => porcentaje(this.viaje().recaudado, this.viaje().meta));

  protected readonly quien = computed(() =>
    this.viaje().creadorId === this.sesion.usuario()?.uid ? 'Lo creaste tú' : `De ${this.viaje().creadorNombre}`,
  );

  protected readonly avatares = computed(() =>
    Object.values(this.viaje().nombres)
      .slice(0, MAX_AVATARES)
      .map((nombre) => ({ nombre, iniciales: iniciales(nombre) })),
  );

  protected readonly sobrantes = computed(() =>
    Math.max(0, this.viaje().participantes.length - MAX_AVATARES),
  );
}
