import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { ModuleList } from './module-list/module-list';
import { Component, inject } from '@angular/core';

import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { NextPage } from '@shared/ui/next-page/next-page';
@Component({
  imports: [PageIntro, NextPage, ModuleList],
  templateUrl: './programme.html',
  styleUrl: './programme.css',
})
export class Programme {
  readonly programme = inject(PUBLIC_CONTENT).programme;
  readonly semesters = this.programme.semesterModules;
  readonly sections = [
    { heading: 'Fondamentaux', semester: this.semesters.s1 },
    { heading: 'Approfondissement', semester: this.semesters.s2 },
    { heading: 'Spécialisation', semester: this.semesters.s3 },
    { heading: 'Projet de fin d’études', semester: this.semesters.s4 },
  ];
}
