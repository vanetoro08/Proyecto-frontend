import { Service } from '@angular/core';

const SEGUNDOS_POR_DIA = 60 * 60 * 24;

// Leer, guardar y borrar cookies con document.cookie.
// A diferencia de localStorage, una cookie tiene fecha de vencimiento
// y el navegador la borra sola cuando se cumple.
@Service()
export class Cookies {
  leer(nombre: string): string | null {
    // document.cookie es un solo texto: "a=1; b=2; c=3"
    const encontrada = document.cookie
      .split('; ')
      .find((cookie) => cookie.startsWith(`${nombre}=`));
    return encontrada ? decodeURIComponent(encontrada.slice(nombre.length + 1)) : null;
  }

  guardar(nombre: string, valor: string, dias: number): void {
    const partes = [
      // encodeURIComponent evita que comas, punto y coma o tildes dañen la cookie
      `${nombre}=${encodeURIComponent(valor)}`,
      `max-age=${dias * SEGUNDOS_POR_DIA}`,
      'path=/',
      // La cookie no viaja cuando otra página nos hace peticiones
      'SameSite=Lax',
    ];
    // En https (cuando publiquen la página) solo se envía por conexión segura
    if (location.protocol === 'https:') partes.push('Secure');
    document.cookie = partes.join('; ');
  }

  borrar(nombre: string): void {
    document.cookie = `${nombre}=; max-age=0; path=/`;
  }
}
