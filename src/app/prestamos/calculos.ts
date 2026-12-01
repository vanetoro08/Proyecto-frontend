import { FrecuenciaPago, Prestamo } from '../compartido/modelos';

export const OPCIONES_CUOTAS = [1, 2, 3, 6, 12] as const;

export const FRECUENCIAS: { valor: FrecuenciaPago; texto: string }[] = [
  { valor: 'semanal', texto: 'Cada semana' },
  { valor: 'quincenal', texto: 'Cada quincena' },
  { valor: 'mensual', texto: 'Cada mes' },
];

// Se redondea hacia arriba para que la suma de las cuotas no quede corta
export function valorCuota(monto: number, cuotas: number): number {
  return Math.ceil(monto / cuotas);
}

// Quién debe la plata: si el autor pidió, debe el autor; si ofreció prestar, debe quien aceptó
export function deudorDe(prestamo: Prestamo): string | null {
  return prestamo.tipo === 'pedir' ? prestamo.autorId : prestamo.contraparteId;
}

export function acreedorDe(prestamo: Prestamo): { id: string | null; nombre: string | null } {
  return prestamo.tipo === 'pedir'
    ? { id: prestamo.contraparteId, nombre: prestamo.contraparteNombre }
    : { id: prestamo.autorId, nombre: prestamo.autorNombre };
}

export function nombreDeudor(prestamo: Prestamo): string {
  return (prestamo.tipo === 'pedir' ? prestamo.autorNombre : prestamo.contraparteNombre) ?? 'Alguien';
}

// Fecha de la siguiente cuota, contando desde que se aceptó el préstamo
export function proximaCuota(prestamo: Prestamo): Date | null {
  if (!prestamo.aceptadoEn || prestamo.estado !== 'activo') return null;
  const fecha = prestamo.aceptadoEn.toDate();
  const numero = prestamo.cuotasPagadas + 1;
  if (prestamo.frecuencia === 'mensual') {
    fecha.setMonth(fecha.getMonth() + numero);
  } else {
    const dias = prestamo.frecuencia === 'semanal' ? 7 : 15;
    fecha.setDate(fecha.getDate() + dias * numero);
  }
  return fecha;
}

// "15 de diciembre"
export function textoFecha(fecha: Date): string {
  return new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long' }).format(fecha);
}
