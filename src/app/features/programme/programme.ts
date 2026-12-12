import { ModuleList } from './module-list/module-list';
import { Component } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { NextPage } from '@shared/ui/next-page/next-page';
import programme from '@mock/programme.json';
@Component({
  imports: [Icon, PageIntro, NextPage, ModuleList],
  templateUrl: './programme.html',
  styleUrl: './programme.css',
})
export class Programme {
  readonly programme = programme;
  readonly semesters = programme.semesterModules;
  readonly sections = [
    { heading: 'Fondamentaux', semester: this.semesters.s1 },
    { heading: 'Approfondissement', semester: this.semesters.s2 },
    { heading: 'Spécialisation', semester: this.semesters.s3 },
    { heading: 'Projet de fin d’études', semester: this.semesters.s4 },
  ];
}
