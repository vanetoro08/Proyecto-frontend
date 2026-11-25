import { Service, signal } from '@angular/core';

export type TipoAviso = 'exito' | 'error';

export interface Aviso {
  id: number;
  texto: string;
  tipo: TipoAviso;
}

// Mensajes cortos que aparecen en una esquina y se van solos (antes era Toastify)
@Service()
export class Avisos {
  readonly lista = signal<Aviso[]>([]);
  private siguienteId = 0;

  mostrar(texto: string, tipo: TipoAviso = 'exito') {
    const aviso: Aviso = { id: this.siguienteId++, texto, tipo };
    this.lista.update((avisos) => [...avisos, aviso]);
    setTimeout(() => this.cerrar(aviso.id), 4000);
  }

  cerrar(id: number) {
    this.lista.update((avisos) => avisos.filter((aviso) => aviso.id !== id));
  }
}
