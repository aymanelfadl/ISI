import { Component, ElementRef, input, signal, viewChild } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { Portrait } from '../portrait/portrait';
import type { Student } from '../data/album';

@Component({
  selector: 'isi-student-profile',
  imports: [Icon, Portrait],
  templateUrl: './student-profile.html',
  styleUrl: './student-profile.css',
})
export class StudentProfile {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('profile');
  readonly student = signal<Student | null>(null);
  readonly year = input.required<string>();

  open(student: Student) {
    this.student.set(student);
    this.dialog().nativeElement.showModal();
  }
}
