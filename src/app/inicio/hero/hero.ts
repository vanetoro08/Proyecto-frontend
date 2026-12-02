import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icono } from '../../compartido/icono/icono';
import { IlustracionMeta } from './ilustracion-meta/ilustracion-meta';

interface Avatar {
  iniciales: string;
  color: string;
}

@Component({
  imports: [RouterLink, Icono, IlustracionMeta],
  selector: 'app-hero',
  styleUrl: './hero.css',
  templateUrl: './hero.html',
})
export class Hero {
  avatares: Avatar[] = [
    { iniciales: 'ML', color: 'fondo-limon' },
    { iniciales: 'JC', color: 'fondo-cielo' },
    { iniciales: 'AR', color: 'fondo-durazno' },
  ];
}
