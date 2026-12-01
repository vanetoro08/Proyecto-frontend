import { Service, inject, signal } from '@angular/core';
import {
  GoogleAuthProvider,
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { auth } from './firebase';
import { Usuarios } from './usuarios';

// Resultado de revisar si alguien puede entrar a la parte privada
export type Acceso = 'permitido' | 'sin-sesion' | 'sin-verificar' | 'google-sin-registro';

// Toda la lógica de cuentas: registro, inicio de sesión, Google y cierre de sesión
@Service()
export class Sesion {
  private usuarios = inject(Usuarios);

  // Usuario con sesión abierta, o null si no hay nadie
  readonly usuario = signal<User | null>(null);

  // Se cumple cuando Firebase ya revisó si había una sesión guardada en el navegador
  private readonly revisada: Promise<void>;

  constructor() {
    this.revisada = new Promise((listo) => {
      onAuthStateChanged(auth, (usuario) => {
        this.usuario.set(usuario);
        listo();
      });
    });
  }

  async registrar(nombre: string, email: string, password: string): Promise<void> {
    const credenciales = await createUserWithEmailAndPassword(auth, email, password);
    // Crear perfil en Firestore
    await this.usuarios.crearPerfil(credenciales.user.uid, email, nombre);
    // Envío de correo de verificación. El enlace trae de vuelta a /login?verificado=1,
    // y solo en ese caso el login entra solo a la parte privada
    await sendEmailVerification(credenciales.user, { url: `${location.origin}/login?verificado=1` });
  }

  async iniciarSesion(email: string, password: string): Promise<void> {
    const credenciales = await signInWithEmailAndPassword(auth, email, password);
    // Verifica si el email está verificado
    if (!credenciales.user.emailVerified) {
      await signOut(auth); // Cierra sesión si no está verificado
      throw new Error('Por favor verifica tu correo electrónico antes de continuar');
    }
  }

  // Devuelve el nombre de la persona para darle la bienvenida
  async entrarConGoogle(esRegistro: boolean): Promise<string> {
    const proveedor = new GoogleAuthProvider();
    proveedor.setCustomParameters({ prompt: 'select_account' });

    const credenciales = await signInWithPopup(auth, proveedor);
    const usuario = credenciales.user;
    const nombre = usuario.displayName || 'Usuario de Google';
    const perfil = await this.usuarios.obtener(usuario.uid);

    if (esRegistro) {
      if (perfil) {
        await signOut(auth);
        throw new Error('Esta cuenta ya está registrada. Por favor inicia sesión');
      }
      await this.usuarios.crearPerfil(usuario.uid, usuario.email ?? '', nombre);
    } else if (!perfil) {
      await signOut(auth);
      throw new Error('Esta cuenta no está registrada. Por favor regístrate primero');
    }
    return nombre;
  }

  async cerrarSesion(): Promise<void> {
    await signOut(auth);
  }

  // La usa el guard antes de dejar entrar a una ruta protegida
  async revisarAcceso(): Promise<Acceso> {
    await this.revisada;
    const usuario = auth.currentUser;
    if (!usuario) return 'sin-sesion';

    const esUsuarioGoogle = usuario.providerData.some((p) => p.providerId === 'google.com');
    if (esUsuarioGoogle) {
      // Los de Google deben existir en Firestore
      if (await this.usuarios.obtener(usuario.uid)) return 'permitido';
      await signOut(auth);
      return 'google-sin-registro';
    }

    // Los de correo y contraseña deben haber verificado el correo
    if (usuario.emailVerified) return 'permitido';
    await signOut(auth);
    return 'sin-verificar';
  }

  // Al volver del enlace del correo: actualiza el usuario y revisa si ya verificó
  async yaVerifico(): Promise<boolean> {
    await this.revisada;
    const usuario = auth.currentUser;
    if (!usuario) return false;
    await usuario.reload();
    return usuario.emailVerified;
  }
}
