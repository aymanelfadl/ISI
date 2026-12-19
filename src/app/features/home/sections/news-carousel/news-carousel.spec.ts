import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { afterEach, expect, it, vi } from 'vitest';
import { NewsCarousel } from './news-carousel';

afterEach(() => vi.unstubAllGlobals());

it('advances by one story and updates the controls after a swipe or resize', () => {
  let resize!: () => void;
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  const homeNews = Array.from({ length: 4 }, (_, id) => ({
    id,
    slug: 'news-' + id,
    headline: 'Article ' + id,
    icon: 'newspaper',
  }));
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: PUBLIC_CONTENT, useValue: { sections: {}, homeNews } },
    ],
  });
  const fixture = TestBed.createComponent(NewsCarousel);
  fixture.detectChanges();
  const element: HTMLElement = fixture.nativeElement;
  const track = element.querySelector<HTMLElement>('.articles')!;
  track.style.columnGap = '20px';
  const card = track.firstElementChild!;
  vi.spyOn(card, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 300, 200));
  const width = vi.spyOn(track, 'clientWidth', 'get').mockReturnValue(940);
  track.scrollTo = vi.fn();
  resize();
  fixture.detectChanges();

  const [previous, next] = element.querySelectorAll('button');
  expect(previous.getAttribute('aria-disabled')).toBe('true');
  next.click();
  expect(track.scrollTo).toHaveBeenCalledWith({ left: 320 });
  track.scrollLeft = 320;
  track.dispatchEvent(new Event('scroll'));
  fixture.detectChanges();
  expect(next.getAttribute('aria-disabled')).toBe('true');
  previous.click();
  expect(track.scrollTo).toHaveBeenLastCalledWith({ left: 0 });

  width.mockReturnValue(300);
  resize();
  fixture.detectChanges();
  expect(next.getAttribute('aria-disabled')).toBe('false');
  width.mockReturnValue(1260);
  resize();
  fixture.detectChanges();
  expect(element.querySelector('button')).toBeNull();
});
