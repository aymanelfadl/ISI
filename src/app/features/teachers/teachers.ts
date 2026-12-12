import { Component } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { NextPage } from '@shared/ui/next-page/next-page';
import { RouterLink } from '@angular/router';
import { FeatureBand } from '@shared/ui/feature-band/feature-band';
import teachers from '@mock/teachers.json';
@Component({
  imports: [Icon, PageIntro, NextPage, RouterLink, FeatureBand],
  templateUrl: './teachers.html',
  styleUrl: './teachers.css',
})
export class Teachers {
  readonly coordinator = teachers.find((person) => person.coordinator)!;
  readonly team = teachers.filter((person) => !person.coordinator);
}
