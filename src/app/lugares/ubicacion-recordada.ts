import { Service, inject } from '@angular/core';
import { Consentimiento } from '../compartido/consentimiento';
import { Cookies } from '../compartido/cookies';
import { Posicion } from './lugar';

const COOKIE_UBICACION = 'vaquita-ubicacion';
const DIAS = 1; // la ubicación cambia, así que solo se recuerda un día

export interface UbicacionGuardada {
  centro: Posicion;
  sitio: string;
}

// Recuerda en una cookie el último sitio donde se buscaron lugares,
// solo si la persona aceptó todas las cookies.
@Service()
export class UbicacionRecordada {
  private cookies = inject(Cookies);
  private consentimiento = inject(Consentimiento);

  constructor() {
    // Si después elige "solo las necesarias", esta cookie se borra
    this.consentimiento.registrarLimpieza(() => this.cookies.borrar(COOKIE_UBICACION));
  }

  leer(): UbicacionGuardada | null {
    if (!this.consentimiento.permitePreferencias()) return null;
    const texto = this.cookies.leer(COOKIE_UBICACION);
    if (!texto) return null;
    try {
      return JSON.parse(texto) as UbicacionGuardada;
    } catch {
      return null;
    }
  }

  guardar(centro: Posicion, sitio: string): void {
    if (!this.consentimiento.permitePreferencias()) return;
    // Solo latitud y longitud con 4 decimales (unos 10 m): no hace falta más precisión
    const redondeado = { lat: +centro.lat.toFixed(4), lng: +centro.lng.toFixed(4) };
    this.cookies.guardar(COOKIE_UBICACION, JSON.stringify({ centro: redondeado, sitio }), DIAS);
  }

  // "Olvidar mi ubicación" en Mi perfil
  olvidar(): void {
    this.cookies.borrar(COOKIE_UBICACION);
  }
}
