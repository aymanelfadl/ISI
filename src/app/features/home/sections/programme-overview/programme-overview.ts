import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { ScrollReveal } from '@shared/directives/scroll-reveal';
import { ProgrammeScene } from './programme-scene/programme-scene';

@Component({
  selector: 'isi-programme-overview',
  imports: [RouterLink, Icon, ScrollReveal, ProgrammeScene],
  templateUrl: './programme-overview.html',
  styleUrl: './programme-overview.css',
})
export class ProgrammeOverview {
  readonly site = inject(PUBLIC_CONTENT);

  readonly tracks = this.site.programme.semesterModules.s3.options;
  readonly selectedTrack = signal(this.tracks[0]?.key ?? '');
}
