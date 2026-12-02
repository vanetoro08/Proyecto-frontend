import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import { distanciaKm } from './distancia';
import { Lugar, Posicion } from './lugar';

const WIKIPEDIA = 'https://es.wikipedia.org/w/api.php';
const NOMINATIM = 'https://nominatim.openstreetmap.org/reverse';
const RADIO_METROS = 10000; // lo máximo que deja buscar Wikipedia
const MAXIMO_LUGARES = 6; // los 6 más cercanos; más alargaban la página y Mi lista

// Tipos de punto de Wikipedia que no son "lugares de interés" (países, departamentos...)
const TIPOS_DESCARTADOS = ['country', 'adm1st', 'adm2nd', 'adm3rd', 'city'];

// Forma de la respuesta de Wikipedia (solo lo que usamos)
interface PaginaWikipedia {
  pageid: number;
  title: string;
  description?: string;
  coordinates?: { lat: number; lon: number; type?: string }[];
  thumbnail?: { source: string };
}
interface RespuestaWikipedia {
  query?: { pages?: Record<string, PaginaWikipedia> };
}
interface RespuestaNominatim {
  address?: { city?: string; town?: string; village?: string; state?: string };
}

// Busca lugares de interés cerca de un punto usando la API pública de Wikipedia
// (artículos que tienen coordenadas) y el nombre del sitio con Nominatim (OpenStreetMap).
@Service()
export class DatosLugares {
  private http = inject(HttpClient);

  cercanos(centro: Posicion): Observable<Lugar[]> {
    const parametros = {
      action: 'query',
      format: 'json',
      origin: '*', // necesario para que Wikipedia acepte la petición desde el navegador
      generator: 'geosearch',
      ggscoord: `${centro.lat}|${centro.lng}`,
      ggsradius: RADIO_METROS,
      ggslimit: 30,
      prop: 'coordinates|pageimages|description',
      coprop: 'type',
      piprop: 'thumbnail',
      pithumbsize: 400,
    };
    return this.http.get<RespuestaWikipedia>(WIKIPEDIA, { params: parametros }).pipe(
      map((respuesta) => Object.values(respuesta.query?.pages ?? {})),
      map((paginas) =>
        paginas
          .filter((pagina) => {
            const tipo = pagina.coordinates?.[0]?.type;
            return pagina.coordinates?.length && !TIPOS_DESCARTADOS.includes(tipo ?? '');
          })
          .map((pagina) => aLugar(pagina, centro))
          .sort((a, b) => a.distanciaKm - b.distanciaKm)
          .slice(0, MAXIMO_LUGARES),
      ),
    );
  }

  // Busca un destino por nombre y devuelve sus coordenadas
  buscarSitio(texto: string): Observable<{ nombre: string; posicion: Posicion } | null> {
    const parametros = {
      action: 'query',
      format: 'json',
      origin: '*',
      generator: 'search',
      gsrsearch: texto,
      gsrlimit: 5,
      prop: 'coordinates',
    };
    return this.http.get<RespuestaWikipedia>(WIKIPEDIA, { params: parametros }).pipe(
      map((respuesta) => {
        const conCoordenadas = Object.values(respuesta.query?.pages ?? {}).find((p) => p.coordinates?.length);
        if (!conCoordenadas?.coordinates) return null;
        const { lat, lon } = conCoordenadas.coordinates[0];
        return { nombre: conCoordenadas.title, posicion: { lat, lng: lon } };
      }),
    );
  }

  // "Manizales, Caldas". Si falla no pasa nada: el nombre es solo un detalle
  nombreDelSitio(posicion: Posicion): Observable<string> {
    const parametros = {
      format: 'jsonv2',
      lat: posicion.lat,
      lon: posicion.lng,
      zoom: 10,
      'accept-language': 'es',
    };
    return this.http.get<RespuestaNominatim>(NOMINATIM, { params: parametros }).pipe(
      map(({ address }) =>
        [address?.city ?? address?.town ?? address?.village, address?.state].filter(Boolean).join(', '),
      ),
      catchError(() => of('')),
    );
  }
}

function aLugar(pagina: PaginaWikipedia, centro: Posicion): Lugar {
  // El filter de arriba ya garantiza que hay coordenadas
  const { lat, lon } = pagina.coordinates?.[0] ?? { lat: centro.lat, lon: centro.lng };
  return {
    id: String(pagina.pageid),
    nombre: pagina.title,
    descripcion: pagina.description ?? '',
    lat,
    lng: lon,
    distanciaKm: distanciaKm(centro, { lat, lng: lon }),
    imagen: pagina.thumbnail?.source ?? null,
    enlace: `https://es.wikipedia.org/?curid=${pagina.pageid}`,
  };
}
