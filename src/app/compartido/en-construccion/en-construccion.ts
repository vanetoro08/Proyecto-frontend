import { Component, input } from '@angular/core';

// Relleno temporal para las páginas que todavía no se han hecho.
// Cada uno lo quita de su página cuando la empiece.
@Component({
  selector: 'app-en-construccion',
  styleUrl: './en-construccion.css',
  templateUrl: './en-construccion.html',
})
export class EnConstruccion {
  titulo = input.required<string>();
  encargado = input.required<string>();
}
