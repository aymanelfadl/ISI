import { Component, input } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
interface Course {
  name: string;
  prof: string;
  icon: string;
}
@Component({
  selector: 'isi-module-list',
  imports: [Icon],
  styleUrl: './module-list.css',
  template: `@for (course of modules(); track course.name) {
    <div>
      <isi-icon [name]="course.icon" /><span>{{ course.name }}</span
      ><small>{{ course.prof }}</small>
    </div>
  }`,
})
export class ModuleList {
  readonly modules = input.required<Course[]>();
}
