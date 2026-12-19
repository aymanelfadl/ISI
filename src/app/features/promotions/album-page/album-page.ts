import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { inject, Component, computed, input, output } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { StudentIndex } from '../student-index/student-index';
import type { IndexPages } from '../student-index/index-pages';
import { Portrait } from '../portrait/portrait';
import { studentsPerPage, type Album, type Student } from '../data/album';

@Component({
  selector: 'isi-album-page',
  imports: [Icon, Portrait, StudentIndex],
  templateUrl: './album-page.html',
  styleUrl: './album-page.css',
})
export class AlbumPage {
  readonly site = inject(PUBLIC_CONTENT);

  readonly index = input<IndexPages | null>(null);
  readonly page = input.required<number>();
  readonly showStudent = output<Student>();
  readonly album = input.required<Album>();
  readonly entries = computed(() => {
    const start = this.page() * studentsPerPage;
    return this.album().students.slice(start, start + studentsPerPage);
  });
}
