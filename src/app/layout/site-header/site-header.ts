import { Component, computed, inject, signal } from '@angular/core';
import { isActive, Router, RouterLink } from '@angular/router';
import { hero } from '@mock/home.json';
import { Icon } from '@shared/ui/icon/icon';
import { SiteMenu } from './site-menu/site-menu';

@Component({
  selector: 'isi-site-header',
  imports: [RouterLink, Icon, SiteMenu],
  templateUrl: './site-header.html',
  styleUrl: './site-header.css',
  host: {
    '[class.home]': 'home()',
    '[class.open]': 'menuOpen()',
  },
})
export class SiteHeader {
  readonly faculty = hero.faculty;
  readonly university = 'Université Hassan II';
  readonly home = isActive('/', inject(Router), { paths: 'exact' });
  private readonly openedBy = signal<'hover' | 'press' | null>(null);
  readonly menuOpen = computed(() => this.openedBy() !== null);
  readonly overPhoto = computed(() => this.home() && !this.menuOpen());

  openOnHover(event: PointerEvent) {
    if (event.pointerType === 'mouse' && !this.menuOpen()) this.openedBy.set('hover');
  }

  leaveMenu(event: PointerEvent) {
    if (event.pointerType === 'mouse' && this.openedBy() === 'hover') this.closeMenu();
  }

  toggleMenu() {
    this.openedBy.set(this.menuOpen() ? null : 'press');
  }

  closeMenu(button?: HTMLButtonElement) {
    if (!this.menuOpen()) return;
    this.openedBy.set(null);
    button?.focus({ preventScroll: true });
  }
}
