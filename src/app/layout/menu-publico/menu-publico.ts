import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icono } from '../../compartido/icono/icono';

@Component({
  imports: [RouterLink, Icono],
  selector: 'app-menu-publico',
  styleUrl: './menu-publico.css',
  templateUrl: './menu-publico.html',
})
export class MenuPublico {
  menuAbierto = signal(false);

  alternarMenu() {
    this.menuAbierto.update((abierto) => !abierto);
  }

  cerrarMenu() {
    this.menuAbierto.set(false);
  }
}
