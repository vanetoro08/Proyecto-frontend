import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Sesion } from '../../auth/sesion';
import { ConversorMoneda } from '../../conversor/conversor-moneda';
import { DatosMonedas } from '../../conversor/datos-monedas';
import { conEstado } from '../../compartido/estado-carga';
import { mensajeDeCampo, mensajeDeError } from '../../auth/mensajes';
import { Avisos } from '../../compartido/avisos';
import { normalizarCorreo } from '../../compartido/formato';
import { Icono } from '../../compartido/icono/icono';
import { DatosViajes } from '../datos-viajes';
import { aporteDentroDeMeta } from './validadores';

// Si la API de monedas no responde, al menos se puede escoger entre estas
const MONEDAS_BASICAS = ['COP', 'USD', 'EUR', 'MXN'];

// Nombre de la moneda en español: "COP" -> "peso colombiano".
// Si el código no es válido, Intl lanza un error; en ese caso se deja el código tal cual
const nombresEnEspanol = new Intl.DisplayNames('es', { type: 'currency' });
function nombreMoneda(codigo: string): string {
  try {
    return nombresEnEspanol.of(codigo) ?? codigo;
  } catch {
    return codigo;
  }
}

// Adornos que pone "Decóralo" alrededor del nombre, uno distinto por clic
const ADORNOS = ['✦', '★', '♡', '~'];

// Correo con forma válida (lo mismo que revisa Validators.email, pero para la lista)
const FORMA_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Página /app/viajes/nuevo: formulario para armar la vaquita
@Component({
  imports: [ReactiveFormsModule, RouterLink, ConversorMoneda, Icono],
  selector: 'app-nuevo-viaje',
  styleUrl: './nuevo-viaje.css',
  templateUrl: './nuevo-viaje.html',
})
export class NuevoViaje {
  private fb = inject(NonNullableFormBuilder);
  private datos = inject(DatosViajes);
  private sesion = inject(Sesion);
  private avisos = inject(Avisos);
  private router = inject(Router);
  private ruta = inject(ActivatedRoute);

  // Todas las monedas de la API Frankfurter (la misma lista del conversor)
  private readonly listaMonedas = toSignal(inject(DatosMonedas).monedas$().pipe(conEstado()));

  protected readonly monedas = computed(() => {
    const lista = this.listaMonedas();
    const codigos = lista?.estado === 'listo' ? lista.datos.map((m) => m.iso_code) : MONEDAS_BASICAS;
    return codigos.map((codigo) => ({ codigo, nombre: nombreMoneda(codigo) }));
  });

  protected readonly formulario = this.fb.group(
    {
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(60)]],
      moneda: ['COP', Validators.required],
      // Si viene de "Mi lista" con ?lugar=..., el lugar ya llega escrito
      lugar: [
        this.ruta.snapshot.queryParamMap.get('lugar') ?? '',
        [Validators.required, Validators.maxLength(80)],
      ],
      meta: this.fb.control<number | null>(null, [Validators.required, Validators.min(1)]),
      aportePorPersona: this.fb.control<number | null>(null, [Validators.required, Validators.min(1)]),
    },
    { validators: aporteDentroDeMeta },
  );

  // Campo para escribir un correo antes de agregarlo a la lista
  protected readonly correoNuevo = this.fb.control('');
  protected readonly invitados = signal<string[]>([]);
  protected readonly errorCorreo = signal<string | null>(null);

  protected readonly enviando = signal(false);
  // "¡Cámbialo acá!" alterna el color de fondo del formulario
  protected readonly temaAgua = signal(false);
  private adorno = 0;

  // Los valores del formulario como signal, para calcular con computed
  // y pasarle el monto y la moneda al conversor
  protected readonly valores = toSignal(this.formulario.valueChanges, {
    initialValue: this.formulario.getRawValue(),
  });

  // Cuántas personas, aportando lo mismo, completan la meta
  protected readonly personasNecesarias = computed(() => {
    const { meta, aportePorPersona } = this.valores();
    if (!meta || !aportePorPersona || aportePorPersona > meta) return null;
    return Math.ceil(meta / aportePorPersona);
  });

  protected error(campo: 'nombre' | 'lugar' | 'meta' | 'aportePorPersona'): string | null {
    const control = this.formulario.controls[campo];
    if (campo === 'aportePorPersona' && control.touched && this.formulario.hasError('aporteSuperaMeta')) {
      return 'El aporte por persona no puede ser mayor que la meta';
    }
    return mensajeDeCampo(control);
  }

  protected decorar() {
    const control = this.formulario.controls.nombre;
    // Quita el adorno anterior para no acumularlos
    const base = control.value.replace(/^[✦★♡~]\s|\s[✦★♡~]$/g, '').trim();
    if (!base) return;
    const adorno = ADORNOS[this.adorno++ % ADORNOS.length];
    control.setValue(`${adorno} ${base} ${adorno}`);
  }

  protected agregarInvitado(evento?: Event) {
    // Enter dentro del campo agrega el correo en vez de enviar el formulario
    evento?.preventDefault();
    const correo = normalizarCorreo(this.correoNuevo.value);
    if (!correo) return;

    if (!FORMA_CORREO.test(correo)) {
      this.errorCorreo.set('Escribe un correo válido');
    } else if (correo === normalizarCorreo(this.sesion.usuario()?.email ?? '')) {
      this.errorCorreo.set('Ese es tu correo; tú ya vas en el viaje');
    } else if (this.invitados().includes(correo)) {
      this.errorCorreo.set('Esa persona ya está en la lista');
    } else {
      this.invitados.update((lista) => [...lista, correo]);
      this.correoNuevo.reset();
      this.errorCorreo.set(null);
    }
  }

  protected quitarInvitado(correo: string) {
    this.invitados.update((lista) => lista.filter((c) => c !== correo));
  }

  protected cambiarTema() {
    this.temaAgua.update((valor) => !valor);
  }

  protected async crear() {
    const { nombre, lugar, moneda, meta, aportePorPersona } = this.formulario.getRawValue();
    // La segunda parte nunca pasa si el formulario es válido, pero así TypeScript
    // sabe que meta y aporte ya no son null
    if (this.formulario.invalid || meta === null || aportePorPersona === null) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    try {
      await this.datos.crearViaje({
        nombre,
        lugar,
        moneda,
        meta,
        aportePorPersona,
        invitados: this.invitados(),
      });
      this.avisos.mostrar(
        this.invitados().length > 0
          ? '¡Viaje creado! Tus invitados ya lo ven en su cuenta'
          : '¡Viaje creado!',
      );
      await this.router.navigate(['/app/viajes']);
    } catch (error) {
      this.avisos.mostrar(mensajeDeError(error), 'error');
    } finally {
      this.enviando.set(false);
    }
  }
}
