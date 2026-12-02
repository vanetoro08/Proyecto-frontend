import { Component, computed, signal } from '@angular/core';
import { Icono, NombreIcono } from '../../compartido/icono/icono';
import { TarjetaPlan } from './tarjeta-plan/tarjeta-plan';

interface Diapositiva {
  titulo: string;
  texto: string;
  icono: NombreIcono;
  pagina: string;
  monto: string;
  meta: string;
  fecha: string;
  colorTarjeta: string; // fondo de la tarjeta de ejemplo de cada diapositiva
}

@Component({
  imports: [Icono, TarjetaPlan],
  selector: 'app-usos',
  styleUrl: './usos.css',
  templateUrl: './usos.html',
})
export class Usos {
  diapositivas: Diapositiva[] = [
    {
      titulo: 'Ahorro en grupo',
      texto:
        'Cada quien aporta a su ritmo y el objetivo siempre está a la vista. Así, llegar a esa escapada, regalo o plan compartido se siente fácil.',
      icono: 'alcancia',
      pagina: '01 / 02',
      monto: '$1.240',
      meta: 'Meta · 2.000 €',
      fecha: 'Próximo aporte · jueves 14',
      colorTarjeta: 'var(--color-cielo)',
    },
    {
      titulo: 'Préstamos',
      texto:
        'Prestarle a alguien cercano no tiene por qué convertirse en una conversación incómoda. Dejadlo anotado y que los recordatorios hagan su parte.',
      icono: 'mano-monedas',
      pagina: '02 / 02',
      monto: '$75',
      meta: 'Quedan · 2 pagos',
      fecha: 'Próximo recordatorio · lunes 18',
      colorTarjeta: 'var(--color-limon)',
    },
  ];

  // Posición de la diapositiva que se ve (0 o 1)
  actual = signal(0);

  // Se recalcula solo cada vez que cambia "actual"
  diapositiva = computed(() => this.diapositivas[this.actual()]);

  siguiente() {
    this.actual.update((i) => (i + 1) % this.diapositivas.length);
  }

  anterior() {
    this.actual.update((i) => (i - 1 + this.diapositivas.length) % this.diapositivas.length);
  }

  irA(indice: number) {
    this.actual.set(indice);
  }
}
