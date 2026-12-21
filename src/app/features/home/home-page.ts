import { RouterLink } from '@angular/router';
import {
  PUBLIC_CONTENT,
  pageContentProvider,
  PublishedPages,
  type HomeFeed,
} from '@shared/supabase/published';
import { inject, Component, signal, afterNextRender, DestroyRef } from '@angular/core';
import { CampusHero } from './sections/campus-hero/campus-hero';
import { ProgrammeOverview } from './sections/programme-overview/programme-overview';
import { FacultyIntroduction } from './sections/faculty-introduction/faculty-introduction';
import { AlumniTestimonials } from './sections/alumni-testimonials/alumni-testimonials';
import { IndustryPartners } from './sections/industry-partners/industry-partners';
import { AdmissionInvitation } from './sections/admission-invitation/admission-invitation';
import { NewsCarousel } from './sections/news-carousel/news-carousel';

@Component({
  providers: [pageContentProvider],
  imports: [
    RouterLink,
    CampusHero,
    ProgrammeOverview,
    FacultyIntroduction,
    NewsCarousel,
    AlumniTestimonials,
    IndustryPartners,
    AdmissionInvitation,
  ],
  styleUrl: './home-page.css',
  template: `
    @if (!hasSections) {
      <section class="wrap empty">
        <h1>{{ site.pages['home']?.heading || 'Accueil' }}</h1>
        @if (!site.failures.has('site_sections')) {
          <p>Aucune rubrique publiée.</p>
        }
        <nav>
          @for (link of site.navigation; track link.path) {
            @if (link.path) {
              <a [routerLink]="'/' + link.path">{{ link.label }}</a>
            }
          }
        </nav>
      </section>
    }
    @if (site.sections['home.hero']) {
      <isi-campus-hero />
    }
    @if (site.sections['home.programme']) {
      <isi-programme-overview />
    }
    @if (site.sections['home.faculty']) {
      <isi-faculty-introduction />
    }
    @let more = feed();
    @if (!more) {
      @if (site.sections['home.news']) {
        <div class="news-placeholder" aria-hidden="true"></div>
      }
      @if (site.sections['home.reviews']) {
        <div class="alumni-placeholder" aria-hidden="true"></div>
      }
      @if (site.sections['home.partners']) {
        <div class="partner-placeholder" aria-hidden="true"></div>
      }
    }
    @if (site.sections['home.news'] && more?.homeNews.length) {
      @defer (on viewport; prefetch on idle) {
        <isi-news-carousel [articles]="more!.homeNews" />
      } @placeholder {
        <div class="news-placeholder" aria-hidden="true"></div>
      }
    }
    @if (site.sections['home.reviews'] && more?.homeReviews.length) {
      @defer (on viewport; prefetch on idle) {
        <isi-alumni-testimonials [testimonials]="more!.homeReviews" />
      } @placeholder {
        <div class="alumni-placeholder" aria-hidden="true"></div>
      }
    }
    @if (site.sections['home.partners'] && more?.homePartners.length) {
      @defer (on viewport; prefetch on idle) {
        <isi-industry-partners [partners]="more!.homePartners" />
      } @placeholder {
        <div class="partner-placeholder" aria-hidden="true"></div>
      }
    }
    @if (site.sections['home.admission']) {
      <isi-admission-invitation />
    }
  `,
})
export class HomePage {
  readonly site = inject(PUBLIC_CONTENT);
  private readonly pages = inject(PublishedPages, { optional: true });
  readonly feed = signal<HomeFeed | null>(this.pages ? null : this.site);

  constructor() {
    const pages = this.pages;
    pages?.feedFailures.set(new Set());
    if (!pages || !['news', 'reviews', 'partners'].some((key) => this.site.sections['home.' + key]))
      return;
    const ref = inject(DestroyRef);
    afterNextRender(async () => {
      try {
        const feed = await pages.get('feed');
        if (ref.destroyed) return;
        pages.feedFailures.set(feed.failures);
        this.feed.set(feed);
      } catch {
        if (ref.destroyed) return;
        pages.feedFailures.set(new Set(['articles', 'employers', 'testimonials']));
        this.feed.set(this.site);
      }
    });
  }

  get hasSections() {
    const feed = this.feed();
    return (
      ['hero', 'programme', 'faculty', 'admission'].some(
        (key) => this.site.sections['home.' + key],
      ) ||
      (this.site.sections['home.news'] && (!feed || feed.homeNews.length)) ||
      (this.site.sections['home.reviews'] && (!feed || feed.homeReviews.length)) ||
      (this.site.sections['home.partners'] && (!feed || feed.homePartners.length))
    );
  }
}
