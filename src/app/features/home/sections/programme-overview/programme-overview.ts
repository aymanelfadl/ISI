import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { ScrollReveal } from '@shared/directives/scroll-reveal';
import { semesterModules } from '@mock/programme.json';
import { ProgrammeScene } from './programme-scene/programme-scene';

@Component({
  selector: 'isi-programme-overview',
  imports: [RouterLink, Icon, ScrollReveal, ProgrammeScene],
  templateUrl: './programme-overview.html',
  styleUrl: './programme-overview.css',
})
export class ProgrammeOverview {
  readonly tracks = semesterModules.s3.options;
  readonly selectedTrack = signal(this.tracks[0].key);
}
