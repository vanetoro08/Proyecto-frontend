import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Sesion } from '../auth/sesion';
import { mensajeDeCampo, mensajeDeError } from '../auth/mensajes';
import { Avisos } from '../compartido/avisos';
import { DineroPipe } from '../compartido/dinero-pipe';
import { CARGANDO, Carga, conEstado } from '../compartido/estado-carga';
import { FrecuenciaPago, Prestamo, TipoPrestamo, Viaje } from '../compartido/modelos';
import { DatosViajes } from '../viajes/datos-viajes';
import { FRECUENCIAS, OPCIONES_CUOTAS, valorCuota } from './calculos';
import { CuentaPrestamo } from './cuenta-prestamo/cuenta-prestamo';
import { DatosPrestamos } from './datos-prestamos';
import { SolicitudPrestamo } from './solicitud-prestamo/solicitud-prestamo';

// Página /app/prestamos: pedir o prestar, lo que publica tu gente y tus cuentas
@Component({
  imports: [ReactiveFormsModule, DineroPipe, CuentaPrestamo, SolicitudPrestamo],
  selector: 'app-prestamos',
  styleUrl: './prestamos.css',
  templateUrl: './prestamos.html',
})
export class Prestamos {
  private fb = inject(NonNullableFormBuilder);
  private datos = inject(DatosPrestamos);
  private datosViajes = inject(DatosViajes);
  private sesion = inject(Sesion);
  private avisos = inject(Avisos);
  private ruta = inject(ActivatedRoute);

  protected readonly opcionesCuotas = OPCIONES_CUOTAS;
  protected readonly frecuencias = FRECUENCIAS;

  protected readonly formulario = this.fb.group({
    tipo: this.fb.control<TipoPrestamo>('pedir'),
    monto: this.fb.control<number | null>(null, [Validators.required, Validators.min(1)]),
    // Si viene de "Pide prestado" en un viaje, el motivo ya llega escrito
    motivo: [this.ruta.snapshot.queryParamMap.get('motivo') ?? '', [Validators.required, Validators.maxLength(80)]],
    cuotas: this.fb.control<number>(1),
    frecuencia: this.fb.control<FrecuenciaPago>('quincenal'),
  });

  protected readonly valores = toSignal(this.formulario.valueChanges, {
    initialValue: this.formulario.getRawValue(),
  });

  protected readonly pedir = computed(() => this.valores().tipo === 'pedir');

  // Vista previa: "6 cuotas de $83.334"
  protected readonly cuota = computed(() => {
    const { monto, cuotas } = this.valores();
    return monto && cuotas ? valorCuota(monto, cuotas) : null;
  });

  // ---------- Datos de Firestore ----------

  private readonly abiertos = toSignal(this.datos.abiertos$().pipe(conEstado()), {
    initialValue: CARGANDO as Carga<Prestamo[]>,
  });

  protected readonly mios = toSignal(this.datos.mios$().pipe(conEstado()), {
    initialValue: CARGANDO as Carga<Prestamo[]>,
  });

  private readonly viajes = toSignal(this.datosViajes.misViajes$().pipe(conEstado()), {
    initialValue: CARGANDO as Carga<Viaje[]>,
  });

  // "Tu gente": las personas con las que compartes algún viaje
  private readonly migente = computed(() => {
    const viajes = this.viajes();
    const yo = this.sesion.usuario()?.uid;
    if (viajes.estado !== 'listo') return new Set<string>();
    return new Set(viajes.datos.flatMap((viaje) => viaje.participantes).filter((id) => id !== yo));
  });

  // Solicitudes y ofertas abiertas de tu gente (nunca las propias)
  protected readonly deMiGente = computed<Carga<Prestamo[]>>(() => {
    const abiertos = this.abiertos();
    if (abiertos.estado !== 'listo') return abiertos;
    const gente = this.migente();
    return { estado: 'listo', datos: abiertos.datos.filter((p) => gente.has(p.autorId)) };
  });

  // Primero lo activo y lo que espera; lo pagado o cancelado al final
  protected readonly cuentas = computed(() => {
    const mios = this.mios();
    if (mios.estado !== 'listo') return [];
    const orden = { activo: 0, esperando: 1, pagado: 2, cancelado: 3 };
    return [...mios.datos].sort((a, b) => orden[a.estado] - orden[b.estado]).slice(0, 8);
  });

  protected readonly publicando = signal(false);
  // Id del préstamo que se está guardando, para apagar solo sus botones
  protected readonly ocupado = signal<string | null>(null);

  protected error(campo: 'monto' | 'motivo'): string | null {
    return mensajeDeCampo(this.formulario.controls[campo]);
  }

  protected async publicar() {
    const { tipo, monto, motivo, cuotas, frecuencia } = this.formulario.getRawValue();
    if (this.formulario.invalid || monto === null) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.publicando.set(true);
    try {
      await this.datos.publicar({ tipo, monto, motivo, cuotas, frecuencia });
      this.avisos.mostrar(tipo === 'pedir' ? 'Solicitud publicada. Tu gente ya la puede ver' : 'Oferta publicada');
      this.formulario.reset();
    } catch (error) {
      this.avisos.mostrar(mensajeDeError(error), 'error');
    } finally {
      this.publicando.set(false);
    }
  }

  protected aceptar(prestamo: Prestamo) {
    void this.ejecutar(prestamo, () => this.datos.aceptar(prestamo), '¡Listo! Ya quedó en tus cuentas');
  }

  protected cancelar(prestamo: Prestamo) {
    void this.ejecutar(prestamo, () => this.datos.cancelar(prestamo), 'Publicación cancelada');
  }

  protected pagar(prestamo: Prestamo) {
    const ultima = prestamo.cuotasPagadas + 1 === prestamo.cuotas;
    void this.ejecutar(prestamo, () => this.datos.pagarCuota(prestamo), ultima ? '¡Pagaste todo!' : 'Cuota registrada');
  }

  // Las tres acciones hacen lo mismo: apagar botones, guardar y avisar
  private async ejecutar(prestamo: Prestamo, accion: () => Promise<void>, exito: string) {
    this.ocupado.set(prestamo.id);
    try {
      await accion();
      this.avisos.mostrar(exito);
    } catch (error) {
      this.avisos.mostrar(mensajeDeError(error), 'error');
    } finally {
      this.ocupado.set(null);
    }
  }
}
