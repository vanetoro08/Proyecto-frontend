import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { Icono } from '../../compartido/icono/icono';
import { DatosLugares } from '../datos-lugares';
import { ErrorUbicacion, Geolocalizacion } from '../geolocalizacion';
import { Lugar, Posicion } from '../lugar';
import { MapaLugares } from '../mapa-lugares/mapa-lugares';
import { TarjetaLugar } from '../tarjeta-lugar/tarjeta-lugar';

// En qué paso va la sección
type Paso = 'pidiendo' | 'buscar' | 'ubicando' | 'cargando' | 'listo' | 'denegado' | 'error';

// Sección "Lugares cerca de ti" de la página de Viajes.
// Toma la latitud y longitud de la persona y recomienda lugares de interés cercanos.
@Component({
  imports: [ReactiveFormsModule, Icono, MapaLugares, TarjetaLugar],
  selector: 'app-lugares-cercanos',
  styleUrl: './lugares-cercanos.css',
  templateUrl: './lugares-cercanos.html',
})
export class LugaresCercanos {
  private geolocalizacion = inject(Geolocalizacion);
  private datos = inject(DatosLugares);

  protected readonly paso = signal<Paso>('pidiendo');
  protected readonly mensajeError = signal('');
  protected readonly centro = signal<Posicion | null>(null);
  protected readonly sitio = signal('');
  protected readonly lugares = signal<Lugar[]>([]);
  protected readonly enfocado = signal<Lugar | null>(null);

  protected readonly busqueda = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(3)],
  });

  // Lo último que se intentó, para que "Reintentar" haga lo mismo
  private ultimoIntento: () => Promise<void> = () => this.usarMiUbicacion();

  // No se pide el permiso apenas abre la página: se pide cuando la persona toca el botón
  async usarMiUbicacion() {
    this.ultimoIntento = () => this.usarMiUbicacion();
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
    } catch {
      this.mostrarError('No cargaron los lugares. Puede ser tu conexión; inténtalo otra vez.');
    }
  }

  private mostrarError(mensaje: string) {
    this.mensajeError.set(mensaje);
    this.paso.set('error');
  }
}
