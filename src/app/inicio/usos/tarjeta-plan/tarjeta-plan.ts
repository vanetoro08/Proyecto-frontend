import { Component, input } from '@angular/core';
import { Icono } from '../../../compartido/icono/icono';

@Component({
  imports: [Icono],
  selector: 'app-tarjeta-plan',
  styleUrl: './tarjeta-plan.css',
  templateUrl: './tarjeta-plan.html',
})
export class TarjetaPlan {
  // Datos que le pasa el carrusel según la diapositiva que se ve
  monto = input.required<string>();
  meta = input.required<string>();
  fecha = input.required<string>();
}
