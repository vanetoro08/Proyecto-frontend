// Funciones pequeñas de texto y números que usan varias páginas

// "Kate Ceballos" -> "KC"
export function iniciales(nombre: string): string {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('');
}

// Cuánto se lleva de una meta, de 0 a 100 y sin decimales
export function porcentaje(llevan: number, meta: number): number {
  if (meta <= 0) return 0;
  return Math.min(100, Math.round((llevan / meta) * 100));
}

// Correo sin espacios y en minúscula, para compararlo siempre igual
export function normalizarCorreo(correo: string): string {
  return correo.trim().toLowerCase();
}
