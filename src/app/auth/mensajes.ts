import { AbstractControl } from '@angular/forms';
import { FirebaseError } from 'firebase/app';

// Traduce los errores de Firebase a mensajes para la persona
const erroresFirebase: Record<string, string> = {
  'auth/email-already-in-use': 'El email ya está en uso',
  'auth/invalid-email': 'Email inválido',
  'auth/weak-password': 'Contraseña débil',
  'auth/invalid-credential': 'Contraseña o email incorrecto',
  'auth/popup-closed-by-user': 'La ventana de inicio de sesión fue cerrada',
  'auth/cancelled-popup-request': 'Operación cancelada',
  'auth/popup-blocked': 'El navegador bloqueó la ventana de Google',
  'auth/account-exists-with-different-credential': 'Ya existe una cuenta con este correo usando otro método',
};

export function mensajeDeError(error: unknown): string {
  if (error instanceof FirebaseError) {
    return erroresFirebase[error.code] ?? 'Algo salió mal';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Algo salió mal';
}

// Mensaje del primer error de un campo, o null si no hay que mostrar nada
export function mensajeDeCampo(control: AbstractControl): string | null {
  if (!control.touched || control.valid) return null;
  if (control.hasError('required')) return 'Este campo es obligatorio';
  if (control.hasError('email')) return 'Escribe un correo válido';
  if (control.hasError('minlength')) {
    return `Debe tener mínimo ${control.getError('minlength').requiredLength} caracteres`;
  }
  return null;
}
