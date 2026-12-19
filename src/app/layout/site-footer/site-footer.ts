import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';

@Component({
  selector: 'isi-site-footer',
  imports: [RouterLink, Icon],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.css',
})
export class SiteFooter {
  readonly site = inject(PUBLIC_CONTENT);
  readonly identity = this.site.sections['site.identity'];
  readonly portal = this.site.links['student_portal'];

  readonly links = this.site.navigation.filter((link) => link.path);
  readonly contact = this.site.contact;
}
