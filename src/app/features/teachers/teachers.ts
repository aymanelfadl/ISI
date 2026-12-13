import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { NextPage } from '@shared/ui/next-page/next-page';
import { semesterModules as semesters } from '@mock/programme.json';
import { teachingTeam } from './teaching-team';
import { TeacherList } from './teacher-list/teacher-list';

@Component({
  imports: [PageIntro, NextPage, TeacherList],
  styleUrls: ['../programme/programme.css', './teachers.css'],
  templateUrl: './teachers.html',
})
export class Teachers {
  readonly sections = [
    {
      semester: semesters.s1,
      heading: 'Fondamentaux',
      groups: [{ title: '', modules: semesters.s1.modules }],
    },
    {
      semester: semesters.s2,
      heading: 'Approfondissement',
      groups: [{ title: '', modules: semesters.s2.modules }],
    },
    {
      semester: semesters.s3,
      heading: 'Spécialisation',
      groups: [
        { title: 'Modules communs', modules: semesters.s3.commonModules },
        ...semesters.s3.options.map((track) => ({
          title: track.shortName,
          modules: track.modules,
        })),
      ],
    },
  ].map((section) => ({
    ...section,
    groups: section.groups.map((group) => ({
      title: group.title,
      team: teachingTeam(group.modules),
    })),
  }));

  readonly fragment = toSignal(inject(ActivatedRoute).fragment);
  readonly target = computed(() => {
    const anchor = this.fragment();
    for (const section of this.sections) {
      const group = section.groups.find((g) => g.team.some((row) => row.anchor === anchor));
      if (group) return { section, group };
    }
    return null;
  });
}
