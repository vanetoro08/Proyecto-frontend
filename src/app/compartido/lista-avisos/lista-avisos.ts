import { Component, inject } from '@angular/core';
import { Avisos } from '../avisos';
import { Icono } from '../icono/icono';

@Component({
  imports: [Icono],
  selector: 'app-lista-avisos',
  styleUrl: './lista-avisos.css',
  templateUrl: './lista-avisos.html',
})
export class ListaAvisos {
  protected avisos = inject(Avisos);
}
