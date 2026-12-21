import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FSAC_URL } from '@shared/institution-links';
import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { Icon } from '@shared/ui/icon/icon';

const FORMATION_PATHS = new Set(['', 'programme', 'admission', 'enseignants']);
const QUICK_PATHS = ['programme', 'admission', 'contact'];
const EXTERNAL_KEYS = ['student_portal', 'university', 'linkedin'] as const;

@Component({
  selector: 'isi-site-footer',
  imports: [RouterLink, Icon],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.css',
})
export class SiteFooter {
  readonly site = inject(PUBLIC_CONTENT);
  readonly facultyUrl = FSAC_URL;
  readonly identity = this.site.sections['site.identity'];
  readonly facultyLogo = this.site.sections['site.faculty_logo'];
  readonly footerLogo = this.site.sections['site.footer_logo'];
  readonly portal = this.site.links['student_portal'];
  readonly university = this.site.links['university'];
  readonly linkedin = this.site.links['linkedin'];
  readonly credit = this.site.links['credit'];
  readonly contact = this.site.contact;

  readonly formationLinks = this.site.navigation.filter((link) => FORMATION_PATHS.has(link.path));
  readonly communityLinks = this.site.navigation.filter((link) => !FORMATION_PATHS.has(link.path));
  readonly externalLinks = EXTERNAL_KEYS.flatMap((key) => {
    const link = this.site.links[key];
    return link ? [link] : [];
  });
  readonly quickLinks = QUICK_PATHS.flatMap((path) => {
    const link = this.site.navigation.find((item) => item.path === path);
    return link ? [link] : [];
  });

  readonly directionsUrl = this.contact.itineraryLink || this.contact.googleMapsLink || '';
  readonly hasContact = Boolean(
    this.contact.email ||
      this.contact.mobile ||
      this.contact.footerAddress ||
      this.directionsUrl,
  );
  readonly directionsLabel =
    this.site.sections['contact.campus']?.details?.['directions'] || 'Itinéraire';

  readonly telHref = (value: string) =>
    'tel:' + value.replaceAll(' ', '').replaceAll('-', '');

  readonly institutions = [
    { name: this.identity?.details['faculty'], url: this.facultyUrl },
    { name: this.identity?.details['university'], url: this.university?.url },
  ].filter((institution) => institution.name);
  readonly legal = this.identity?.details['legal'];
}
