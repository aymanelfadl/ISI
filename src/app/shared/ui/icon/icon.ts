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
    return 'url("assets/icons/phosphor/' + this.name() + '-duotone.svg")';
  }
}
