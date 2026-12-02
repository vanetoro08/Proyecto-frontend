import { Service, signal } from '@angular/core';
import { User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { PerfilUsuario } from './usuario';

// Guarda y consulta los perfiles de usuario en Firestore
@Service()
export class Usuarios {
  // Nombre de quien tiene la sesión abierta. Lo leen el encabezado y Mi perfil:
  // cuando se cambia en el perfil, el saludo de arriba cambia también.
  readonly nombreActual = signal('');

  // Crear perfil de usuario (cuando se registra)
  async crearPerfil(userId: string, email: string, nombre: string): Promise<void> {
    await setDoc(doc(db, 'Usuarios', userId), {
      email,
      nombre,
      createdAt: serverTimestamp(),
    });
  }

  // Obtener los datos del usuario, o null si no tiene perfil
  async obtener(userId: string): Promise<PerfilUsuario | null> {
    const documento = await getDoc(doc(db, 'Usuarios', userId));
    return documento.exists() ? (documento.data() as PerfilUsuario) : null;
  }

  // Trae el nombre de Firestore y lo deja en nombreActual
  async cargarNombre(usuario: User): Promise<void> {
    const perfil = await this.obtener(usuario.uid);
    this.nombreActual.set(perfil?.nombre ?? usuario.displayName ?? usuario.email?.split('@')[0] ?? '');
  }

  async actualizarNombre(userId: string, nombre: string): Promise<void> {
    await updateDoc(doc(db, 'Usuarios', userId), { nombre });
    this.nombreActual.set(nombre);
  }
}
