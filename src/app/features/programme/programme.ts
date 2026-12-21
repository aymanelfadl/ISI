import { PUBLIC_CONTENT, pageContentProvider } from '@shared/supabase/published';
import { Icon } from '@shared/ui/icon/icon';
import { ModuleList } from './module-list/module-list';
import { Component, inject } from '@angular/core';

import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { NextPage } from '@shared/ui/next-page/next-page';
@Component({
  providers: [pageContentProvider],
  imports: [Icon, PageIntro, NextPage, ModuleList],
  templateUrl: './programme.html',
  styleUrl: './programme.css',
})
export class Programme {
  readonly site = inject(PUBLIC_CONTENT);
  readonly page = this.site.pages['programme'];

  readonly programme = this.site.programme;
  readonly semesters = this.programme.semesterModules;
  readonly sections = [
    { heading: this.semesters.s1.subtitle, semester: this.semesters.s1 },
    { heading: this.semesters.s2.subtitle, semester: this.semesters.s2 },
    { heading: this.semesters.s3.subtitle, semester: this.semesters.s3 },
    { heading: this.semesters.s4.subtitle, semester: this.semesters.s4 },
  ];
}
