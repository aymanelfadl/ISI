import { FSAC_URL } from '@shared/institution-links';
import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { inject, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { NotebookIllustration } from './notebook-illustration/notebook-illustration';

@Component({
  selector: 'isi-campus-hero',
  imports: [RouterLink, Icon, NotebookIllustration],
  templateUrl: './campus-hero.html',
  styleUrl: './campus-hero.css',
})
export class CampusHero {
  readonly site = inject(PUBLIC_CONTENT);
  readonly facultyUrl = FSAC_URL;
}
