import { Component, inject } from '@angular/core';
import { Consentimiento } from '../consentimiento';

// Aviso que aparece abajo hasta que la persona decide qué cookies acepta
@Component({
  selector: 'app-aviso-cookies',
  styleUrl: './aviso-cookies.css',
  templateUrl: './aviso-cookies.html',
})
export class AvisoCookies {
  protected readonly consentimiento = inject(Consentimiento);
}
