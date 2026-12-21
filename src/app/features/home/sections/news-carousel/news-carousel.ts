import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScrollReveal } from '@shared/directives/scroll-reveal';
import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { Icon } from '@shared/ui/icon/icon';
import { NewsArticle } from '../../../news/news-article/news-article';

@Component({
  selector: 'isi-news-carousel',
  imports: [Icon, NewsArticle, RouterLink, ScrollReveal],
  templateUrl: './news-carousel.html',
  styleUrl: './news-carousel.css',
})
export class NewsCarousel {
  private readonly site = inject(PUBLIC_CONTENT);
  readonly section = this.site.sections['home.news'];
  readonly articles = input(this.site.homeNews);
  readonly first = signal(0);
  readonly visible = signal<number>(Infinity);
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private step = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const track = this.track().nativeElement;
      const resize = new ResizeObserver(() => {
        const card = track.firstElementChild;
        if (!card) return;
        const gap = parseFloat(getComputedStyle(track).columnGap);
        this.step = card.getBoundingClientRect().width + gap;
        this.visible.set(Math.round((track.clientWidth + gap) / this.step));
        this.updatePosition();
      });
      resize.observe(track);
      destroyRef.onDestroy(() => resize.disconnect());
    });
  }

  updatePosition() {
    if (!this.step) return;
    const index = Math.round(this.track().nativeElement.scrollLeft / this.step);
    this.first.set(Math.max(0, Math.min(index, this.articles().length - this.visible())));
  }

  move(direction: -1 | 1) {
    const target = this.first() + direction;
    if (target < 0 || target + this.visible() > this.articles().length) return;
    this.track().nativeElement.scrollTo({ left: target * this.step });
  }
}
