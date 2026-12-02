import { AfterViewInit, Component, ElementRef, OnDestroy, inject } from '@angular/core';
import { Hero } from './hero/hero';
import { Usos } from './usos/usos';
import { ComoFunciona } from './como-funciona/como-funciona';
import { Beneficios } from './beneficios/beneficios';
import { Pie } from '../layout/pie/pie';

@Component({
  imports: [Hero, Usos, ComoFunciona, Beneficios, Pie],
  selector: 'app-inicio',
  templateUrl: './inicio.html',
})
export class Inicio implements AfterViewInit, OnDestroy {
  private elemento: ElementRef<HTMLElement> = inject(ElementRef);
  private observador?: IntersectionObserver;

  // Se ejecuta una vez, cuando el HTML de esta página y de sus secciones ya está dibujado
  ngAfterViewInit() {
    this.observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add('is-visible');
            this.observador?.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    const elementos = this.elemento.nativeElement.querySelectorAll('.reveal');
    elementos.forEach((el) => this.observador?.observe(el));
  }

  // Se ejecuta cuando salimos de la página: dejamos de vigilar
  ngOnDestroy() {
    this.observador?.disconnect();
  }
}
