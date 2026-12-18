import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { navigation } from '../navigation';

@Component({
  selector: 'isi-site-footer',
  imports: [RouterLink, Icon],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.css',
})
export class SiteFooter {
  readonly links = navigation.filter((link) => link.path);
  readonly contact = inject(PUBLIC_CONTENT).contact;
}
