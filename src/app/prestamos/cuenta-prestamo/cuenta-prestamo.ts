import { Component, computed, inject, input, output } from '@angular/core';
import { Sesion } from '../../auth/sesion';
import { DineroPipe } from '../../compartido/dinero-pipe';
import { Prestamo } from '../../compartido/modelos';
import { acreedorDe, deudorDe, nombreDeudor, proximaCuota, textoFecha, valorCuota } from '../calculos';

// Una cuenta en "Tus cuentas": lo que debes, lo que te deben o lo que espera respuesta
@Component({
  imports: [DineroPipe],
  selector: 'app-cuenta-prestamo',
  styleUrl: './cuenta-prestamo.css',
  templateUrl: './cuenta-prestamo.html',
})
export class CuentaPrestamo {
  private sesion = inject(Sesion);

  prestamo = input.required<Prestamo>();
  ocupado = input(false);
  pagar = output<void>();
  cancelar = output<void>();

  private readonly miId = computed(() => this.sesion.usuario()?.uid);

  // 'debo' | 'me-deben' | 'esperando' | 'cerrado'
  protected readonly tipo = computed(() => {
    const prestamo = this.prestamo();
    if (prestamo.estado === 'esperando') return 'esperando';
    if (prestamo.estado !== 'activo') return 'cerrado';
    return deudorDe(prestamo) === this.miId() ? 'debo' : 'me-deben';
  });

  protected readonly titulo = computed(() => {
    const prestamo = this.prestamo();
    switch (this.tipo()) {
      case 'debo':
        return `Le debes a ${acreedorDe(prestamo).nombre ?? 'alguien'}`;
      case 'me-deben':
        return `${nombreDeudor(prestamo)} te debe`;
      case 'esperando':
        return prestamo.tipo === 'pedir' ? 'Tu solicitud espera respuesta' : 'Tu oferta espera respuesta';
      default:
        return prestamo.estado === 'pagado' ? 'Pagado' : 'Cancelado';
    }
  });

  protected readonly cuota = computed(() => valorCuota(this.prestamo().monto, this.prestamo().cuotas));

  // Lo que falta por pagar
  protected readonly saldo = computed(() => {
    const prestamo = this.prestamo();
    return Math.max(0, prestamo.monto - this.cuota() * prestamo.cuotasPagadas);
  });

  // Un segmento por cuota: lleno si ya se pagó
  protected readonly segmentos = computed(() =>
    Array.from({ length: this.prestamo().cuotas }, (_, i) => i < this.prestamo().cuotasPagadas),
  );

  protected readonly proxima = computed(() => {
    const fecha = proximaCuota(this.prestamo());
    return fecha ? textoFecha(fecha) : null;
  });
}
