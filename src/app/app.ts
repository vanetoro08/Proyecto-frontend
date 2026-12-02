import { Component, inject } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { ListaAvisos } from './compartido/lista-avisos/lista-avisos';

@Component({
  imports: [RouterOutlet, ListaAvisos],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  constructor() {
    // Al saltar a una sección (#usos, #como-funciona) deja 96 px libres
    // para que el menú fijo no tape el título.
    inject(ViewportScroller).setOffset([0, 96]);
  }
}
