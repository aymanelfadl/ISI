import { PUBLIC_CONTENT, pageContentProvider } from '@shared/supabase/published';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { NextPage } from '@shared/ui/next-page/next-page';
import { teachingTeam } from './teaching-team';
import { TeacherList } from './teacher-list/teacher-list';

@Component({
  providers: [pageContentProvider],
  imports: [PageIntro, NextPage, TeacherList],
  styleUrls: ['../programme/programme.css', './teachers.css'],
  templateUrl: './teachers.html',
})
export class Teachers {
  readonly site = inject(PUBLIC_CONTENT);
  readonly page = this.site.pages['enseignants'];

  readonly teachers = this.site.teachers;
  readonly semesters = this.site.programme.semesterModules;
  readonly sections = [
    {
      semester: this.semesters.s1,
      heading: this.semesters.s1.subtitle,
      groups: [{ title: '', modules: this.semesters.s1.modules }],
    },
    {
      semester: this.semesters.s2,
      heading: this.semesters.s2.subtitle,
      groups: [{ title: '', modules: this.semesters.s2.modules }],
    },
    {
      semester: this.semesters.s3,
      heading: this.semesters.s3.subtitle,
      groups: [
        {
          title: this.site.sections['programme.common']?.heading ?? '',
          modules: this.semesters.s3.commonModules,
        },
        ...this.semesters.s3.options.map((track) => ({
          title: track.shortName,
          modules: track.modules,
        })),
      ],
    },
    {
      semester: this.semesters.s4,
      heading: this.semesters.s4.subtitle,
      groups: [{ title: '', modules: this.semesters.s4.modules }],
    },
  ]
    .map((section) => ({
      ...section,
      groups: section.groups.map((group) => ({
        title: group.title,
        team: teachingTeam(group.modules, this.teachers),
      })),
    }))
    .filter((section) => section.groups.some((group) => group.team.length));

  readonly fragment = toSignal(inject(ActivatedRoute).fragment);
  readonly target = computed(() => {
    const anchor = this.fragment();
    for (const section of this.sections) {
      const group = section.groups.find((g) => g.team.some((row) => row.matches(anchor)));
      if (group) return { section, group };
    }
    return null;
  });
}
