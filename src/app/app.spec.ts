import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

it('affiche les rubriques publiques', async () => {
  TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] });
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  expect(fixture.nativeElement.querySelector('nav').textContent).toContain('Enseignants');
});
