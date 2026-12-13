import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { teacherAnchor, type Course } from '@shared/course';
import { Icon } from '@shared/ui/icon/icon';
@Component({
  selector: 'isi-module-list',
  imports: [Icon, RouterLink],
  styleUrl: './module-list.css',
  template: `@for (course of modules(); track course.name) {
    <div>
      <isi-icon [name]="course.icon" />
      <span>{{ course.name }}</span>
      <small>
        @if (course.teacherId) {
          <a
            routerLink="/enseignants"
            [fragment]="teacherAnchor(course)"
            [attr.aria-label]="course.prof + ' — ' + course.name"
          >
            {{ course.prof }}
            <isi-icon name="arrow-right" />
          </a>
        } @else {
          {{ course.prof }}
        }
      </small>
    </div>
  }`,
})
export class ModuleList {
  readonly teacherAnchor = teacherAnchor;
  readonly modules = input.required<Course[]>();
}
