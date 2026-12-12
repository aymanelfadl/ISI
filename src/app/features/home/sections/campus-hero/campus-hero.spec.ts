import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CampusHero } from './campus-hero';

it('affiche le diplôme et les liens avant le chargement du carnet', async () => {
  TestBed.configureTestingModule({ imports: [CampusHero], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(CampusHero);
  await fixture.whenStable();

  const hero: HTMLElement = fixture.nativeElement;
  expect(hero.textContent).toContain('Bienvenue dans votre prochain chapitre.');
  expect(hero.querySelector('h1')?.textContent).toContain('Master ISI');
  expect(hero.textContent).toContain('Un lieu pour apprendre, expérimenter et construire ensemble');
  expect(hero.textContent).toContain('Faculté des Sciences Aïn Chock');
  expect(hero.textContent).toContain('Université Hassan II de Casablanca');
  expect(hero.textContent).toContain('Ingénierie des Systèmes Intelligents');
  expect(hero.querySelector('a[href="/programme"]')?.textContent).toContain(
    'Explorer le programme',
  );
  expect(hero.querySelector('a[href="/admission"]')?.textContent).toContain('Admission');
  expect(hero.querySelector('a[href="#parcours"]')?.textContent).toContain('Découvrir');
});
