import { RouterLink } from '@angular/router';
import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { inject, Component } from '@angular/core';
import { CampusHero } from './sections/campus-hero/campus-hero';
import { ProgrammeOverview } from './sections/programme-overview/programme-overview';
import { FacultyIntroduction } from './sections/faculty-introduction/faculty-introduction';
import { AlumniTestimonials } from './sections/alumni-testimonials/alumni-testimonials';
import { IndustryPartners } from './sections/industry-partners/industry-partners';
import { AdmissionInvitation } from './sections/admission-invitation/admission-invitation';
import { NewsCarousel } from './sections/news-carousel/news-carousel';

@Component({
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
    @if (site.sections['home.news'] && site.homeNews.length) {
      @defer (on viewport; prefetch on idle) {
        <isi-news-carousel />
      } @placeholder {
        <div class="news-placeholder" aria-hidden="true"></div>
      }
    }
    @if (site.sections['home.reviews'] && site.homeReviews.length) {
      @defer (on viewport; prefetch on idle) {
        <isi-alumni-testimonials />
      } @placeholder {
        <div class="alumni-placeholder" aria-hidden="true"></div>
      }
    }
    @if (site.sections['home.partners'] && site.homePartners.length) {
      <isi-industry-partners />
    }
    @if (site.sections['home.admission']) {
      <isi-admission-invitation />
    }
  `,
})
export class HomePage {
  readonly site = inject(PUBLIC_CONTENT);
  get hasSections() {
    return (
    ['hero', 'programme', 'faculty', 'admission'].some(
      (key) => this.site.sections['home.' + key],
    ) ||
    (this.site.sections['home.news'] && this.site.homeNews.length) ||
    (this.site.sections['home.reviews'] && this.site.homeReviews.length) ||
    (this.site.sections['home.partners'] && this.site.homePartners.length)
    );
  }
}
