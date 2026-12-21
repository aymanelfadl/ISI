import { PUBLIC_CONTENT, pageContentProvider } from '@shared/supabase/published';
import { Component, inject } from '@angular/core';
import { NextPage } from '@shared/ui/next-page/next-page';

import { Bookcase } from './bookcase/bookcase';
import { BookSpine } from './book-spine/book-spine';
import { AlbumReader } from './album-reader/album-reader';

@Component({
  providers: [pageContentProvider],
  imports: [NextPage, Bookcase, BookSpine, AlbumReader],
  templateUrl: './promotions.html',
  styleUrl: './promotions.css',
})
export class Promotions {
  readonly site = inject(PUBLIC_CONTENT);
  readonly page = this.site.pages['promotions'];

  readonly albums = this.site.albums;
  readonly shelf = this.site.sections['promotions.shelf'];
  private readonly year = Number(this.shelf?.details['future_start_year']);
  readonly future =
    this.year && this.albums.every((a) => parseInt(a.year, 10) < this.year)
      ? this.year + '–' + (this.year + 2)
      : '';
}
