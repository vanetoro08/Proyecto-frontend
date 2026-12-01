import { Service, inject } from '@angular/core';
import { User } from 'firebase/auth';
import {
  DocumentData,
  Query,
  QueryDocumentSnapshot,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { Observable, map } from 'rxjs';
import { db } from '../auth/firebase';
import { Sesion } from '../auth/sesion';
import { Usuarios } from '../auth/usuarios';
import { Aporte, Invitacion, Viaje } from '../compartido/modelos';
import { normalizarCorreo } from '../compartido/formato';

// Lo que llena la persona en el formulario de Nuevo viaje
export interface DatosNuevoViaje {
  nombre: string;
  lugar: string;
  moneda: string;
  meta: number;
  aportePorPersona: number;
  invitados: string[]; // correos
}

// Todo lo que Viajes lee y escribe en Firestore.
// Las lecturas devuelven Observables que se actualizan solos (onSnapshot):
// si alguien aporta o acepta una invitación, la pantalla cambia sin recargar.
@Service()
export class DatosViajes {
  private sesion = inject(Sesion);
  private usuarios = inject(Usuarios);

  private readonly viajes = collection(db, 'Viajes');
  private readonly invitaciones = collection(db, 'Invitaciones');

  // ---------- Lecturas ----------

  // Viajes donde la persona ya es participante, del más nuevo al más viejo
  misViajes$(): Observable<Viaje[]> {
    const consulta = query(this.viajes, where('participantes', 'array-contains', this.usuario().uid));
    return escuchar<Viaje>(consulta).pipe(
      map((viajes) => viajes.sort((a, b) => (b.creadoEn?.toMillis() ?? 0) - (a.creadoEn?.toMillis() ?? 0))),
    );
  }

  // Invitaciones que le llegaron y todavía no responde
  misInvitaciones$(): Observable<Invitacion[]> {
    const consulta = query(
      this.invitaciones,
      where('paraEmail', '==', normalizarCorreo(this.usuario().email ?? '')),
      where('estado', '==', 'pendiente'),
    );
    return escuchar<Invitacion>(consulta);
  }

  // Aportes de un viaje (subcolección Viajes/{id}/Aportes)
  aportesDe$(viajeId: string): Observable<Aporte[]> {
    return escuchar<Aporte>(query(collection(db, 'Viajes', viajeId, 'Aportes')));
  }

  // ---------- Escrituras ----------
  // Cada una usa un writeBatch: o se guardan todos los cambios o ninguno.

  // Crea el viaje y una invitación por cada correo
  async crearViaje(datos: DatosNuevoViaje): Promise<string> {
    const usuario = this.usuario();
    const nombre = await this.nombreDe(usuario);
    const invitados = [...new Set(datos.invitados.map(normalizarCorreo))];
    const lote = writeBatch(db);

    const refViaje = doc(this.viajes);
    lote.set(refViaje, {
      nombre: datos.nombre.trim(),
      lugar: datos.lugar.trim(),
      moneda: datos.moneda,
      meta: datos.meta,
      aportePorPersona: datos.aportePorPersona,
      recaudado: 0,
      creadorId: usuario.uid,
      creadorNombre: nombre,
      participantes: [usuario.uid],
      nombres: { [usuario.uid]: nombre },
      invitados,
      creadoEn: serverTimestamp(),
    });

    for (const correo of invitados) {
      lote.set(doc(this.invitaciones, `${refViaje.id}_${correo}`), {
        viajeId: refViaje.id,
        nombreViaje: datos.nombre.trim(),
        lugar: datos.lugar.trim(),
        moneda: datos.moneda,
        meta: datos.meta,
        aportePorPersona: datos.aportePorPersona,
        deUsuarioId: usuario.uid,
        deNombre: nombre,
        paraEmail: correo,
        estado: 'pendiente',
        creadoEn: serverTimestamp(),
      });
    }

    await lote.commit();
    return refViaje.id;
  }

  // Aceptar: la persona entra a participantes y sale de invitados.
  // Rechazar: solo sale de invitados.
  async responderInvitacion(invitacion: Invitacion, aceptar: boolean): Promise<void> {
    const usuario = this.usuario();
    const lote = writeBatch(db);
    const refViaje = doc(this.viajes, invitacion.viajeId);

    lote.update(doc(this.invitaciones, invitacion.id), {
      estado: aceptar ? 'aceptada' : 'rechazada',
    });

    if (aceptar) {
      lote.update(refViaje, {
        participantes: arrayUnion(usuario.uid),
        invitados: arrayRemove(invitacion.paraEmail),
        [`nombres.${usuario.uid}`]: await this.nombreDe(usuario),
      });
    } else {
      lote.update(refViaje, { invitados: arrayRemove(invitacion.paraEmail) });
    }

    await lote.commit();
  }

  // Guarda el aporte y suma el monto al total del viaje.
  // increment() suma en el servidor, así dos aportes al tiempo no se pisan.
  async aportar(viajeId: string, monto: number): Promise<void> {
    const usuario = this.usuario();
    const lote = writeBatch(db);

    lote.set(doc(collection(db, 'Viajes', viajeId, 'Aportes')), {
      usuarioId: usuario.uid,
      usuarioNombre: await this.nombreDe(usuario),
      monto,
      fecha: serverTimestamp(),
    });
    lote.update(doc(this.viajes, viajeId), { recaudado: increment(monto) });

    await lote.commit();
  }

  // ---------- Ayudantes ----------

  // El guard ya revisó la sesión, pero si por algo no hay usuario se avisa claro
  private usuario(): User {
    const usuario = this.sesion.usuario();
    if (!usuario) throw new Error('Tu sesión se cerró. Vuelve a iniciar sesión');
    return usuario;
  }

  // El nombre de los usuarios de correo vive en Firestore, no en Firebase Auth
  private async nombreDe(usuario: User): Promise<string> {
    const perfil = await this.usuarios.obtener(usuario.uid);
    return perfil?.nombre ?? usuario.displayName ?? usuario.email ?? 'Alguien';
  }
}

// Convierte una consulta de Firestore en un Observable que avisa cada vez que cambia.
// Al dejar de escucharlo (cuando se destruye el componente), se cancela onSnapshot.
function escuchar<T extends { id: string }>(consulta: Query<DocumentData>): Observable<T[]> {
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
function convertir<T extends { id: string }>(documento: QueryDocumentSnapshot<DocumentData>): T {
  return { id: documento.id, ...documento.data({ serverTimestamps: 'estimate' }) } as T;
}
