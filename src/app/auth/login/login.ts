import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Avisos } from '../../compartido/avisos';
import { Icono } from '../../compartido/icono/icono';
import { BotonGoogle } from '../boton-google/boton-google';
import { mensajeDeCampo, mensajeDeError } from '../mensajes';
import { Sesion } from '../sesion';

@Component({
  imports: [ReactiveFormsModule, RouterLink, Icono, BotonGoogle],
  selector: 'app-login',
  templateUrl: './login.html',
})

export class Login implements OnInit{
  private fb = inject(NonNullableFormBuilder);
  private sesion = inject(Sesion);
  private avisos = inject(Avisos);
  private router = inject(Router);
  private ruta = inject(ActivatedRoute);

  // Correo de quien ya tiene una sesión abierta en esta pestaña, o null
  protected readonly sesionAbierta = computed(() => this.sesion.usuario()?.email ?? null);
  
  // true mientras Firebase responde, para no enviar dos veces
  enviando = signal(false);
  
  formulario = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  
  error(campo: 'email' | 'password') {
    return mensajeDeCampo(this.formulario.controls[campo]);
  }
  
  async enviar() {
    if (this.formulario.invalid) return;
    this.enviando.set(true);
    const { email, password } = this.formulario.getRawValue();
    try {
      await this.sesion.iniciarSesion(email, password);
      this.avisos.mostrar('Bienvenido ' + email);
      await this.router.navigate(['/app']);
    } catch (error) {
      this.avisos.mostrar(mensajeDeError(error), 'error');
    } finally {
      this.enviando.set(false);
    }
  }
  
  async entrarConGoogle() {
    this.enviando.set(true);
    try {
      const nombre = await this.sesion.entrarConGoogle(false);
      this.avisos.mostrar('Bienvenido de nuevo ' + nombre);
      await this.router.navigate(['/app']);
    } catch (error) {
      this.avisos.mostrar(mensajeDeError(error), 'error');
    } finally {
      this.enviando.set(false);
    }
  }

  // Solo entra directo cuando la persona viene del enlace de verificación del correo.
  // Si ya había una sesión abierta, se le muestra el aviso para que decida.
  async ngOnInit() {
    const vieneDelCorreo = this.ruta.snapshot.queryParamMap.has('verificado');
    if (vieneDelCorreo && (await this.sesion.yaVerifico())) {
      this.avisos.mostrar('Correo verificado. ¡Bienvenido!');
      await this.router.navigate(['/app']);
    }
  }

  protected async continuar() {
    await this.router.navigate(['/app']);
  }

  protected async usarOtraCuenta() {
    await this.sesion.cerrarSesion();
    this.formulario.reset();
  }
}
