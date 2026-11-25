import { Component, OnInit,inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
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

  async ngOnInit() {
    if (await this.sesion.yaVerifico()) {
      this.avisos.mostrar('Correo verificado. ¡Bienvenido!');
      await this.router.navigate(['/app']);
    }
  }
}
