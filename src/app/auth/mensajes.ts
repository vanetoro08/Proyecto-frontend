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
  // Errores de Firestore
  'permission-denied': 'Firestore no dio permiso. Revisa que las reglas de firestore.rules estén publicadas en Firebase',
  unavailable: 'No hay conexión. Revisa tu internet e inténtalo de nuevo',
  'failed-precondition': 'Firestore necesita un índice para esta consulta. Abre la consola del navegador y sigue el enlace del error',
  unauthenticated: 'Tu sesión se cerró. Vuelve a iniciar sesión',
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
  if (control.hasError('maxlength')) {
    return `Debe tener máximo ${control.getError('maxlength').requiredLength} caracteres`;
  }
  if (control.hasError('min')) return `El valor mínimo es ${control.getError('min').min}`;
  if (control.hasError('max')) return `El valor máximo es ${control.getError('max').max}`;
  return null;
}
