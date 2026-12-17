import { Icon } from '@shared/ui/icon/icon';
import { Component, inject, input, signal } from '@angular/core';
import { Session } from './session';

@Component({
  imports: [Icon],
  selector: 'admin-login',
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  readonly site = input.required<string>();
  readonly visible = signal(false);
  readonly session = inject(Session);
}
