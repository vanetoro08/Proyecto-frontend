import { Component, computed, input, output } from '@angular/core';
import { textoDistancia } from '../distancia';
import { Lugar } from '../lugar';

// Postal de un lugar cercano
@Component({
  selector: 'app-tarjeta-lugar',
  styleUrl: './tarjeta-lugar.css',
  templateUrl: './tarjeta-lugar.html',
})
export class TarjetaLugar {
  lugar = input.required<Lugar>();
  verEnMapa = output<void>();

  protected readonly distancia = computed(() => textoDistancia(this.lugar().distanciaKm));
}
