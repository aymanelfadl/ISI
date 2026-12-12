import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteHeader } from './layout/site-header/site-header';
import { SiteFooter } from './layout/site-footer/site-footer';

@Component({
  selector: 'app-root',
  imports: [SiteHeader, RouterOutlet, SiteFooter],
  template: `
    <isi-site-header #header />
    <div [inert]="header.menuOpen()">
      <main><router-outlet /></main>
      <isi-site-footer />
    </div>
  `,
})
export class App {}
