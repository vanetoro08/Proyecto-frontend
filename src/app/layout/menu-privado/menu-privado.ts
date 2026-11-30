import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Icono, NombreIcono } from '../../compartido/icono/icono';

interface OpcionMenu {
  ruta: string;
  texto: string;
  icono: NombreIcono;
}

// Los 4 menús. En computador van a la izquierda; en celular, abajo.
// Es el mismo <nav>: solo cambia el CSS según el ancho.
@Component({
  imports: [RouterLink, RouterLinkActive, Icono],
  selector: 'app-menu-privado',
  styleUrl: './menu-privado.css',
  templateUrl: './menu-privado.html',
})
export class MenuPrivado {
  protected readonly opciones: OpcionMenu[] = [
    { ruta: '/app/viajes', texto: 'Viajes', icono: 'avion' },
    { ruta: '/app/prestamos', texto: 'Préstamos', icono: 'mano-monedas' },
    { ruta: '/app/resumen', texto: 'Resumen', icono: 'grafica' },
    { ruta: '/app/perfil', texto: 'Mi perfil', icono: 'persona' },
  ];
}
