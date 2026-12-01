import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import Sortable from 'sortablejs';

// Convierte cualquier lista en una lista de SortableJS, como en el taller de la semana de estudio:
//   <ul [appListaArrastrable]="{ group: 'lugares', handle: '.asa' }">
// Se crea cuando el elemento ya está en la página y se destruye cuando sale.
@Directive({ selector: '[appListaArrastrable]' })
export class ListaArrastrable {
  readonly opciones = input.required<Sortable.Options>({ alias: 'appListaArrastrable' });

  constructor() {
    const elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destruir = inject(DestroyRef);
    afterNextRender(() => {
      const sortable = Sortable.create(elemento, this.opciones());
      destruir.onDestroy(() => sortable.destroy());
    });
  }
}

// SortableJS mueve el elemento en la página, pero aquí la lista la dibuja Angular
// a partir de un signal. Para que no se peleen, se devuelve el elemento a su sitio
// y luego se cambia el signal: Angular hace el movimiento de verdad.
export function devolverAlOrigen(evento: Sortable.SortableEvent): void {
  const { item, from, oldIndex = 0 } = evento;
  item.remove();
  const hermanos = Array.from(from.children);
  const siguiente = hermanos[oldIndex];
  if (siguiente) {
    from.insertBefore(item, siguiente);
  } else if (hermanos.length > 0) {
    hermanos[hermanos.length - 1].after(item);
  } else {
    from.prepend(item);
  }
}
