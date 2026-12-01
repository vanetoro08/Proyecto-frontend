import { DocumentData, Query, QueryDocumentSnapshot, onSnapshot } from 'firebase/firestore';
import { Observable } from 'rxjs';

// Convierte una consulta de Firestore en un Observable que avisa cada vez que cambia.
// Al dejar de escucharlo (cuando se destruye el componente), se cancela onSnapshot.
// (Es la misma idea de la función que tiene DatosViajes, aquí lista para reusar.)
export function escucharColeccion<T extends { id: string }>(consulta: Query<DocumentData>): Observable<T[]> {
  return new Observable<T[]>((suscriptor) =>
    onSnapshot(
      consulta,
      (resultado) => suscriptor.next(resultado.docs.map((documento) => convertir<T>(documento))),
      (error) => suscriptor.error(error),
    ),
  );
}

// Junta el id del documento con sus datos. "estimate" llena las fechas
// que el servidor todavía no ha confirmado, para que no lleguen en null.
function convertir<T>(documento: QueryDocumentSnapshot<DocumentData>): T {
  return { id: documento.id, ...documento.data({ serverTimestamps: 'estimate' }) } as T;
}
