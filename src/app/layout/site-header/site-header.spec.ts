import { siteFixture } from '../navigation.fixture';
import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { SiteHeader } from './site-header';

async function setupHeader() {
  TestBed.configureTestingModule({
    imports: [SiteHeader],
    providers: [
      {
        provide: PUBLIC_CONTENT,
        useValue: siteFixture,
      },
      provideRouter([
        { path: '', children: [] },
        { path: 'programme', children: [] },
      ]),
    ],
  });
  const fixture = TestBed.createComponent(SiteHeader);
  const router = TestBed.inject(Router);
  await router.navigateByUrl('/');
  await fixture.whenStable();
  const header: HTMLElement = fixture.nativeElement;
  const toggle = header.querySelector('button')!;
  const menu = header.querySelector<HTMLElement>('#navigation')!;
  return { fixture, header, toggle, menu };
}

it('affiche la faculté avant le master et rend le menu accessible à la demande', async () => {
  const { fixture, header, toggle, menu } = await setupHeader();
  const logos = header.querySelectorAll<HTMLImageElement>('.brand img');
  expect([...logos].map((image) => image.alt)).toEqual([
    'Université Hassan II, FSAC',
    'Master ISI',
  ]);
  expect(logos[0].closest('a')?.href).toBe('https://fsac.univh2c.ma/front/');
  expect(logos[0].closest('a')?.target).toBe('_blank');
  expect(logos[1].closest('a')?.getAttribute('href')).toBe('/');
  expect(logos[1].closest('a')?.getAttribute('aria-label')).toBe('Master ISI, accueil');
  expect(menu.inert).toBe(true);

  toggle.click();
  await fixture.whenStable();
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  expect(menu.inert).toBe(false);
  expect(menu.querySelector('[aria-current="page"]')?.textContent).toContain('Accueil');

  const link = menu.querySelector('a')!;
  link.focus();
  link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await fixture.whenStable();
  expect(menu.inert).toBe(true);
  expect(document.activeElement).toBe(toggle);
});

it('ouvre le menu au survol de la souris et le ferme en quittant le bandeau', async () => {
  const { fixture, header, toggle, menu } = await setupHeader();
  toggle.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
  await fixture.whenStable();
  expect(menu.inert).toBe(false);

  header
    .querySelector('header')!
    .dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
  await fixture.whenStable();
  expect(menu.inert).toBe(true);
});

it('ignore le survol tactile et conserve l’ouverture au toucher', async () => {
  const { fixture, toggle, menu } = await setupHeader();
  toggle.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' }));
  await fixture.whenStable();
  expect(menu.inert).toBe(true);

  toggle.click();
  await fixture.whenStable();
  expect(menu.inert).toBe(false);
});

it('ferme le menu après navigation et conserve le logo bleu', async () => {
  const { fixture, header, toggle, menu } = await setupHeader();
  const master = header.querySelector<HTMLImageElement>('.master img')!;
  expect(master.getAttribute('src')).toBe('assets/images/logo-isi.png');
  toggle.click();
  await fixture.whenStable();

  menu.querySelector<HTMLAnchorElement>('a[href="/programme"]')!.click();
  await fixture.whenStable();
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
  expect(menu.querySelector('[aria-current="page"]')?.textContent).toContain('Programme');
  expect(master.getAttribute('src')).toBe('assets/images/logo-isi.png');
});

it('prévisualise le trajet au clavier sans changer de page', async () => {
  const { fixture, toggle, menu } = await setupHeader();
  toggle.click();
  await fixture.whenStable();

  const route = menu.querySelector<SVGUseElement>('.route')!;
  const initial = route.style.clipPath;
  menu.querySelector<HTMLAnchorElement>('a[href="/contact"]')!.focus();
  await fixture.whenStable();
  expect(route.style.clipPath).not.toBe(initial);
  expect(menu.querySelector('[aria-current="page"]')?.textContent).toContain('Accueil');

  menu.querySelector<HTMLAnchorElement>('.access a')!.focus();
  await fixture.whenStable();
  expect(route.style.clipPath).toBe(initial);
});
