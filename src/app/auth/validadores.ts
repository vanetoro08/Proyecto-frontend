import { ValidatorFn } from '@angular/forms';

// Validador del formulario completo: password y confirmar deben ser iguales
export const contrasenasIguales: ValidatorFn = (formulario) => {
  const password = formulario.get('password')?.value;
  const confirmar = formulario.get('confirmar')?.value;
  return password === confirmar ? null : { noCoinciden: true };
};
