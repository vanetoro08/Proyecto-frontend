import { Component, effect, inject, input, linkedSignal, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { DineroPipe } from '../compartido/dinero-pipe';
import { CARGANDO, Carga, conEstado } from '../compartido/estado-carga';
import { DatosMonedas, Moneda } from './datos-monedas';

// Conversor para comparar la meta del viaje en otra moneda.
// Es solo de referencia: el viaje se guarda en la moneda que se escogió.
@Component({
  imports: [DineroPipe],
  selector: 'app-conversor-moneda',
  styleUrl: './conversor-moneda.css',
  templateUrl: './conversor-moneda.html',
})
export class ConversorMoneda {
  private datos = inject(DatosMonedas);

  monto = input<number | null>(null);
  monedaBase = input('COP');

  protected readonly monedas = toSignal(this.datos.monedas$().pipe(conEstado()), {
    initialValue: CARGANDO as Carga<Moneda[]>,
  });

  // "De" arranca en la moneda del viaje y la sigue si la cambian arriba,
  // pero la persona también la puede cambiar aquí (por eso linkedSignal y no computed)
  protected readonly de = linkedSignal(() => this.monedaBase());
  protected readonly a = linkedSignal<string>(() => (this.monedaBase() === 'USD' ? 'EUR' : 'USD'));

  protected readonly convirtiendo = signal(false);
  protected readonly error = signal('');
  protected readonly resultado = signal<{ valor: number; tasa: number } | null>(null);

  constructor() {
    // Si cambia el monto o las monedas, el resultado anterior ya no sirve
    effect(() => {
      this.monto();
      this.de();
      this.a();
      untracked(() => {
        this.resultado.set(null);
        this.error.set('');
      });
    });
  }

  protected elegirDe(evento: Event) {
    this.de.set((evento.target as HTMLSelectElement).value);
  }

  protected elegirA(evento: Event) {
    this.a.set((evento.target as HTMLSelectElement).value);
  }

  protected async convertir() {
    const monto = this.monto();
    if (!monto || monto <= 0) {
      this.error.set('Escribe primero el monto objetivo.');
      return;
    }
    if (this.de() === this.a()) {
      this.resultado.set({ valor: monto, tasa: 1 });
      return;
    }
    this.convirtiendo.set(true);
    this.error.set('');
    try {
      const tasa = await firstValueFrom(this.datos.tasa$(this.de(), this.a()));
      this.resultado.set({ valor: monto * tasa, tasa });
    } catch {
      this.error.set(
        `No pudimos traer la tasa de cambio. Tu viaje se guarda igual en ${this.monedaBase()}; la conversión es solo para comparar.`,
      );
    } finally {
      this.convirtiendo.set(false);
    }
  }
}
