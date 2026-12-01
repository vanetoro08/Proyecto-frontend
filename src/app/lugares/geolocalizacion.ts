import { Service } from '@angular/core';
import { Posicion } from './lugar';

export type MotivoErrorUbicacion = 'sin-soporte' | 'denegado' | 'no-disponible' | 'tiempo';

// Error con el motivo, para que la página sepa qué mostrar
export class ErrorUbicacion extends Error {
  constructor(
    readonly motivo: MotivoErrorUbicacion,
    mensaje: string,
  ) {
    super(mensaje);
  }
}

// Los mismos mensajes del taller del polígono, según el código del error
const MENSAJES: Record<number, [MotivoErrorUbicacion, string]> = {
  1: ['denegado', 'Permiso denegado. Activa la ubicación en el navegador.'],
  2: ['no-disponible', 'No se pudo determinar la ubicación.'],
  3: ['tiempo', 'Se agotó el tiempo de espera.'],
};

// Envuelve navigator.geolocation en una promesa para poder usar await
@Service()
export class Geolocalizacion {
  obtenerPosicion(): Promise<Posicion> {
    return new Promise((resolver, rechazar) => {
      if (!('geolocation' in navigator)) {
        rechazar(new ErrorUbicacion('sin-soporte', 'Tu navegador no soporta geolocalización.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude, accuracy } = pos.coords;
          resolver({ lat: latitude, lng: longitude, precision: accuracy });
        },
        (err) => {
          const [motivo, mensaje] = MENSAJES[err.code] ?? ['no-disponible', 'Error desconocido.'];
          rechazar(new ErrorUbicacion(motivo, mensaje));
        },
        // Igual que en el taller: alta precisión, máximo 10 s y sin usar una posición vieja
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
      );
    });
  }
}
