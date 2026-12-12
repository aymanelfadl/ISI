import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { hero } from '@mock/home.json';
import { Icon } from '@shared/ui/icon/icon';
import { NotebookIllustration } from './notebook-illustration/notebook-illustration';

@Component({
  selector: 'isi-campus-hero',
  imports: [RouterLink, Icon, NotebookIllustration],
  templateUrl: './campus-hero.html',
  styleUrl: './campus-hero.css',
})
export class CampusHero {
  readonly hero = hero;
}
