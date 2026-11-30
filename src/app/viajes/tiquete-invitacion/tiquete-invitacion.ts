import { Component, input, output } from '@angular/core';
import { DineroPipe } from '../../compartido/dinero-pipe';
import { Invitacion } from '../../compartido/modelos';

// Invitación a un viaje con forma de pase de abordar
@Component({
  imports: [DineroPipe],
  selector: 'app-tiquete-invitacion',
  styleUrl: './tiquete-invitacion.css',
  templateUrl: './tiquete-invitacion.html',
})
export class TiqueteInvitacion {
  invitacion = input.required<Invitacion>();
  // true mientras se guarda la respuesta, para no aceptar dos veces
  procesando = input(false);

  aceptar = output<void>();
  rechazar = output<void>();
}
