import {
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { createScene } from './scene';

@Component({
  selector: 'isi-programme-scene',
  templateUrl: './programme-scene.html',
  styleUrl: './programme-scene.css',
})
export class ProgrammeScene {
  readonly track = input.required<string>();
  readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  readonly still = signal(false);
  private readonly scene = signal<ReturnType<typeof createScene> | undefined>(undefined);

  constructor() {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = signal(motion.matches);
    const updatePreference = () => reduced.set(motion.matches);
    motion.addEventListener('change', updatePreference);
    inject(DestroyRef).onDestroy(() => motion.removeEventListener('change', updatePreference));

    effect((onCleanup) => {
      const canvas = this.canvas().nativeElement;
      const context = reduced()
        ? null
        : canvas.getContext('webgl2', { alpha: true, antialias: true });
      this.still.set(!context);
      if (!context) return;
      const scene = createScene(canvas, context);
      this.scene.set(scene);
      onCleanup(() => {
        scene.dispose();
        this.scene.set(undefined);
      });
    });
    effect(() => this.scene()?.select(this.track()));
  }

  move(event: PointerEvent) {
    const bounds = this.canvas().nativeElement.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    this.scene()?.tilt(2 * x - 1, 2 * y - 1);
  }

  reset() {
    this.scene()?.tilt(0, 0);
  }
}
