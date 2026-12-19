import {
  afterRenderEffect,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  Injectable,
  input,
} from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Changes {
  private readonly checks = new Set<() => boolean>();
  track(dirty: () => boolean) {
    this.checks.add(dirty);
    inject(DestroyRef).onDestroy(() => this.checks.delete(dirty));
  }
  get pending() {
    return [...this.checks].some((check) => check());
  }
  canLeave(message = 'Abandonner les modifications non enregistrées ?') {
    return !this.pending || confirm(message);
  }
}

// Native Escape and requestClose() share the cancel event. A successful save uses close().
@Directive({
  selector: 'dialog[adminDraft]',
  host: {
    '[attr.aria-busy]': 'busy()',
    '(close)': 'reset()',
    '(keydown.escape)': 'escape($event)',
    '(input)': 'dirty = true',
    '(change)': 'dirty = true',
    '(click)': 'trackButton($event)',
    '(cancel)': 'cancel($event)',
  },
})
export class DraftDialog {
  readonly busy = input(false, { alias: 'adminDraft' });
  private readonly dialog = inject<ElementRef<HTMLDialogElement>>(ElementRef).nativeElement;
  private readonly changes = inject(Changes);
  dirty = false;
  constructor() {
    this.changes.track(() => this.dialog.open && this.dirty);
    afterRenderEffect(() => {
      if (!this.busy() && this.dialog.open) {
        this.dialog.querySelector('[role="alert"]')?.scrollIntoView({ block: 'nearest' });
      }
    });
  }
  reset() {
    this.dirty = false;
  }
  escape(event: Event) {
    // Native Escape can emit a non-cancelable cancel event after a previous dismissal.
    event.preventDefault();
    event.stopPropagation();
    this.dialog.requestClose();
  }
  trackButton(event: MouseEvent) {
    if ((event.target as Element).closest('[data-edit]')) this.dirty = true;
  }
  cancel(event: Event) {
    if (this.busy() || !this.changes.canLeave()) event.preventDefault();
  }
}
