import { PUBLIC_CONTENT } from '@shared/supabase/published';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { ScrollReveal } from '@shared/directives/scroll-reveal';

@Component({
  selector: 'isi-faculty-introduction',
  imports: [ScrollReveal, Icon, RouterLink],
  templateUrl: './faculty-introduction.html',
  styleUrl: './faculty-introduction.css',
})
export class FacultyIntroduction {
  readonly site = inject(PUBLIC_CONTENT);

  readonly coordinator = this.site.teachers.find(
    (t) => t.coordinator && t.id === this.site.sections['home.faculty']?.speaker_id,
  );

  private readonly desktopClip = viewChild<ElementRef<HTMLVideoElement>>('desktopClip');
  private readonly mobileClip = viewChild<ElementRef<HTMLVideoElement>>('mobileClip');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined' || typeof window.matchMedia !== 'function') {
        return;
      }

      const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
      const visible = new Set<HTMLVideoElement>();
      const play = (video: HTMLVideoElement) => {
        if (motion.matches) return;
        void video.play().catch(() => {});
      };

      // Load and play only the clip that matches the current layout and is on screen.
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const video = entry.target as HTMLVideoElement;
            if (entry.isIntersecting) {
              visible.add(video);
              play(video);
            } else {
              visible.delete(video);
              video.pause();
            }
          }
        },
        { threshold: 0.2 },
      );

      const clips = [this.desktopClip()?.nativeElement, this.mobileClip()?.nativeElement].filter(
        (video): video is HTMLVideoElement => !!video,
      );
      for (const clip of clips) observer.observe(clip);

      const onMotionChange = () => {
        if (motion.matches) visible.forEach((video) => video.pause());
        else visible.forEach(play);
      };
      motion.addEventListener('change', onMotionChange);

      destroyRef.onDestroy(() => {
        observer.disconnect();
        motion.removeEventListener('change', onMotionChange);
      });
    });
  }
}
