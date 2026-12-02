import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Avisos } from '../../compartido/avisos';
import { Icono } from '../../compartido/icono/icono';
import { BotonGoogle } from '../boton-google/boton-google';
import { mensajeDeCampo, mensajeDeError } from '../mensajes';
import { Sesion } from '../sesion';
import { contrasenasIguales } from '../validadores';

@Component({
  imports: [ReactiveFormsModule, RouterLink, Icono, BotonGoogle],
  selector: 'app-registro',
  templateUrl: './registro.html',
})
export class Registro {
  private fb = inject(NonNullableFormBuilder);
  private sesion = inject(Sesion);
  private avisos = inject(Avisos);
  private router = inject(Router);

  enviando = signal(false);

  formulario = this.fb.group(
    {
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmar: ['', Validators.required],
    },
    { validators: contrasenasIguales },
  );

  error(campo: 'nombre' | 'email' | 'password') {
    return mensajeDeCampo(this.formulario.controls[campo]);
  }

  // "confirmar" tiene además el error del formulario completo
  errorConfirmar() {
    const control = this.formulario.controls.confirmar;
    if (!control.touched) return null;
    if (control.hasError('required')) return 'Este campo es obligatorio';
    if (this.formulario.hasError('noCoinciden')) return 'Las contraseñas no coinciden';
    return null;
  }

  async enviar() {
    if (this.formulario.invalid) return;
    this.enviando.set(true);
    const { nombre, email, password } = this.formulario.getRawValue();
    try {
      await this.sesion.registrar(nombre, email, password);
      this.avisos.mostrar('Bienvenido ' + nombre + '. Te enviamos un correo de verificación; ábrelo y luego inicia sesión');
      this.formulario.reset();
      await this.router.navigate(['/login']);
    } catch (error) {
      this.avisos.mostrar(mensajeDeError(error), 'error');
    } finally {
      this.enviando.set(false);
    }
  }

  async registrarConGoogle() {
    this.enviando.set(true);
    try {
      const nombre = await this.sesion.entrarConGoogle(true);
      this.avisos.mostrar('Cuenta creada. Bienvenido ' + nombre);
      await this.router.navigate(['/app']);
    } catch (error) {
      this.avisos.mostrar(mensajeDeError(error), 'error');
    } finally {
      this.enviando.set(false);
    }
  }
}
