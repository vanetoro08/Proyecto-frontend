import { Component, inject, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import Sortable from 'sortablejs';
import { Avisos } from '../../compartido/avisos';
import { Icono } from '../../compartido/icono/icono';
import { ListaArrastrable } from '../../compartido/lista-arrastrable';
import { DatosLugares } from '../datos-lugares';
import { ErrorUbicacion, Geolocalizacion } from '../geolocalizacion';
import { Lugar, Posicion } from '../lugar';
import { MapaLugares } from '../mapa-lugares/mapa-lugares';
import { MiLista } from '../mi-lista';
import { UbicacionRecordada } from '../ubicacion-recordada';
import { TarjetaLugar } from '../tarjeta-lugar/tarjeta-lugar';

// En qué paso va la sección
type Paso = 'pidiendo' | 'buscar' | 'ubicando' | 'cargando' | 'listo' | 'denegado' | 'error';

// Sección "Lugares cerca de ti" de la página de Viajes.
// Toma la latitud y longitud de la persona y recomienda lugares de interés cercanos.
@Component({
  imports: [ReactiveFormsModule, JsonPipe, Icono, ListaArrastrable, MapaLugares, TarjetaLugar],
  selector: 'app-lugares-cercanos',
  styleUrl: './lugares-cercanos.css',
  templateUrl: './lugares-cercanos.html',
})
export class LugaresCercanos {
  private geolocalizacion = inject(Geolocalizacion);
  private datos = inject(DatosLugares);
  private avisos = inject(Avisos);
  private recordada = inject(UbicacionRecordada);
  protected readonly miLista = inject(MiLista);

  // Las postales funcionan como el "banco" del taller: se copian (clone),
  // no reciben nada (put: false) y no se reordenan (sort: false)
  protected readonly opcionesPostales: Sortable.Options = {
    group: { name: 'lugares', pull: 'clone', put: false },
    sort: false,
    animation: 200,
    ghostClass: 'fantasma',
    // Si la postal cayó en otra lista, la original vuelve a su sitio en lugar de la copia
    onEnd: (evento) => {
      if (evento.to !== evento.from && evento.clone.parentNode) {
        evento.clone.replaceWith(evento.item);
      }
    },
  };

  protected readonly paso = signal<Paso>('pidiendo');
  protected readonly mensajeError = signal('');
  protected readonly centro = signal<Posicion | null>(null);
  protected readonly sitio = signal('');
  protected readonly lugares = signal<Lugar[]>([]);
  protected readonly enfocado = signal<Lugar | null>(null);
  // true cuando los lugares salen de la ubicación guardada en la cookie
  protected readonly desdeCookie = signal(false);

  protected readonly busqueda = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(3)],
  });
  // (ngSubmit) solo funciona en un <form> con [formGroup]. Sin esto, el navegador
  // enviaba el formulario a la manera antigua y recargaba la página.
  protected readonly formularioBusqueda = new FormGroup({ busqueda: this.busqueda });

  // Lo último que se intentó, para que "Reintentar" haga lo mismo
  private ultimoIntento: () => Promise<void> = () => this.usarMiUbicacion();

  constructor() {
    // Si hay una ubicación guardada en la cookie, se usa sin volver a pedir permiso
    const guardada = this.recordada.leer();
    if (guardada) {
      this.desdeCookie.set(true);
      void this.cargarAlrededor(guardada.centro, guardada.sitio);
    } else {
      void this.usarSiYaDioPermiso();
    }
  }

  // Si la persona ya dio el permiso antes (por ejemplo, fue a Préstamos y volvió),
  // no se le vuelve a preguntar: se busca su ubicación de una vez.
  private async usarSiYaDioPermiso() {
    try {
      const permiso = await navigator.permissions.query({ name: 'geolocation' });
      if (permiso.state === 'granted') await this.usarMiUbicacion();
    } catch {
      // Algunos navegadores no tienen navigator.permissions: se queda la pregunta normal
    }
  }

  // No se pide el permiso apenas abre la página: se pide cuando la persona toca el botón
  async usarMiUbicacion() {
    this.ultimoIntento = () => this.usarMiUbicacion();
    this.desdeCookie.set(false);
    this.paso.set('ubicando');
    try {
      const posicion = await this.geolocalizacion.obtenerPosicion();
      await this.cargarAlrededor(posicion);
    } catch (error) {
      if (error instanceof ErrorUbicacion && error.motivo === 'denegado') {
        this.paso.set('denegado');
      } else {
        this.mostrarError(error instanceof Error ? error.message : 'No pudimos ver tu ubicación.');
      }
    }
  }

  protected prefieroBuscar() {
    this.paso.set('buscar');
  }

  protected async buscar() {
    if (this.busqueda.invalid) {
      this.busqueda.markAsTouched();
      return;
    }
    const texto = this.busqueda.value.trim();
    this.ultimoIntento = () => this.buscar();
    this.desdeCookie.set(false);
    this.paso.set('cargando');
    try {
      const resultado = await firstValueFrom(this.datos.buscarSitio(texto));
      if (!resultado) {
        this.mostrarError(`No encontramos "${texto}". Prueba con otro nombre.`);
        return;
      }
      await this.cargarAlrededor(resultado.posicion, resultado.nombre);
    } catch {
      this.mostrarError('No cargaron los lugares. Puede ser tu conexión; inténtalo otra vez.');
    }
  }

  protected reintentar() {
    void this.ultimoIntento();
  }

  protected enfocar(lugar: Lugar) {
    this.enfocado.set(lugar);
  }

  protected agregar(lugar: Lugar) {
    if (this.miLista.agregar(lugar)) this.avisos.mostrar(`${lugar.nombre} quedó en tu lista`);
  }

  // Trae el nombre del sitio y los lugares cercanos a la vez
  private async cargarAlrededor(centro: Posicion, nombre?: string) {
    this.paso.set('cargando');
    this.centro.set(centro);
    this.enfocado.set(null);
    try {
      const [sitio, lugares] = await Promise.all([
        nombre ? Promise.resolve(nombre) : firstValueFrom(this.datos.nombreDelSitio(centro)),
        firstValueFrom(this.datos.cercanos(centro)),
      ]);
      this.sitio.set(sitio);
      this.lugares.set(lugares);
      this.paso.set('listo');
      this.recordada.guardar(centro, sitio);
    } catch {
      this.mostrarError('No cargaron los lugares. Puede ser tu conexión; inténtalo otra vez.');
    }
  }

  private mostrarError(mensaje: string) {
    this.mensajeError.set(mensaje);
    this.paso.set('error');
  }
}
