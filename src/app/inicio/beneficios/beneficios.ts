import { Component } from '@angular/core';
import { Icono } from '../../compartido/icono/icono';

@Component({
  imports: [Icono],
  selector: 'app-beneficios',
  styleUrl: './beneficios.css',
  templateUrl: './beneficios.html',
})
export class Beneficios {
  // Altura de cada barra de la gráfica, en porcentaje
  barras = [38, 53, 43, 68, 60, 82, 72, 95];

  beneficios = [
    'Transparencia sin frialdad',
    'Recordatorios sin presión',
    'Un lugar para todos',
    'Confianza que se cuida',
  ];
}
