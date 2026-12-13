import { Component, computed, input, output } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { Portrait } from '../portrait/portrait';
import { studentsPerPage, type Album, type Student } from '../data/album';

@Component({
  selector: 'isi-album-page',
  imports: [Icon, Portrait],
  templateUrl: './album-page.html',
  styleUrl: './album-page.css',
})
export class AlbumPage {
  readonly page = input.required<number>();
  readonly showStudent = output<Student>();
  readonly album = input.required<Album>();
  readonly entries = computed(() => {
    const start = this.page() * studentsPerPage;
    return this.album().students.slice(start, start + studentsPerPage);
  });
}
