import { Component, computed, input, output } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import type { Student } from '../data/album';
import type { IndexPages } from './index-pages';

@Component({
  selector: 'isi-student-index',
  imports: [Icon],
  templateUrl: './student-index.html',
  styleUrl: './student-index.css',
})
export class StudentIndex {
  readonly index = input.required<IndexPages>();
  readonly page = input.required<number>();
  readonly selected = output<Student>();
  readonly entries = computed(() => this.index().entries(this.page()));
}
