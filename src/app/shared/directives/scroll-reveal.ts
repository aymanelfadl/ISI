import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

@Directive({ selector: '[isiReveal]' })
export class ScrollReveal {
  private readonly element = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          // Keep the reset position outside the edge the element just crossed.
          if (!entry.isIntersecting) {
            const above = entry.boundingClientRect.bottom <= 0;
            this.element.style.setProperty('--reveal-offset', above ? '-36px' : '36px');
          }
          this.element.classList.toggle('reveal-pending', !entry.isIntersecting);
        }
      });

      this.element.classList.add('reveal-pending');
      observer.observe(this.element);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
