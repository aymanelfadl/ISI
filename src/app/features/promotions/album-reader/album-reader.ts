import { Component, computed, ElementRef, signal, viewChild } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { BookSpine } from '../book-spine/book-spine';
import { BookCover } from '../book-cover/book-cover';
import { AlbumPage } from '../album-page/album-page';
import { StudentIndex } from '../student-index/student-index';
import { StudentProfile } from '../student-profile/student-profile';
import { albums, type Album, type Student } from '../data/album';
import { moveCover } from './binding-motion';

const singlePage = () => window.innerWidth <= 760;

@Component({
  selector: 'isi-album-reader',
  imports: [Icon, AlbumPage, BookCover, BookSpine, StudentIndex, StudentProfile],
  templateUrl: './album-reader.html',
  styleUrl: './album-reader.css',
  host: { '(window:resize)': 'resize()' },
})
export class AlbumReader {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('reader');
  private readonly cover = viewChild.required<ElementRef<HTMLElement>>('cover');
  private readonly pages = viewChild.required<ElementRef<HTMLElement>>('pages');
  private readonly profile = viewChild.required(StudentProfile);
  private source!: HTMLElement;
  private startTouch?: Touch;
  private moving = false;
  private readonly current = signal(0);
  readonly mobile = signal(singlePage());
  readonly turn = signal<{ from: number; to: number; backward: boolean } | null>(null);
  readonly album = signal(albums[0]);
  private readonly bookmark = computed(() => 'isi-album-' + this.album().year);
  readonly count = computed(() => this.album().pageCount);
  readonly first = computed(() =>
    this.mobile() ? this.current() : this.current() - (this.current() % 2),
  );
  readonly visible = computed(() => {
    const first = this.first();
    // On the final spread the right side can be a blank endpaper.
    return this.mobile() ? [first] : [first, first + 1];
  });
  readonly last = computed(() => Math.min(this.visible().at(-1)!, this.count() - 1));

  async open(source: HTMLElement, album: Album) {
    this.source = source;
    this.album.set(album);
    this.turn.set(null);
    const saved = Number(sessionStorage.getItem(this.bookmark()));
    this.current.set(Number.isInteger(saved) && saved >= 0 && saved < this.count() ? saved : 0);
    const dialog = this.dialog().nativeElement;
    dialog.showModal();
    dialog.scrollTop = 0;
    await this.animate(false);
  }

  async close() {
    if (this.moving) return;
    await this.animate(true);
    this.dialog().nativeElement.close();
  }

  private async animate(closing: boolean) {
    this.moving = true;
    try {
      await moveCover(
        this.source,
        this.dialog().nativeElement,
        this.cover().nativeElement,
        this.pages().nativeElement,
        closing,
      );
    } finally {
      this.moving = false;
    }
  }

  resize() {
    this.mobile.set(singlePage());
    this.turn.set(null);
  }

  private goTo(page: number) {
    this.current.set(page);
    sessionStorage.setItem(this.bookmark(), String(page));
  }

  flip(direction: number) {
    const next = this.first() + direction * (this.mobile() ? 1 : 2);
    if (next < 0 || next >= this.count() || this.moving || this.turn()) return;
    const backward = direction < 0;
    const from = backward ? this.first() : this.last();
    this.goTo(next);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.turn.set({ from, to: backward ? this.last() : this.first(), backward });
    }
  }

  show(student: Student) {
    this.goTo(student.page);
    this.profile().open(student);
  }

  touchStart(event: TouchEvent) {
    this.startTouch = event.touches[0];
  }

  touchEnd(event: TouchEvent) {
    if (!this.startTouch) return;
    const dx = event.changedTouches[0].clientX - this.startTouch.clientX;
    const dy = event.changedTouches[0].clientY - this.startTouch.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) this.flip(dx < 0 ? 1 : -1);
    this.startTouch = undefined;
  }
}
