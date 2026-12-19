import { TestBed } from '@angular/core/testing';
import { scientists } from './content/scientists.fixture';
import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { NotebookIllustration } from './notebook-illustration';

async function setupNotebook() {
  TestBed.configureTestingModule({
    providers: [
      {
        provide: PUBLIC_CONTENT,
        useValue: {
          sections: {
            'home.notebook': {
              image: 'signed/master-isi-cover.webp',
              heading: 'Carnet de route',
              details: {
                credits_label: 'Sources',
                invitation: 'Et si votre histoire commençait ici ?',
              },
            },
          },
          notebook: scientists.map((entry, key) => ({ ...entry, key })),
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(NotebookIllustration);
  await fixture.whenStable();
  const element: HTMLElement = fixture.nativeElement;
  return { fixture, element };
}

it('garde une illustration sans commandes 3D quand WebGL est indisponible', async () => {
  const { element } = await setupNotebook();
  expect(element.querySelector('img')?.getAttribute('src')).toContain('master-isi-cover.webp');
  expect(element.querySelector('button')).toBeNull();
});

it('revient à la couverture depuis la première page au clavier ou avec la flèche', async () => {
  const { fixture, element } = await setupNotebook();
  fixture.componentInstance.mode.set('closed');
  fixture.detectChanges();
  const transcript = element.querySelector('[aria-live]')!;
  const cover = element.querySelector<HTMLButtonElement>('.cover')!;
  expect(cover.textContent).toContain('Ouvrir le carnet');
  expect(element.textContent).toContain('Et si votre histoire commençait ici');
  expect(element.querySelector('.credits')).toBeNull();
  cover.click();
  fixture.detectChanges();
  expect(element.querySelector('.invitation')).toBeNull();
  expect(transcript.textContent).toContain('Al-Khwarizmi');
  expect(transcript.textContent).toContain('كتاب الجبر والمقابلة');
  expect(element.querySelector('.credits')?.textContent).toBe('Sources');
  expect(element.querySelector('dialog a')?.getAttribute('href')).toBe(scientists[0].source);
  cover.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
  fixture.detectChanges();
  expect(transcript.textContent).toContain('Carnet de route');
  expect(element.querySelectorAll('button')).toHaveLength(1);
  cover.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  fixture.detectChanges();
  const previous = element.querySelector<HTMLButtonElement>(
    '[aria-label="Retour à la couverture"]',
  )!;
  previous.focus();
  previous.click();
  fixture.detectChanges();
  expect(document.activeElement).toBe(cover);
  expect(cover.textContent).toContain('Ouvrir le carnet');
});

it('conserve la page en fermant le carnet et revient à 01 depuis 02', async () => {
  const { fixture, element } = await setupNotebook();
  fixture.componentInstance.mode.set('open');
  fixture.detectChanges();
  const transcript = element.querySelector('[aria-live]')!;
  const cover = element.querySelector<HTMLButtonElement>('.cover')!;
  element.querySelector<HTMLButtonElement>('[aria-label="Page suivante"]')!.click();
  fixture.detectChanges();
  expect(transcript.textContent).toContain('Al-Kindi');
  expect(transcript.textContent).toContain('تحليل تكرار الحروف');
  cover.click();
  fixture.detectChanges();
  cover.click();
  fixture.detectChanges();
  expect(transcript.textContent).toContain('Al-Kindi');
  element.querySelector<HTMLButtonElement>('[aria-label="Page précédente"]')!.click();
  fixture.detectChanges();
  expect(transcript.textContent).toContain('Al-Khwarizmi');
});

it('termine le carnet après la dernière citation et le rouvre à la première page', async () => {
  const { fixture, element } = await setupNotebook();
  const notebook = fixture.componentInstance;
  notebook.mode.set('open');
  fixture.detectChanges();
  const cover = element.querySelector<HTMLButtonElement>('.cover')!;

  for (const author of scientists) {
    expect(element.querySelector('[aria-live]')?.textContent).toContain(author.name);
    const next = element.querySelector<HTMLButtonElement>('button:last-child')!;
    next.focus();
    next.click();
    fixture.detectChanges();
  }

  expect(element.querySelector('.invitation')).not.toBeNull();
  expect(element.querySelector('.credits')).toBeNull();
  expect(document.activeElement).toBe(cover);
  expect(cover.textContent).toContain('Ouvrir le carnet');
  cover.click();
  fixture.detectChanges();
  expect(element.querySelector('[aria-live]')?.textContent).toContain(scientists[0].name);
});

it('propose de terminer au clavier sur la dernière page', async () => {
  const { fixture, element } = await setupNotebook();
  fixture.componentInstance.mode.set('open');
  fixture.componentInstance.index.set(scientists.length - 1);
  fixture.detectChanges();
  const end = element.querySelector<HTMLButtonElement>('[aria-label="Terminer le carnet"]')!;
  end.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  fixture.detectChanges();
  expect(fixture.componentInstance.mode()).toBe('closed');
  expect(fixture.componentInstance.index()).toBe(0);
});
