import { Component, computed, input, output } from '@angular/core';
import { DineroPipe } from '../../compartido/dinero-pipe';
import { iniciales } from '../../compartido/formato';
import { Prestamo } from '../../compartido/modelos';
import { FRECUENCIAS, valorCuota } from '../calculos';

// Una solicitud u oferta de alguien de tu gente, con un solo botón
@Component({
  imports: [DineroPipe],
  selector: 'app-solicitud-prestamo',
  styleUrl: './solicitud-prestamo.css',
  templateUrl: './solicitud-prestamo.html',
})
export class SolicitudPrestamo {
  prestamo = input.required<Prestamo>();
  ocupado = input(false);
  aceptar = output<void>();

  protected readonly iniciales = computed(() => iniciales(this.prestamo().autorNombre));
  protected readonly cuota = computed(() => valorCuota(this.prestamo().monto, this.prestamo().cuotas));
  protected readonly frecuencia = computed(
    () => FRECUENCIAS.find((f) => f.valor === this.prestamo().frecuencia)?.texto.toLowerCase() ?? '',
  );
}
