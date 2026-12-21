import { Component, input } from '@angular/core';

@Component({
  selector: 'isi-icon',
  template: '',
  host: {
    class: 'icon',
    'aria-hidden': 'true',
    '[style.--svg]': 'iconUrl()',
  },
})
export class Icon {
  name = input.required<string>();
  iconUrl() {
    if (!/^[a-z0-9-]+$/.test(this.name())) return 'none';
    return `var(--isi-${this.name()}, url("assets/icons/phosphor/${this.name()}-duotone.svg"))`;
  }
}
