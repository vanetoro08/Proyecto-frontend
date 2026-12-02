import { Service, computed, inject, signal } from '@angular/core';
import { Cookies } from './cookies';

export type Decision = 'todas' | 'necesarias';

const COOKIE_DECISION = 'vaquita-cookies';
const DIAS_DECISION = 180;

// Guarda qué decidió la persona en el aviso de cookies.
// La decisión misma es una cookie "necesaria": sin ella el aviso saldría siempre.
@Service()
export class Consentimiento {
  private cookies = inject(Cookies);

  private readonly decisionGuardada = signal(this.leerDecision());
  readonly decision = this.decisionGuardada.asReadonly();

  // true solo si aceptó todas: ahí sí se pueden guardar cookies de preferencias
  readonly permitePreferencias = computed(() => this.decision() === 'todas');

  // Avisa a quien quiera borrar sus cookies cuando la persona dice "solo necesarias"
  private readonly alRechazar: (() => void)[] = [];

  decidir(decision: Decision): void {
    this.cookies.guardar(COOKIE_DECISION, decision, DIAS_DECISION);
    this.decisionGuardada.set(decision);
    if (decision === 'necesarias') this.alRechazar.forEach((borrar) => borrar());
  }

  // "Borrar mis cookies" en Mi perfil: borra las de preferencias y también la decisión.
  // Como la decisión vuelve a null, el aviso de cookies aparece otra vez para elegir de nuevo.
  reiniciar(): void {
    this.alRechazar.forEach((borrar) => borrar());
    this.cookies.borrar(COOKIE_DECISION);
    this.decisionGuardada.set(null);
  }

  // Cada servicio que guarda cookies de preferencias registra cómo borrarlas
  registrarLimpieza(borrar: () => void): void {
    this.alRechazar.push(borrar);
  }

  private leerDecision(): Decision | null {
    const valor = this.cookies.leer(COOKIE_DECISION);
    return valor === 'todas' || valor === 'necesarias' ? valor : null;
  }
}
