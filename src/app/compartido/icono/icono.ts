import { Component, input } from '@angular/core';

// Nombres de los íconos que sabe dibujar este componente.
// Los trazos vienen de la colección libre Lucide (lucide.dev, licencia ISC).
export type NombreIcono =
  | 'calendario'
  | 'check'
  | 'check-circulo'
  | 'chispas'
  | 'correo'
  | 'corazon'
  | 'equis'
  | 'flecha-derecha'
  | 'flecha-diagonal'
  | 'flecha-izquierda-corta'
  | 'flecha-derecha-corta'
  | 'instagram'
  | 'linkedin'
  | 'mano-monedas'
  | 'menu'
  | 'moneda'
  | 'personas'
  | 'alcancia';

@Component({
  selector: 'app-icono',
  templateUrl: './icono.html',
  styleUrl: './icono.css',
})
export class Icono {
  nombre = input.required<NombreIcono>();
  grosor = input(2);
}
