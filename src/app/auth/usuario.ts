import type { Timestamp } from 'firebase/firestore';

// Perfil que se guarda en Firestore, en la colección "Usuarios"
export interface PerfilUsuario {
  email: string;
  nombre: string;
  createdAt?: Timestamp; // los perfiles muy viejos pueden no tenerla
}
