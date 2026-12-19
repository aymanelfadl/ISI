import { TestBed } from '@angular/core/testing';
import { ArticleBody } from './article-body';

it('preserves article structure, formatting and allowed icons without trusting HTML', () => {
  const view = TestBed.createComponent(ArticleBody);
  view.componentRef.setInput(
    'html',
    '<p class="bad" onclick="bad()">Intro <strong>texte</strong></p><h2>Titre</h2><ul><li data-icon="books"><p>Point</p></li><li data-icon="../bad">Simple</li></ul><ol start="4"><li>Suite</li></ol><script>bad()</script>',
  );
  view.detectChanges();
  const body: HTMLElement = view.nativeElement;
  expect(body.querySelector('p:first-child strong')?.textContent).toBe('texte');
  expect(body.querySelector('h2')?.textContent).toBe('Titre');
  expect(body.querySelectorAll('li isi-icon')).toHaveLength(1);
  expect(body.querySelector('li.point p')?.textContent).toBe('Point');
  expect(body.querySelector('ol')?.start).toBe(4);
  expect(body.querySelector('script,[onclick],.bad')).toBeNull();
});
