import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';
import partners from '@mock/partners.json';
import { ScrollReveal } from '@shared/directives/scroll-reveal';

@Component({
  selector: 'isi-industry-partners',
  imports: [NgOptimizedImage, ScrollReveal],
  templateUrl: './industry-partners.html',
  styleUrl: './industry-partners.css',
})
export class IndustryPartners {
  readonly partners = partners;
}
