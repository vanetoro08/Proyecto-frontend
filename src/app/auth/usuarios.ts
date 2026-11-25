import { Service } from '@angular/core';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { PerfilUsuario } from './usuario';

// Guarda y consulta los perfiles de usuario en Firestore
@Service()
export class Usuarios {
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
}
