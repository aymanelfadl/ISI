import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { NgOptimizedImage } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { ScrollReveal } from '@shared/directives/scroll-reveal';

@Component({
  selector: 'isi-industry-partners',
  imports: [NgOptimizedImage, ScrollReveal],
  templateUrl: './industry-partners.html',
  styleUrl: './industry-partners.css',
})
export class IndustryPartners {
  readonly site = inject(PUBLIC_CONTENT);

  readonly partners = input(this.site.homePartners);
}
