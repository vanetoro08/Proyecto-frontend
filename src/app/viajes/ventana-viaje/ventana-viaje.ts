import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { distinctUntilChanged, map, switchMap } from 'rxjs';
import { Sesion } from '../../auth/sesion';
import { mensajeDeCampo, mensajeDeError } from '../../auth/mensajes';
import { Avisos } from '../../compartido/avisos';
import { DineroPipe } from '../../compartido/dinero-pipe';
import { CARGANDO, Carga, conEstado } from '../../compartido/estado-carga';
import { iniciales, porcentaje } from '../../compartido/formato';
import { Icono } from '../../compartido/icono/icono';
import { Aporte, Viaje } from '../../compartido/modelos';
import { DatosViajes } from '../datos-viajes';

// Cómo va cada persona en el viaje
interface Persona {
  clave: string;
  nombre: string;
  iniciales: string;
  puso: number;
  estado: 'completo' | 'aportando' | 'pendiente';
  esYo: boolean;
}

// Ventana con el resumen de un viaje: avance, quiénes van y el campo para aportar.
// Usa <dialog> de HTML: trae el fondo oscuro, cierra con Escape y no deja
// usar la página de atrás mientras está abierta.
@Component({
  imports: [ReactiveFormsModule, RouterLink, DineroPipe, Icono],
  selector: 'app-ventana-viaje',
  styleUrl: './ventana-viaje.css',
  templateUrl: './ventana-viaje.html',
})
export class VentanaViaje {
  private datos = inject(DatosViajes);
  private sesion = inject(Sesion);
  private avisos = inject(Avisos);

  viaje = input.required<Viaje>();
  cerrar = output<void>();

  private dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  // Aportes del viaje abierto; si cambia el viaje, se escucha el nuevo
  private readonly aportes = toSignal(
    toObservable(this.viaje).pipe(
      map((viaje) => viaje.id),
      distinctUntilChanged(),
      switchMap((id) => this.datos.aportesDe$(id).pipe(conEstado())),
    ),
    { initialValue: CARGANDO as Carga<Aporte[]> },
  );

  protected readonly avance = computed(() => porcentaje(this.viaje().recaudado, this.viaje().meta));
  protected readonly falta = computed(() => Math.max(0, this.viaje().meta - this.viaje().recaudado));
  protected readonly completa = computed(() => this.falta() === 0);

  // Altura del relleno naranja dentro de la alcancía grande (el cerdito va de y=3 a y=20)
  protected readonly yRelleno = computed(() => 20 - (17 * this.avance()) / 100);

  protected readonly personas = computed<Persona[]>(() => {
    const viaje = this.viaje();
    const aportes = this.aportes();
    const miId = this.sesion.usuario()?.uid;

    const puso = new Map<string, number>();
    if (aportes.estado === 'listo') {
      for (const aporte of aportes.datos) {
        puso.set(aporte.usuarioId, (puso.get(aporte.usuarioId) ?? 0) + aporte.monto);
      }
    }

    const participantes = viaje.participantes.map((id): Persona => {
      const nombre = viaje.nombres[id] ?? 'Alguien';
      const total = puso.get(id) ?? 0;
      return {
        clave: id,
        nombre: id === miId ? 'Tú' : nombre,
        iniciales: iniciales(nombre),
        puso: total,
        estado: total >= viaje.aportePorPersona ? 'completo' : 'aportando',
        esYo: id === miId,
      };
    });

    const pendientes = viaje.invitados.map(
      (correo): Persona => ({
        clave: correo,
        nombre: correo,
        iniciales: correo[0].toUpperCase(),
        puso: 0,
        estado: 'pendiente',
        esYo: false,
      }),
    );

    return [...participantes, ...pendientes];
  });

  // Lo que le falta a la persona para completar su parte
  protected readonly meFalta = computed(() => {
    const yo = this.personas().find((persona) => persona.esYo);
    return Math.max(0, this.viaje().aportePorPersona - (yo?.puso ?? 0));
  });

  protected readonly monto = new FormControl<number | null>(null, [
    Validators.required,
    Validators.min(1),
    // El FormControl ejecuta sus validadores apenas se crea, cuando el input "viaje"
    // todavía no ha llegado. Por eso primero se revisa que haya un monto escrito:
    // así this.falta() (que lee el viaje) solo se usa cuando ya existe.
    (control: AbstractControl): ValidationErrors | null => {
      if (control.value === null) return null;
      return control.value > this.falta() ? { superaMeta: true } : null;
    },
  ]);

  // El <form> necesita un FormGroup para que (ngSubmit) funcione;
  // sin él, Enter recargaba toda la página en vez de aportar
  protected readonly formulario = new FormGroup({ monto: this.monto });

  protected readonly enviando = signal(false);

  constructor() {
    // showModal() necesita que el <dialog> ya esté en la página
    afterNextRender(() => this.dialogo().nativeElement.showModal());
  }

  protected errorMonto(): string | null {
    if (this.monto.touched && this.monto.hasError('superaMeta')) {
      return 'Con eso pasarían la meta del viaje';
    }
    return mensajeDeCampo(this.monto);
  }

  protected cerrarVentana() {
    this.dialogo().nativeElement.close();
  }

  // Clic en el fondo oscuro: el clic cae en el <dialog> mismo, no en su contenido
  protected alHacerClic(evento: MouseEvent) {
    if (evento.target === this.dialogo().nativeElement) this.cerrarVentana();
  }

  protected async aportar() {
    if (this.monto.invalid || this.monto.value === null) {
      this.monto.markAsTouched();
      return;
    }
    this.enviando.set(true);
    try {
      await this.datos.aportar(this.viaje().id, this.monto.value);
      this.avisos.mostrar('¡Aporte registrado! La vaquita sigue creciendo');
      this.monto.reset();
    } catch (error) {
      this.avisos.mostrar(mensajeDeError(error), 'error');
    } finally {
      this.enviando.set(false);
    }
  }
}
