import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { PUBLIC_CONTENT } from '@shared/supabase/published';
import type { createScene } from './scene';
import { notebookResources } from './resources';

@Component({
  selector: 'isi-notebook-illustration',
  imports: [Icon],
  templateUrl: './notebook-illustration.html',
  styleUrl: './notebook-illustration.css',
})
export class NotebookIllustration {
  private readonly site = inject(PUBLIC_CONTENT);
  readonly section = this.site.sections['home.notebook'];
  readonly entries = this.site.notebook;
  private readonly identity = this.site.sections['site.identity'];
  readonly content = {
    entries: this.entries,
    name: this.identity?.heading ?? '',
    title: this.section?.heading ?? '',
    subtitle: this.section?.body ?? '',
    faculty: this.identity?.details['faculty_short'] ?? '',
  };
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly coverButton = viewChild<ElementRef<HTMLButtonElement>>('coverButton');
  private readonly destroyRef = inject(DestroyRef);
  private scene?: ReturnType<typeof createScene>;
  private startX = 0;
  readonly mode = signal<'loading' | 'animating' | 'open' | 'closed' | 'still'>('loading');
  readonly index = signal(0);
  readonly author = computed(() => this.entries[this.index()]);
  readonly lastPage = computed(() => this.index() === this.entries.length - 1);
  readonly nextLabel = computed(() => (this.lastPage() ? 'Terminer le carnet' : 'Page suivante'));
  readonly previousLabel = computed(() =>
    this.index() === 0 ? 'Retour à la couverture' : 'Page précédente',
  );

  constructor() {
    afterNextRender(() => this.load());
    this.destroyRef.onDestroy(() => this.scene?.dispose());
  }

  private async load() {
    const canvas = this.canvas().nativeElement;
    if (!this.entries.length || !window.WebGL2RenderingContext) {
      this.mode.set('still');
      return;
    }
    try {
      // Let the text and controls paint before allocating the WebGL context.
      const [[{ createScene }]] = await Promise.all([
        notebookResources(),
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
      ]);
      if (this.destroyRef.destroyed) return;
      const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
      if (!context || context.isContextLost()) return this.showFallback();
      this.scene = createScene(canvas, context, this.content);
      this.mode.set('animating');
      this.scene.start(() => this.mode.set('closed'));
    } catch {
      this.showFallback();
    }
  }

  showFallback() {
    this.scene?.dispose();
    this.scene = undefined;
    this.mode.set('still');
  }

  toggle() {
    if (this.mode() === 'animating') {
      this.scene?.finish();
      return;
    }
    const close = this.mode() === 'open';
    if (close) {
      // Both arrow buttons disappear when the notebook closes.
      const cover = this.coverButton()?.nativeElement;
      if (cover?.parentElement?.contains(document.activeElement))
        cover.focus({ preventScroll: true });

      if (this.lastPage()) {
        this.index.set(0);
        this.mode.set('animating');
        const done = () => this.mode.set('closed');
        if (this.scene) this.scene.endReading(done);
        else done();
        return;
      }
    }
    this.scene?.toggle(close, this.index());
    this.mode.set(close ? 'closed' : 'open');
  }

  turn(step: 1 | -1) {
    if (this.mode() === 'closed' && step === 1) return this.toggle();
    if (this.mode() !== 'open') return;
    const current = this.index();
    const next = current + step;
    if (next < 0 || next === this.entries.length) return this.toggle();
    this.scene?.turn(current, next, step > 0);
    this.index.set(next);
  }

  begin(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0 || !this.scene) return;
    this.startX = event.clientX;
    const stage = event.currentTarget as HTMLElement;
    stage.setPointerCapture(event.pointerId);
  }

  release(event: PointerEvent) {
    const stage = event.currentTarget as HTMLElement;
    if (!stage.hasPointerCapture(event.pointerId)) return;
    const delta = event.clientX - this.startX;
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    if (event.clientY < rect.top || event.clientY > rect.bottom) return;
    if (this.mode() !== 'open') this.toggle();
    else if (Math.abs(delta) > 38) this.turn(delta < 0 ? 1 : -1);
    else if (Math.abs(x - 0.5) < 0.055) this.toggle();
    else this.turn(x > 0.5 ? 1 : -1);
  }
}
