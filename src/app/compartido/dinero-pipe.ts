import { Pipe, PipeTransform } from '@angular/core';

// {{ 750000 | dinero }} -> "$ 750.000"
// {{ 120 | dinero: 'USD' }} -> "US$ 120,00"
@Pipe({ name: 'dinero' })
export class DineroPipe implements PipeTransform {
  transform(valor: number | null | undefined, moneda = 'COP'): string {
    if (valor == null) return '';
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: moneda,
      maximumFractionDigits: moneda === 'COP' ? 0 : 2,
    }).format(valor);
  }
}
