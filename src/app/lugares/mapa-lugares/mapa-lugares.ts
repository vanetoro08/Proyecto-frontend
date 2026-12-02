import { Component, DestroyRef, ElementRef, afterNextRender, effect, inject, input, signal, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { Lugar, Posicion } from '../lugar';

// Mapa de Leaflet con la persona y los lugares cercanos, como en el taller del polígono.
// Se usan círculos (circleMarker) y no marcadores con imagen: así no hay que copiar los íconos de Leaflet.
@Component({
  selector: 'app-mapa-lugares',
  styleUrl: './mapa-lugares.css',
  templateUrl: './mapa-lugares.html',
})
export class MapaLugares {
  centro = input.required<Posicion>();
  lugares = input<Lugar[]>([]);
  // Lugar al que se le dio "Ver en el mapa"
  enfocado = input<Lugar | null>(null);

  private contenedor = viewChild.required<ElementRef<HTMLDivElement>>('mapa');
  private mapa: L.Map | null = null;
  private readonly capaPersona = L.layerGroup();
  private readonly capaLugares = L.layerGroup();
  private readonly marcadores = new Map<string, L.CircleMarker>();
  // Leaflet necesita que el <div> exista; este signal avisa cuando ya está listo
  private readonly listo = signal(false);

  constructor() {
    afterNextRender(() => {
      const centro = this.centro();
      this.mapa = L.map(this.contenedor().nativeElement, { scrollWheelZoom: false }).setView(
        [centro.lat, centro.lng],
        13,
      );
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(this.mapa);
      this.capaPersona.addTo(this.mapa);
      this.capaLugares.addTo(this.mapa);
      this.listo.set(true);
    });

    // Cada vez que cambia el centro o los lugares, se vuelven a dibujar
    effect(() => {
      if (!this.listo() || !this.mapa) return;
      this.dibujarPersona(this.centro());
      this.dibujarLugares(this.lugares());
    });

    // "Ver en el mapa": vuela al lugar y abre su globo
    effect(() => {
      const lugar = this.enfocado();
      if (!this.listo() || !this.mapa || !lugar) return;
      this.mapa.flyTo([lugar.lat, lugar.lng], 15);
      this.marcadores.get(lugar.id)?.openPopup();
    });

    // Al salir de la página se destruye el mapa para no dejar memoria ocupada
    inject(DestroyRef).onDestroy(() => this.mapa?.remove());
  }

  private dibujarPersona(centro: Posicion) {
    this.capaPersona.clearLayers();
    const punto: L.LatLngExpression = [centro.lat, centro.lng];
    L.circleMarker(punto, { radius: 8, color: '#34261f', fillColor: '#ff652e', fillOpacity: 1 })
      .bindPopup(globo('Estás aquí'))
      .addTo(this.capaPersona);
    // Círculo del margen de error del GPS, como en el taller
    if (centro.precision) {
      L.circle(punto, { radius: centro.precision, color: '#ff652e', fillOpacity: 0.1 }).addTo(this.capaPersona);
    }
    this.mapa?.setView(punto, 13);
  }

  private dibujarLugares(lugares: Lugar[]) {
    this.capaLugares.clearLayers();
    this.marcadores.clear();
    for (const lugar of lugares) {
      const marcador = L.circleMarker([lugar.lat, lugar.lng], {
        radius: 7,
        color: '#34261f',
        fillColor: '#a4f7ff',
        fillOpacity: 1,
      })
        .bindPopup(globo(lugar.nombre))
        .addTo(this.capaLugares);
      this.marcadores.set(lugar.id, marcador);
    }
  }
}

// Texto del globo como elemento y no como HTML: si un nombre trae "<", no se ejecuta nada raro
function globo(texto: string): HTMLElement {
  const parrafo = document.createElement('strong');
  parrafo.textContent = texto;
  return parrafo;
}
