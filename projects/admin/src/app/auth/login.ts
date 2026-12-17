import { Component, inject } from '@angular/core';
import { Session } from './session';

@Component({
  selector: 'admin-login',
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  readonly session = inject(Session);
}
