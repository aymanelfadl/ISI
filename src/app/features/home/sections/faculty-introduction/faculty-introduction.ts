import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { ScrollReveal } from '@shared/directives/scroll-reveal';

@Component({
  selector: 'isi-faculty-introduction',
  imports: [ScrollReveal, Icon, NgOptimizedImage, RouterLink],
  templateUrl: './faculty-introduction.html',
  styleUrl: './faculty-introduction.css',
})
export class FacultyIntroduction {
  readonly site = inject(PUBLIC_CONTENT);

  readonly coordinator = this.site.teachers.find(
    (t) => t.coordinator && t.id === this.site.sections['home.faculty']?.speaker_id,
  );
}
