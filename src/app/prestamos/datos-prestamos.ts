import { Service, inject } from '@angular/core';
import { User } from 'firebase/auth';
import { addDoc, collection, doc, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { Observable, combineLatest, map } from 'rxjs';
import { db } from '../auth/firebase';
import { Sesion } from '../auth/sesion';
import { Usuarios } from '../auth/usuarios';
import { escucharColeccion } from '../compartido/escuchar';
import { FrecuenciaPago, Prestamo, TipoPrestamo } from '../compartido/modelos';

// Lo que se llena en el formulario de Préstamos
export interface DatosNuevoPrestamo {
  tipo: TipoPrestamo;
  monto: number;
  motivo: string;
  cuotas: number;
  frecuencia: FrecuenciaPago;
}

// Todo lo que Préstamos lee y escribe en Firestore (colección "Prestamos").
// Igual que DatosViajes: las lecturas se actualizan solas con onSnapshot.
@Service()
export class DatosPrestamos {
  private sesion = inject(Sesion);
  private usuarios = inject(Usuarios);
  private readonly prestamos = collection(db, 'Prestamos');

  // Solicitudes y ofertas que nadie ha aceptado todavía
  abiertos$(): Observable<Prestamo[]> {
    return escucharColeccion<Prestamo>(query(this.prestamos, where('estado', '==', 'esperando')));
  }

  // Préstamos donde la persona participa: los que publicó y los que aceptó.
  // Firestore no deja un "o" entre campos distintos, así que son dos consultas juntas.
  mios$(): Observable<Prestamo[]> {
    const uid = this.usuario().uid;
    return combineLatest([
      escucharColeccion<Prestamo>(query(this.prestamos, where('autorId', '==', uid))),
      escucharColeccion<Prestamo>(query(this.prestamos, where('contraparteId', '==', uid))),
    ]).pipe(
      map(([publicados, aceptados]) =>
        [...publicados, ...aceptados].sort((a, b) => (b.creadoEn?.toMillis() ?? 0) - (a.creadoEn?.toMillis() ?? 0)),
      ),
    );
  }

  async publicar(datos: DatosNuevoPrestamo): Promise<void> {
    const usuario = this.usuario();
    await addDoc(this.prestamos, {
      ...datos,
      motivo: datos.motivo.trim(),
      autorId: usuario.uid,
      autorNombre: await this.nombreDe(usuario),
      contraparteId: null,
      contraparteNombre: null,
      cuotasPagadas: 0,
      estado: 'esperando',
      creadoEn: serverTimestamp(),
      aceptadoEn: null,
    });
  }

  // "Prestarle" o "Pedirle prestado": la persona queda como contraparte
  async aceptar(prestamo: Prestamo): Promise<void> {
    const usuario = this.usuario();
    await updateDoc(doc(this.prestamos, prestamo.id), {
      estado: 'activo',
      contraparteId: usuario.uid,
      contraparteNombre: await this.nombreDe(usuario),
      aceptadoEn: serverTimestamp(),
    });
  }

  async cancelar(prestamo: Prestamo): Promise<void> {
    await updateDoc(doc(this.prestamos, prestamo.id), { estado: 'cancelado' });
  }

  // Registra que se pagó una cuota; con la última, el préstamo queda pagado
  async pagarCuota(prestamo: Prestamo): Promise<void> {
    const cuotasPagadas = prestamo.cuotasPagadas + 1;
    await updateDoc(doc(this.prestamos, prestamo.id), {
      cuotasPagadas,
      estado: cuotasPagadas === prestamo.cuotas ? 'pagado' : 'activo',
    });
  }

  private usuario(): User {
    const usuario = this.sesion.usuario();
    if (!usuario) throw new Error('Tu sesión se cerró. Vuelve a iniciar sesión');
    return usuario;
  }

  private async nombreDe(usuario: User): Promise<string> {
    const perfil = await this.usuarios.obtener(usuario.uid);
    return perfil?.nombre ?? usuario.displayName ?? usuario.email ?? 'Alguien';
  }
}
