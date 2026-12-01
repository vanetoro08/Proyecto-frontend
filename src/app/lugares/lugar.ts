// Un punto del mapa: la ubicación de la persona o el centro de una búsqueda
export interface Posicion {
  lat: number;
  lng: number;
  precision?: number; // margen de error en metros (solo cuando viene del GPS)
}

// Un lugar de interés cercano (viene de la API de Wikipedia)
export interface Lugar {
  id: string;
  nombre: string;
  descripcion: string;
  lat: number;
  lng: number;
  distanciaKm: number;
  imagen: string | null;
  enlace: string; // artículo de Wikipedia para leer más
}
