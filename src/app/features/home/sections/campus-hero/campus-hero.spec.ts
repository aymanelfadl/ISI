import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { siteFixture } from '../../../../layout/navigation.fixture';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { CampusHero } from './campus-hero';

it('affiche le diplôme et les liens avant le chargement du carnet', async () => {
  TestBed.configureTestingModule({
    imports: [CampusHero],
    providers: [
      provideRouter([]),
      {
        provide: PUBLIC_CONTENT,
        useValue: {
          links: { university: { url: 'https://univ.example.org/' } },
          sections: {
            ...siteFixture.sections,
            'home.programme': {},
            'home.hero': {
              eyebrow: 'Bienvenue dans votre prochain chapitre.',
              heading: 'Master ISI',
              body: 'Un lieu pour apprendre, expérimenter et construire ensemble',
              details: { degree: 'Ingénierie des Systèmes Intelligents', discover: 'Découvrir' },
              primary: '/programme',
              primary_label: 'Explorer le programme',
              secondary: '/admission',
              secondary_label: 'Admission',
            },
          },
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(CampusHero);
  await fixture.whenStable();

  const hero: HTMLElement = fixture.nativeElement;
  expect(hero.textContent).toContain('Bienvenue dans votre prochain chapitre.');
  expect(hero.querySelector('h1')?.textContent).toContain('Master ISI');
  expect(hero.textContent).toContain('Un lieu pour apprendre, expérimenter et construire ensemble');
  const institutions = hero.querySelectorAll<HTMLAnchorElement>(
    '.faculty a[target="_blank"][rel="noopener"]',
  );
  expect([...institutions].map((a) => [a.textContent?.trim(), a.href])).toEqual([
    ['Faculté des Sciences Aïn Chock', 'https://fsac.univh2c.ma/front/'],
    ['Université Hassan II de Casablanca', 'https://univ.example.org/'],
  ]);
  expect(hero.textContent).toContain('Ingénierie des Systèmes Intelligents');
  expect(hero.querySelector('a[href="/programme"]')?.textContent).toContain(
    'Explorer le programme',
  );
  const brochure = hero.querySelector<HTMLButtonElement>('button.admission');
  expect(brochure?.textContent).toContain('Brochure');
  expect(brochure?.textContent).not.toContain('Admission');
  expect(hero.querySelector('iframe')).toBeNull();
  expect(hero.querySelector('a[href="#parcours"]')?.textContent).toContain('Découvrir');

  const dialog = hero.querySelector<HTMLDialogElement>('dialog')!;
  dialog.showModal = vi.fn(() => dialog.setAttribute('open', ''));
  brochure?.click();
  fixture.detectChanges();
  expect(dialog.showModal).toHaveBeenCalled();
  expect(hero.querySelector('iframe')?.getAttribute('src')).toBe('/master-isi-3d.html');
  expect(hero.querySelector('iframe')?.getAttribute('title')).toBe('Brochure Master ISI en 3D');
});
