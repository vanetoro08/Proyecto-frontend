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
  // Si ya está en Mi lista, el botón lo dice y se apaga
  enLista = input(false);
  verEnMapa = output<void>();
  agregar = output<void>();

  protected readonly distancia = computed(() => textoDistancia(this.lugar().distanciaKm));
}
