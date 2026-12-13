import { Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { findStudents, type Album, type Student } from '../data/album';

@Component({
  selector: 'isi-student-index',
  imports: [Icon],
  templateUrl: './student-index.html',
  styleUrl: './student-index.css',
})
export class StudentIndex {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('index');
  readonly album = input.required<Album>();
  readonly selected = output<Student>();
  readonly query = signal('');
  readonly matches = computed(() => findStudents(this.album(), this.query()));

  open() {
    this.query.set('');
    const dialog = this.dialog().nativeElement;
    dialog.showModal();
    dialog.querySelector('ol')?.scrollTo(0, 0);
  }

  select(student: Student | undefined) {
    if (!student) return;
    this.dialog().nativeElement.close();
    this.selected.emit(student);
  }
}
