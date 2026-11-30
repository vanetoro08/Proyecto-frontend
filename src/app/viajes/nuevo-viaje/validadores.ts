import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// El aporte de cada persona no puede ser más grande que la meta completa
export const aporteDentroDeMeta: ValidatorFn = (grupo: AbstractControl): ValidationErrors | null => {
  const meta = grupo.get('meta')?.value as number | null;
  const aporte = grupo.get('aportePorPersona')?.value as number | null;
  if (meta == null || aporte == null) return null;
  return aporte > meta ? { aporteSuperaMeta: true } : null;
};
