import { Component, input } from '@angular/core';

// Nombres de los íconos que sabe dibujar este componente.
// Los trazos vienen de la colección libre Lucide (lucide.dev, licencia ISC).
export type NombreIcono =
  | 'avion'
  | 'calendario'
  | 'candado'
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
  | 'grafica'
  | 'instagram'
  | 'linkedin'
  | 'mano-monedas'
  | 'mas'
  | 'menu'
  | 'moneda'
  | 'persona'
  | 'personas'
  | 'alcancia'
  | 'salir'
  | 'ubicacion';

@Component({
  selector: 'app-icono',
  templateUrl: './icono.html',
  styleUrl: './icono.css',
})
export class Icono {
  nombre = input.required<NombreIcono>();
  grosor = input(2);
}
