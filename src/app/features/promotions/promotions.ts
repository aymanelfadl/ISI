import { Component } from '@angular/core';
import { NextPage } from '@shared/ui/next-page/next-page';
import { albums } from './data/album';
import { Bookcase } from './bookcase/bookcase';
import { BookSpine } from './book-spine/book-spine';
import { AlbumReader } from './album-reader/album-reader';

@Component({
  imports: [NextPage, Bookcase, BookSpine, AlbumReader],
  templateUrl: './promotions.html',
  styleUrl: './promotions.css',
})
export class Promotions {
  readonly albums = albums;
}
