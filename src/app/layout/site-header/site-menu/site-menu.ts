import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { Component, computed, inject, output, signal } from '@angular/core';
import { isActive, Router, RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';

@Component({
  selector: 'isi-site-menu',
  imports: [RouterLink, Icon],
  templateUrl: './site-menu.html',
  styleUrl: './site-menu.css',
})
export class SiteMenu {
  readonly site = inject(PUBLIC_CONTENT);
  readonly identity = this.site.sections['site.identity'];
  readonly portal = this.site.links['student_portal'];

  private readonly router = inject(Router);
  readonly links = this.site.navigation.map((link) => ({
    ...link,
    current: isActive('/' + link.path, this.router, { paths: link.path ? 'subset' : 'exact' }),
  }));
  readonly itineraryLink = this.site.contact.itineraryLink;
  readonly navigate = output<void>();
  readonly destination = signal<number | null>(null);

  // The SVG line runs from the first station to the last, with equal gaps.
  readonly routeClip = computed(() => {
    const current = this.links.findIndex((link) => link.current());
    const from = Math.max(0, current);
    const to = this.destination() ?? from;
    const step = 100 / Math.max(1, this.links.length - 1);
    const left = Math.min(from, to) * step;
    const right = 100 - Math.max(from, to) * step;
    return `inset(-10% ${right}% -10% ${left}%)`;
  });
}
