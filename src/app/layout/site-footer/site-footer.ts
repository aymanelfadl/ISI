import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { navigation } from '../navigation';
import contact from '@mock/contact.json';

@Component({
  selector: 'isi-site-footer',
  imports: [RouterLink, Icon],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.css',
})
export class SiteFooter {
  readonly links = navigation.filter((link) => link.path);
  readonly contact = contact;
}
