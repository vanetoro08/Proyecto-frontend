import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MenuPublico } from '../menu-publico/menu-publico';
import { Pie } from '../pie/pie';

@Component({
  imports: [RouterOutlet, MenuPublico, Pie],
  selector: 'app-layout-publico',
  styleUrl: './layout-publico.css',
  templateUrl: './layout-publico.html',
})
export class LayoutPublico {}
