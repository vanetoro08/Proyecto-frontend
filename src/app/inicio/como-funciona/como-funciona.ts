import { Component } from '@angular/core';
import { Icono, NombreIcono } from '../../compartido/icono/icono';

interface Paso {
  numero: string;
  titulo: string;
  texto: string;
  icono: NombreIcono;
}

@Component({
  imports: [Icono],
  selector: 'app-como-funciona',
  styleUrl: './como-funciona.css',
  templateUrl: './como-funciona.html',
})
export class ComoFunciona {
  pasos: Paso[] = [
    {
      numero: '01',
      titulo: 'Crea el acuerdo',
      texto: 'Ponle nombre a la meta o al préstamo y define lo esencial. Lo demás puede esperar.',
      icono: 'chispas',
    },
    {
      numero: '02',
      titulo: 'Invita a tu gente',
      texto: 'Comparte un enlace con quienes ya conoces. Cada persona ve solo lo que necesita saber.',
      icono: 'personas',
    },
    {
      numero: '03',
      titulo: 'Sigan el camino',
      texto: 'Registren aportes y pagos en un mismo lugar. La cuenta se actualiza sola y el grupo respira.',
      icono: 'check-circulo',
    },
  ];
}
