import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { coordinator } from '@mock/home.json';
import { Icon } from '@shared/ui/icon/icon';
import { ScrollReveal } from '@shared/directives/scroll-reveal';

@Component({
  selector: 'isi-faculty-introduction',
  imports: [ScrollReveal, Icon, NgOptimizedImage, RouterLink],
  templateUrl: './faculty-introduction.html',
  styleUrl: './faculty-introduction.css',
})
export class FacultyIntroduction {
  readonly coordinator = coordinator;
}
