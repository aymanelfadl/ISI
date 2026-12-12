import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import alumni from '@mock/alumni.json';
import { Icon } from '@shared/ui/icon/icon';
import { ScrollReveal } from '@shared/directives/scroll-reveal';

@Component({
  selector: 'isi-alumni-testimonials',
  imports: [Icon, RouterLink, ScrollReveal],
  templateUrl: './alumni-testimonials.html',
  styleUrl: './alumni-testimonials.css',
})
export class AlumniTestimonials {
  readonly testimonials = alumni.filter((graduate) => graduate.homepage);
  readonly activeIndex = signal(0);

  changeTestimonial(direction: number) {
    const count = this.testimonials.length;
    this.activeIndex.update((index) => (index + direction + count) % count);
  }
}
