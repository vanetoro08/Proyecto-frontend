import type { Timestamp } from 'firebase/firestore';

// Formas de los datos que se guardan en Firestore.
// Los dos las usamos: si alguien necesita un campo nuevo, se habla
// antes y se agrega aquí, para no romper la parte del otro.

// ---------- Viajes ----------

// Colección "Viajes"
export interface Viaje {
  id: string;
  nombre: string;
  lugar: string;
  moneda: string; // 'COP', 'USD', ...
  meta: number; // monto total que quieren juntar
  aportePorPersona: number;
  creadorId: string;
  creadorNombre: string;
  participantes: string[]; // ids de los usuarios que aceptaron
  creadoEn: Timestamp;
}

export type EstadoInvitacion = 'pendiente' | 'aceptada' | 'rechazada';

// Colección "Invitaciones"
export interface Invitacion {
  id: string;
  viajeId: string;
  nombreViaje: string;
  deUsuarioId: string;
  deNombre: string;
  paraEmail: string;
  estado: EstadoInvitacion;
  creadoEn: Timestamp;
}

// Subcolección "Viajes/{viajeId}/Aportes"
export interface Aporte {
  id: string;
  usuarioId: string;
  usuarioNombre: string;
  monto: number;
  fecha: Timestamp;
}

// ---------- Préstamos ----------

export type TipoPrestamo = 'pedir' | 'prestar';
export type FrecuenciaPago = 'semanal' | 'quincenal' | 'mensual';
export type EstadoPrestamo = 'esperando' | 'activo' | 'pagado' | 'cancelado';

// Colección "Prestamos"
export interface Prestamo {
  id: string;
  tipo: TipoPrestamo; // si quien lo publicó pide o presta
  autorId: string;
  autorNombre: string;
  contraparteId: string | null; // quien aceptó; null mientras espera
  contraparteNombre: string | null;
  monto: number;
  motivo: string;
  cuotas: number;
  cuotasPagadas: number;
  frecuencia: FrecuenciaPago;
  estado: EstadoPrestamo;
  creadoEn: Timestamp;
}
