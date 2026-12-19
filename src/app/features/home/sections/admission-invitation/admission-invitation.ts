import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { inject, Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ScrollReveal } from '@shared/directives/scroll-reveal';
import { Icon } from '@shared/ui/icon/icon';

@Component({
  selector: 'isi-admission-invitation',
  imports: [NgOptimizedImage, RouterLink, ScrollReveal, Icon],
  templateUrl: './admission-invitation.html',
  styleUrl: './admission-invitation.css',
})
export class AdmissionInvitation {
  readonly site = inject(PUBLIC_CONTENT);
}
