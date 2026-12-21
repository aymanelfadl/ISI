import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { navigation, siteFixture } from '../navigation.fixture';
import { SiteFooter } from './site-footer';

function setupFooter(content: unknown) {
  TestBed.configureTestingModule({
    imports: [SiteFooter],
    providers: [{ provide: PUBLIC_CONTENT, useValue: content }, provideRouter([])],
  });
  const fixture = TestBed.createComponent(SiteFooter);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

it('organise les colonnes, la marque et les mentions avec un contenu complet', () => {
  const host = setupFooter({
    ...siteFixture,
    contact: {
      email: 'master.isi@example.org',
      whatsappLink: 'https://wa.me/212600000000',
      mobile: '+212 6 00 00 00 00',
      footerAddress: 'Km 8, route d’El Jadida\nCasablanca',
      googleMapsLink: 'https://maps.example.org/',
      itineraryLink: 'https://maps.example.org/dir',
    },
    links: {
      student_portal: {
        key: 'student_portal',
        label: 'Espace étudiant',
        short_label: null,
        url: 'https://portal.example.org/',
      },
      university: {
        key: 'university',
        label: 'Site de l’université',
        short_label: 'UH2C',
        url: 'https://univ.example.org/',
      },
      linkedin: {
        key: 'linkedin',
        label: 'LinkedIn',
        short_label: null,
        url: 'https://linkedin.example.org/',
      },
      credit: {
        key: 'credit',
        label: 'aelfadl',
        short_label: null,
        url: 'https://credit.example.org/',
      },
    },
    sections: {
      'site.identity': {
        heading: 'Master ISI',
        details: {
          faculty: 'Faculté des Sciences Aïn Chock',
          university: 'Université Hassan II de Casablanca',
          legal: '© Master ISI / FSAC',
          credit: 'Made with ❤️ by',
        },
      },
      'site.faculty_logo': { image: 'assets/images/logo-fsac.png', alt: 'FSAC' },
      'site.footer_logo': { image: 'assets/images/logo-isi-white.png', alt: 'Master ISI' },
    },
  });

  const navs = [...host.querySelectorAll('nav')];
  expect(navs.map((nav) => nav.getAttribute('aria-label'))).toEqual([
    'Formation',
    'Communauté',
    'Liens utiles',
  ]);
  expect(navs[0].textContent).toContain('Programme');
  expect(navs[1].textContent).toContain('Alumni');
  expect(navs[2].querySelectorAll('a[target="_blank"][rel="noopener"]').length).toBe(3);

  expect(host.querySelector('.arches')).toBeNull();
  expect(host.querySelector('a.faculty')?.getAttribute('href')).toBe('https://fsac.univh2c.ma/front/');
  for (const selector of ['.institution', '.copyright > span']) {
    const links = host.querySelectorAll<HTMLAnchorElement>(
      selector + ' a[target="_blank"][rel="noopener"]',
    );
    expect([...links].map((link) => link.href)).toEqual([
      'https://fsac.univh2c.ma/front/',
      'https://univ.example.org/',
    ]);
  }

  expect(host.querySelector<HTMLAnchorElement>('.faculty')?.style.getPropertyValue('--faculty-logo')).toBe(
    "url('assets/images/logo-fsac.png')",
  );
  expect(host.querySelector('.wordmark')?.textContent?.trim()).toBe('Master ISI');
  expect(host.querySelector('address a[href="mailto:master.isi@example.org"]')).toBeTruthy();
  const whatsapp = host.querySelector('.contact-col a[href="https://wa.me/212600000000"]');
  expect(whatsapp?.textContent).toContain('+212 6 00 00 00 00');
  expect(whatsapp?.getAttribute('target')).toBe('_blank');
  expect(host.querySelector('address a[href^="tel:"]')).toBeNull();
  expect(host.querySelector('.legal address a[href="https://wa.me/212600000000"]')).toBeTruthy();
  expect(host.querySelector('.utility-links abbr')?.textContent?.trim()).toBe('UH2C');
  expect(host.querySelector('.copyright')?.textContent).toContain('© Master ISI / FSAC');
  expect(host.querySelector('.copyright small a')?.textContent?.trim()).toBe('aelfadl');
});

it('masque la colonne Contact et conserve les routes supplémentaires avec un contenu partiel', () => {
  const host = setupFooter({
    ...siteFixture,
    navigation: [...navigation, { path: 'recherche', label: 'Recherche', icon: 'microscope' }],
  });

  expect(host.querySelector('.contact-col')).toBeNull();
  expect(host.querySelector('.master-logo')).toBeNull();
  expect(host.querySelector('nav[aria-label="Communauté"]')?.textContent).toContain('Recherche');
});
