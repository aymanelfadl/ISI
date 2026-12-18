import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { BookSpine } from '../book-spine/book-spine';
import { BookCover } from '../book-cover/book-cover';
import { AlbumPage } from '../album-page/album-page';
import { IndexPages } from '../student-index/index-pages';
import { createAlbum, type Album, type Student } from '../data/album';
import { moveCover } from './binding-motion';

interface PageTurn {
  from: number;
  to: number;
  backward: boolean;
  previousIndex: IndexPages | null;
}

const singlePage = () => window.innerWidth <= 760;

@Component({
  selector: 'isi-album-reader',
  imports: [Icon, AlbumPage, BookCover, BookSpine],
  templateUrl: './album-reader.html',
  styleUrl: './album-reader.css',
  host: { '(window:resize)': 'resize()' },
})
export class AlbumReader {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('reader');
  private readonly cover = viewChild.required<ElementRef<HTMLElement>>('cover');
  private readonly pages = viewChild.required<ElementRef<HTMLElement>>('pages');
  private readonly injector = inject(Injector);
  private readonly indexButton = viewChild.required<ElementRef<HTMLButtonElement>>('indexButton');
  private source!: HTMLElement;
  private startTouch?: Touch;
  private moving = false;
  private readonly current = signal(0);
  readonly index = signal<IndexPages | null>(null);
  readonly mobile = signal(singlePage());
  readonly turn = signal<PageTurn | null>(null);
  readonly album = signal<Album>(createAlbum({ year: '', students: [] }));
  private readonly bookmark = computed(() => 'isi-album-' + this.album().year);
  readonly count = computed(() => this.index()?.count() ?? this.album().pageCount);
  readonly first = computed(() => {
    const page = this.index()?.current() ?? this.current();
    return this.mobile() ? page : page - (page % 2);
  });
  readonly visible = computed(() => {
    const first = this.first();
    // On the final spread the right side can be a blank endpaper.
    return this.mobile() ? [first] : [first, first + 1];
  });
  readonly last = computed(() => Math.min(this.visible().at(-1)!, this.count() - 1));

  async open(source: HTMLElement, album: Album) {
    this.source = source;
    this.index.set(null);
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

  toggleIndex() {
    if (this.moving) return;
    const opening = !this.index();
    this.turnPage(opening, () => {
      this.index.set(opening ? new IndexPages(this.album(), this.mobile) : null);
    });
    if (!opening) {
      this.indexButton().nativeElement.focus();
      return;
    }
    afterNextRender(
      () => {
        this.pages()
          .nativeElement.querySelector<HTMLInputElement>(
            ':scope > isi-album-page:not([inert]) input',
          )
          ?.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }

  locate(student: Student) {
    this.turnPage(false, () => {
      this.index.set(null);
      this.goTo(student.page);
    });
    afterNextRender(
      () => {
        const portraits =
          this.pages().nativeElement.querySelectorAll<HTMLElement>('[data-student]');
        Array.from(portraits)
          .find((portrait) => portrait.dataset['student'] === student.rosterName)
          ?.focus();
      },
      { injector: this.injector },
    );
  }

  flip(direction: number) {
    const next = this.first() + direction * (this.mobile() ? 1 : 2);
    if (next < 0 || next >= this.count() || this.moving || this.turn()) return;
    const index = this.index();
    this.turnPage(direction < 0, () => {
      if (index) index.current.set(next);
      else this.goTo(next);
    });

    // Keep arrow keys working when a focused name, portrait or corner leaves the spread.
    const focused = document.activeElement;
    const atEnd = this.first() === 0 || this.last() === this.count() - 1;
    if (focused?.closest('isi-album-page') && (atEnd || !focused.matches('.turn'))) {
      this.dialog().nativeElement.focus({ preventScroll: true });
    }
  }

  private turnPage(backward: boolean, change: () => void) {
    // A spread can end on a blank right sheet. Turn that sheet too.
    const rightOffset = this.mobile() ? 0 : 1;
    const from = this.first() + (backward ? 0 : rightOffset);
    const previousIndex = this.index();
    change();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.turn.set(null);
      return;
    }
    const to = this.first() + (backward ? rightOffset : 0);
    this.turn.set({ from, to, backward, previousIndex });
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
