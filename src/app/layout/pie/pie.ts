import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icono } from '../../compartido/icono/icono';

type Ventana = 'terminos' | 'privacidad' | null;

@Component({
  imports: [RouterLink, Icono],
  selector: 'app-pie',
  styleUrl: './pie.css',
  templateUrl: './pie.html',
})
export class Pie {
  // Qué ventana está abierta: ninguna (null), términos o privacidad
  ventana = signal<Ventana>(null);

  abrir(ventana: Ventana) {
    this.ventana.set(ventana);
  }

  cerrar() {
    this.ventana.set(null);
  }
}
