import { Component, computed, input } from '@angular/core';
import { Icono } from '../../compartido/icono/icono';

// Barra de avance de una meta con la alcancía que se va moviendo
@Component({
  imports: [Icono],
  selector: 'app-barra-alcancia',
  styleUrl: './barra-alcancia.css',
  templateUrl: './barra-alcancia.html',
})
export class BarraAlcancia {
  porcentaje = input.required<number>();
  etiqueta = input('Avance de la meta');

  protected readonly completa = computed(() => this.porcentaje() >= 100);

  // La alcancía sigue el borde del relleno, pero sin salirse de la barra
  protected readonly posicion = computed(
    () => `clamp(16px, ${this.porcentaje()}%, calc(100% - 16px))`,
  );
}
