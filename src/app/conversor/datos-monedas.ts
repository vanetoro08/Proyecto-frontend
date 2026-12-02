import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable, map, shareReplay } from 'rxjs';

const API = 'https://api.frankfurter.dev/v2';

// Lo mismo que devolvía obtenerMonedas() en el taller
export interface Moneda {
  iso_code: string;
  name: string;
  type?: string; // la v2 también trae criptomonedas ("crypto")
}

// Solo monedas normales: código de 3 letras (COP, USD...) y que no sean cripto.
// Códigos como "AAVE" hacen fallar a Intl, que solo acepta códigos ISO de 3 letras.
function esMonedaNormal(moneda: Moneda): boolean {
  return moneda.type !== 'crypto' && /^[A-Z]{3}$/.test(moneda.iso_code);
}

interface RespuestaTasa {
  rate: number;
}

// Conexión con la API pública Frankfurter, igual que FrankfurterApi.js del taller.
// Solo habla con la API; mostrar resultados y errores le toca al componente.
@Service()
export class DatosMonedas {
  private http = inject(HttpClient);

  // shareReplay guarda la respuesta: la lista de monedas se pide una sola vez
  private readonly monedas = this.http.get<Moneda[]>(`${API}/currencies`).pipe(
    map((monedas) => monedas.filter(esMonedaNormal).sort((a, b) => a.iso_code.localeCompare(b.iso_code))),
    shareReplay(1),
  );

  monedas$(): Observable<Moneda[]> {
    return this.monedas;
  }

  // Cuánto vale 1 unidad de "origen" en "destino"
  tasa$(origen: string, destino: string): Observable<number> {
    return this.http.get<RespuestaTasa>(`${API}/rate/${origen}/${destino}`).pipe(map((datos) => datos.rate));
  }
}
