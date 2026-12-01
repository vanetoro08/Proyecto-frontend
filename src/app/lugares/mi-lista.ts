import { Service, computed, effect, inject, signal } from '@angular/core';
import { Sesion } from '../auth/sesion';
import { Lugar } from './lugar';

// Lugares que la persona guardó. Se guardan en el navegador con localStorage,
// igual que el polígono del taller, una lista por cada usuario.
@Service()
export class MiLista {
  private sesion = inject(Sesion);

  private readonly lugares = signal<Lugar[]>([]);
  readonly lista = this.lugares.asReadonly();

  // Nombre con el que se guarda en el navegador; cambia si entra otra persona
  private readonly clave = computed(() => {
    const uid = this.sesion.usuario()?.uid;
    return uid ? `mi-lista-${uid}` : null;
  });

  constructor() {
    // Cada vez que cambia la persona, se recupera su lista
    effect(() => this.lugares.set(this.recuperar(this.clave())));
  }

  tiene(id: string): boolean {
    return this.lugares().some((lugar) => lugar.id === id);
  }

  // Devuelve false si ya estaba, para poder avisar
  agregar(lugar: Lugar, posicion = this.lugares().length): boolean {
    if (this.tiene(lugar.id)) return false;
    this.actualizar((lista) => [...lista.slice(0, posicion), lugar, ...lista.slice(posicion)]);
    return true;
  }

  quitar(id: string) {
    this.actualizar((lista) => lista.filter((lugar) => lugar.id !== id));
  }

  // Cambia el orden: saca el lugar de "desde" y lo pone en "hasta"
  mover(desde: number, hasta: number) {
    this.actualizar((lista) => {
      const copia = [...lista];
      const [lugar] = copia.splice(desde, 1);
      copia.splice(hasta, 0, lugar);
      return copia;
    });
  }

  private actualizar(cambio: (lista: Lugar[]) => Lugar[]) {
    this.lugares.update(cambio);
    const clave = this.clave();
    // localStorage solo guarda texto, por eso se convierte con stringify
    if (clave) localStorage.setItem(clave, JSON.stringify(this.lugares()));
  }

  private recuperar(clave: string | null): Lugar[] {
    if (!clave) return [];
    try {
      const texto = localStorage.getItem(clave);
      return texto ? (JSON.parse(texto) as Lugar[]) : [];
    } catch {
      // Si alguien dañó el texto guardado, se empieza de cero en vez de romper la página
      return [];
    }
  }
}
