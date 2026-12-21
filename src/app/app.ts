import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { PUBLIC_CONTENT, PublishedPages } from '@shared/supabase/published';
import { Router, RouterOutlet } from '@angular/router';
import { SiteHeader } from './layout/site-header/site-header';
import { SiteFooter } from './layout/site-footer/site-footer';

const notices: Record<string, { label: string; pages: string[] }> = {
  site_pages: { label: 'les pages', pages: ['*'] },
  site_sections: { label: 'les rubriques', pages: ['*'] },
  site_links: { label: 'les liens', pages: ['*'] },
  programme_items: { label: 'les informations du programme', pages: ['programme'] },
  notebook_entries: { label: 'le carnet', pages: [''] },
  module_lessons: { label: 'les leçons', pages: ['enseignants'] },
  articles: { label: 'Actualités', pages: ['', 'actualites'] },
  promotions: { label: 'Promotions', pages: ['promotions'] },
  teachers: { label: 'Enseignants', pages: ['', 'programme', 'enseignants'] },
  semesters: { label: 'Semestres', pages: ['programme', 'enseignants'] },
  tracks: { label: 'Parcours', pages: ['', 'programme', 'enseignants'] },
  modules: { label: 'Modules', pages: ['', 'programme', 'enseignants'] },
  admission_faq: { label: 'Questions fréquentes', pages: ['admission'] },
  admission_items: { label: 'Dossier d’admission', pages: ['admission'] },
  contact: { label: 'Coordonnées', pages: ['contact'] },
  employers: { label: 'Partenaires', pages: [''] },
  testimonials: { label: 'Témoignages', pages: ['', 'alumni'] },
};
@Component({
  selector: 'app-root',
  imports: [SiteHeader, RouterOutlet, SiteFooter],
  styles: [
    `
      aside {
        position: relative;
        z-index: 1;
        padding: 1rem;
        background: #fff3dd;
        text-align: center;
      }
      button {
        font-weight: 700;
        text-decoration: underline;
      }
    `,
  ],
  template: `
    <isi-site-header #header [class.at-end]="atEnd()" />
    <div [inert]="header.menuOpen()">
      @if (unavailable(); as names) {
        <aside role="alert">
          Chargement impossible pour {{ names }}.
          <button type="button" (click)="retry()">Réessayer</button>
        </aside>
      }
      <main><router-outlet /></main>
      <isi-site-footer />
      <div #pageEnd aria-hidden="true"></div>
    </div>
  `,
})
export class App {
  private readonly pageEnd = viewChild.required<ElementRef<HTMLElement>>('pageEnd');
  readonly atEnd = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      // Fractional layout pixels can put the page end just beyond the scroll limit.
      const observer = new IntersectionObserver(([entry]) => this.atEnd.set(entry.isIntersecting), {
        rootMargin: '0px 0px 1px',
      });
      observer.observe(this.pageEnd().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private readonly router = inject(Router);
  private readonly initial = inject(PUBLIC_CONTENT);
  private readonly pages = inject(PublishedPages, { optional: true });
  readonly unavailable = computed(() => {
    const path =
      this.router.lastSuccessfulNavigation()?.finalUrl?.root.children['primary']?.segments[0]
        ?.path ?? '';
    const page = this.router.routerState.snapshot.root.firstChild?.data['content'] ?? this.initial;
    const feed = !path && this.pages?.feedFailures();
    return Object.entries(notices)
      .filter(
        ([source, notice]) =>
          (page.failures.has(source) || (feed && feed.has(source))) &&
          (notice.pages.includes('*') || notice.pages.includes(path)),
      )
      .map(([, notice]) => notice.label)
      .join(', ');
  });
  retry() {
    location.reload();
  }
}
