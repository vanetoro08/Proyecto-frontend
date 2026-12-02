import { Posicion } from './lugar';

const RADIO_TIERRA_KM = 6371;

// Distancia en línea recta entre dos puntos (fórmula de Haversine).
// La Tierra es redonda, así que no sirve restar las coordenadas y ya.
export function distanciaKm(a: Posicion, b: Posicion): number {
  const radianes = (grados: number) => (grados * Math.PI) / 180;
  const dLat = radianes(b.lat - a.lat);
  const dLng = radianes(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radianes(a.lat)) * Math.cos(radianes(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * RADIO_TIERRA_KM * Math.asin(Math.sqrt(h));
}

// 0.8 -> "800 m"; 12.34 -> "12 km"
export function textoDistancia(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${Math.round(km)} km`;
}
