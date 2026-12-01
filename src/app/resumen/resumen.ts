import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { combineLatest, map, of, switchMap } from 'rxjs';
import { Sesion } from '../auth/sesion';
import { DineroPipe } from '../compartido/dinero-pipe';
import { CARGANDO, Carga, conEstado } from '../compartido/estado-carga';
import { porcentaje } from '../compartido/formato';
import { Icono } from '../compartido/icono/icono';
import { Aporte, Prestamo, Viaje } from '../compartido/modelos';
import { acreedorDe, deudorDe, nombreDeudor, proximaCuota, textoFecha, valorCuota } from '../prestamos/calculos';
import { DatosPrestamos } from '../prestamos/datos-prestamos';
import { BarraAlcancia } from '../viajes/barra-alcancia/barra-alcancia';
import { DatosViajes } from '../viajes/datos-viajes';

// Viajes con todos sus aportes, para sumar lo que puso cada quien
interface ViajeConAportes {
  viaje: Viaje;
  aportes: Aporte[];
}

// Cuota que viene, para la lista "Lo que viene"
interface CuotaProxima {
  id: string;
  fecha: Date;
  texto: string;
  valor: number;
  debo: boolean;
}

// Página /app/resumen: cómo van tus viajes y tus cuentas, en un solo lugar
@Component({
  imports: [RouterLink, DineroPipe, Icono, BarraAlcancia],
  selector: 'app-resumen',
  styleUrl: './resumen.css',
  templateUrl: './resumen.html',
})
export class Resumen {
  private datosViajes = inject(DatosViajes);
  private datosPrestamos = inject(DatosPrestamos);
  private sesion = inject(Sesion);

  private readonly miId = computed(() => this.sesion.usuario()?.uid);

  // Por cada viaje se escuchan sus aportes; combineLatest los junta en un solo arreglo
  private readonly viajes = toSignal(
    this.datosViajes.misViajes$().pipe(
      switchMap((viajes) =>
        viajes.length === 0
          ? of<ViajeConAportes[]>([])
          : combineLatest(
              viajes.map((viaje) =>
                this.datosViajes.aportesDe$(viaje.id).pipe(map((aportes) => ({ viaje, aportes }))),
              ),
            ),
      ),
      conEstado(),
    ),
    { initialValue: CARGANDO as Carga<ViajeConAportes[]> },
  );

  private readonly prestamos = toSignal(this.datosPrestamos.mios$().pipe(conEstado()), {
    initialValue: CARGANDO as Carga<Prestamo[]>,
  });

  protected readonly cargando = computed(
    () => this.viajes().estado === 'cargando' || this.prestamos().estado === 'cargando',
  );
  // Motivo del primer error, o null si todo cargó
  protected readonly fallo = computed(() => {
    const viajes = this.viajes();
    const prestamos = this.prestamos();
    if (viajes.estado === 'error') return viajes.mensaje;
    if (prestamos.estado === 'error') return prestamos.mensaje;
    return null;
  });

  private readonly listaViajes = computed(() => {
    const viajes = this.viajes();
    return viajes.estado === 'listo' ? viajes.datos : [];
  });

  private readonly activos = computed(() => {
    const prestamos = this.prestamos();
    return prestamos.estado === 'listo' ? prestamos.datos.filter((p) => p.estado === 'activo') : [];
  });

  // ---------- Cifras ----------

  protected readonly totalAportado = computed(() =>
    this.listaViajes()
      .flatMap(({ aportes }) => aportes)
      .filter((aporte) => aporte.usuarioId === this.miId())
      .reduce((suma, aporte) => suma + aporte.monto, 0),
  );

  protected readonly metasCumplidas = computed(
    () => this.listaViajes().filter(({ viaje }) => viaje.recaudado >= viaje.meta).length,
  );

  protected readonly totalViajes = computed(() => this.listaViajes().length);

  // Lo que falta por pagar de un préstamo activo
  private saldo(prestamo: Prestamo): number {
    return Math.max(0, prestamo.monto - valorCuota(prestamo.monto, prestamo.cuotas) * prestamo.cuotasPagadas);
  }

  protected readonly debo = computed(() =>
    this.activos()
      .filter((p) => deudorDe(p) === this.miId())
      .reduce((suma, p) => suma + this.saldo(p), 0),
  );

  protected readonly meDeben = computed(() =>
    this.activos()
      .filter((p) => deudorDe(p) !== this.miId())
      .reduce((suma, p) => suma + this.saldo(p), 0),
  );

  // El viaje sin completar que va más avanzado
  protected readonly masCerca = computed(() => {
    const pendientes = this.listaViajes()
      .map(({ viaje }) => ({ viaje, avance: porcentaje(viaje.recaudado, viaje.meta) }))
      .filter(({ avance }) => avance < 100)
      .sort((a, b) => b.avance - a.avance);
    return pendientes[0] ?? null;
  });

  // Próximas 4 cuotas, de la más cercana a la más lejana
  protected readonly proximas = computed<CuotaProxima[]>(() =>
    this.activos()
      .map((prestamo) => {
        const fecha = proximaCuota(prestamo);
        if (!fecha) return null;
        const debo = deudorDe(prestamo) === this.miId();
        return {
          id: prestamo.id,
          fecha,
          debo,
          valor: valorCuota(prestamo.monto, prestamo.cuotas),
          texto: debo
            ? `Le pagas a ${acreedorDe(prestamo).nombre ?? 'alguien'} el ${textoFecha(fecha)}`
            : `${nombreDeudor(prestamo)} te paga el ${textoFecha(fecha)}`,
        };
      })
      .filter((cuota): cuota is CuotaProxima => cuota !== null)
      .sort((a, b) => a.fecha.getTime() - b.fecha.getTime())
      .slice(0, 4),
  );
}
