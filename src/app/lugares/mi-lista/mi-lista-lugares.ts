import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import Sortable from 'sortablejs';
import { Avisos } from '../../compartido/avisos';
import { Icono } from '../../compartido/icono/icono';
import { ListaArrastrable, devolverAlOrigen } from '../../compartido/lista-arrastrable';
import { textoDistancia } from '../distancia';
import { Lugar } from '../lugar';
import { MiLista } from '../mi-lista';

// Columna "Mi lista": recibe los lugares que se arrastran desde "Lugares cerca de ti",
// se puede reordenar con el asa ⠿ y lo que se suelta en la papelera se borra.
@Component({
  imports: [RouterLink, Icono, ListaArrastrable],
  selector: 'app-mi-lista-lugares',
  styleUrl: './mi-lista-lugares.css',
  templateUrl: './mi-lista-lugares.html',
})
export class MiListaLugares {
  protected readonly miLista = inject(MiLista);
  private avisos = inject(Avisos);

  protected readonly textoDistancia = textoDistancia;

  // Lista principal: recibe del grupo "lugares" y se reordena agarrando el asa
  protected readonly opcionesLista: Sortable.Options = {
    group: { name: 'lugares', pull: true, put: true },
    animation: 200,
    handle: '.asa',
    ghostClass: 'fantasma',
    chosenClass: 'elegida',
    onAdd: (evento) => this.recibir(evento),
    onEnd: (evento) => this.reordenar(evento),
  };

  // Papelera: permite soltar pero no sacar, como en el taller
  protected readonly opcionesPapelera: Sortable.Options = {
    group: { name: 'lugares', pull: false, put: true },
    ghostClass: 'fantasma',
    onAdd: (evento) => this.botar(evento),
  };

  // Llega una postal desde "Lugares cerca de ti" (trae sus datos en data-lugar)
  private recibir(evento: Sortable.SortableEvent) {
    const lugar = leerLugar(evento.item);
    // La postal original la devuelve la lista de lugares; aquí solo se quita lo que cayó
    if (!lugar) return;
    const agregado = this.miLista.agregar(lugar, evento.newIndex);
    if (!agregado) this.avisos.mostrar(`${lugar.nombre} ya está en tu lista`, 'error');
  }

  private reordenar(evento: Sortable.SortableEvent) {
    // Solo cuenta si se movió dentro de la misma lista
    if (evento.from !== evento.to) return;
    const { oldIndex, newIndex } = evento;
    if (oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) return;
    devolverAlOrigen(evento);
    this.miLista.mover(oldIndex, newIndex);
  }

  private botar(evento: Sortable.SortableEvent) {
    const id = evento.item.dataset['id'];
    // Si lo que cayó es una postal de "Lugares cerca", no se borra nada
    if (!id) return;
    devolverAlOrigen(evento);
    const lugar = this.miLista.lista().find((l) => l.id === id);
    this.miLista.quitar(id);
    if (lugar) this.avisos.mostrar(`Quitaste ${lugar.nombre} de tu lista`);
  }

  protected quitar(lugar: Lugar) {
    this.miLista.quitar(lugar.id);
  }
}

function leerLugar(elemento: HTMLElement): Lugar | null {
  try {
    const texto = elemento.dataset['lugar'];
    return texto ? (JSON.parse(texto) as Lugar) : null;
  } catch {
    return null;
  }
}
