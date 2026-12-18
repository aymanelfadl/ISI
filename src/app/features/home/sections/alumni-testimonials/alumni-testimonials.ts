import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { ScrollReveal } from '@shared/directives/scroll-reveal';

@Component({
  selector: 'isi-alumni-testimonials',
  imports: [Icon, RouterLink, ScrollReveal],
  templateUrl: './alumni-testimonials.html',
  styleUrl: './alumni-testimonials.css',
})
export class AlumniTestimonials {
  readonly testimonials = inject(PUBLIC_CONTENT).alumni.filter((graduate) => graduate.homepage);
  readonly activeIndex = signal(0);

  changeTestimonial(direction: number) {
    const count = this.testimonials.length;
    this.activeIndex.update((index) => (index + direction + count) % count);
  }
}
