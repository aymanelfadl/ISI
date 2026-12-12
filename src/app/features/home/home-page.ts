import { Component } from '@angular/core';
import { CampusHero } from './sections/campus-hero/campus-hero';
import { ProgrammeOverview } from './sections/programme-overview/programme-overview';
import { FacultyIntroduction } from './sections/faculty-introduction/faculty-introduction';
import { AlumniTestimonials } from './sections/alumni-testimonials/alumni-testimonials';
import { IndustryPartners } from './sections/industry-partners/industry-partners';
import { AdmissionInvitation } from './sections/admission-invitation/admission-invitation';
import { NewsList } from '../news/news-list/news-list';

@Component({
  imports: [
    CampusHero,
    ProgrammeOverview,
    FacultyIntroduction,
    NewsList,
    AlumniTestimonials,
    IndustryPartners,
    AdmissionInvitation,
  ],
  styleUrl: './home-page.css',
  template: `
    <isi-campus-hero />
    <isi-programme-overview />
    <isi-faculty-introduction />
    @defer (on viewport; prefetch on idle) {
      <isi-news-list [homepage]="true" />
    } @placeholder {
      <div class="news-placeholder" aria-hidden="true"></div>
    }
    @defer (on viewport; prefetch on idle) {
      <isi-alumni-testimonials />
    } @placeholder {
      <div class="alumni-placeholder" aria-hidden="true"></div>
    }
    <isi-industry-partners />
    <isi-admission-invitation />
  `,
})
export class HomePage {}
