import {
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
  afterNextRender,
} from '@angular/core';
import type { Lesson } from './chalk';
import { createSlate } from './slate';

@Component({
  selector: 'isi-living-board',
  templateUrl: './living-board.html',
  styleUrl: './living-board.css',
})
export class LivingBoard {
  readonly lesson = input.required<Lesson>();
  private readonly surface = viewChild.required<ElementRef<HTMLCanvasElement>>('surface');
  private readonly display = viewChild.required<ElementRef<HTMLCanvasElement>>('display');
  private readonly slate = signal<ReturnType<typeof createSlate> | undefined>(undefined);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(async () => {
      await document.fonts.load('600 36px "Caveat Variable"').catch(() => []);
      if (destroyRef.destroyed) return;
      const slate = createSlate(this.surface().nativeElement, this.display().nativeElement);
      const motion = matchMedia('(prefers-reduced-motion: reduce)');
      const updateMotion = () => slate.pause(motion.matches);
      updateMotion();
      motion.addEventListener('change', updateMotion);
      destroyRef.onDestroy(() => motion.removeEventListener('change', updateMotion));
      this.slate.set(slate);
      destroyRef.onDestroy(() => slate.dispose());
    });
    effect(() => this.slate()?.select(this.lesson()));
  }

  turn(event?: PointerEvent) {
    if (!event) {
      this.slate()?.turn(0);
      return;
    }
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.slate()?.turn((event.clientX - rect.left) / rect.width - 0.5);
  }
}
