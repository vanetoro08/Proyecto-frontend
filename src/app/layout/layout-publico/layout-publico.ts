import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MenuPublico } from '../menu-publico/menu-publico';

// El pie de página ya no va aquí: lo pone el Inicio, para que no salga en login ni en registro
@Component({
  imports: [RouterOutlet, MenuPublico],
  selector: 'app-layout-publico',
  styleUrl: './layout-publico.css',
  templateUrl: './layout-publico.html',
})
export class LayoutPublico {}
