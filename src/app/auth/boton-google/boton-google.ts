import { Component, input, output } from '@angular/core';

// Botón cuadrado con el logo de Google, como las redes sociales de MyBubble
@Component({
  selector: 'app-boton-google',
  styleUrl: './boton-google.css',
  templateUrl: './boton-google.html',
})
export class BotonGoogle {
  etiqueta = input.required<string>();
  deshabilitado = input(false);
  presionado = output();
}
