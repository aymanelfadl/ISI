import { Feedback } from '../shared/feedback';
import { Changes } from '../shared/changes';
import { Component, signal, inject, ElementRef } from '@angular/core';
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
  host: {
    '(window:beforeunload)': 'warn($event)',
    '(document:keydown.escape)': 'menu(false)',
    '(window:resize)': 'closeOnDesktop()',
  },
})
export class Shell {
  readonly feedback = inject(Feedback);
  readonly changes = inject(Changes);
  private readonly element: ElementRef<HTMLElement> = inject(ElementRef);
  warn(event: BeforeUnloadEvent) {
    if (this.changes.pending) event.preventDefault();
  }
  menu(open: boolean) {
    if (open === this.mobile()) return;
    this.mobile.set(open);
    requestAnimationFrame(() => {
      this.element.nativeElement
        .querySelector<HTMLElement>(open ? 'nav a.active' : 'header .mobile')
        ?.focus();
    });
  }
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
