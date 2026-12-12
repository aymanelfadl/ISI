import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { navigation } from '../navigation';

@Component({
  selector: 'isi-site-header',
  imports: [RouterLink, Icon],
  templateUrl: './site-header.html',
  styleUrl: './site-header.css',
})
export class SiteHeader {
  readonly links = navigation;
  readonly menuOpen = signal(false);

  toggleMenu() {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(button: HTMLButtonElement) {
    if (this.menuOpen()) {
      this.menuOpen.set(false);
      button.focus();
    }
  }

  onResize(button: HTMLButtonElement) {
    if (button.offsetWidth === 0) this.menuOpen.set(false);
  }
}
