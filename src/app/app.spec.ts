import { siteFixture } from './layout/navigation.fixture';
import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

it('affiche les rubriques publiques', async () => {
  TestBed.configureTestingModule({
    imports: [App],
    providers: [
      {
        provide: PUBLIC_CONTENT,
        useValue: siteFixture,
      },
      provideRouter(routes),
    ],
  });
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  expect(fixture.nativeElement.querySelector('nav').textContent).toContain('Enseignants');
});
