import { Component, signal, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { Login } from '../auth/login';
import { Session } from '../auth/session';
import { groups, sections } from '../navigation';
import { Workspace } from '../data/workspace';
import { Editor } from '../shared/editor/editor';

@Component({
  selector: 'admin-root',
  imports: [Login, RouterLink, RouterLinkActive, RouterOutlet, Icon, Editor],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
  host: { '(document:keydown.escape)': 'mobile.set(false)', '(window:resize)': 'closeOnDesktop()' },
})
export class Shell {
  readonly session = inject(Session);
  readonly groups = groups;
  readonly sections = sections;
  readonly mobile = signal(false);
  readonly compact = signal(false);
  readonly query = signal('');
  readonly workspace = inject(Workspace);
  readonly site = new URL(document.baseURI).pathname === '/admin/' ? '/' : 'http://localhost:4200/';
  closeOnDesktop() {
    if (window.innerWidth > 960) this.mobile.set(false);
  }
  get matches() {
    return this.sections.filter((s) =>
      s.label.toLowerCase().includes(this.query().trim().toLowerCase()),
    );
  }
}
