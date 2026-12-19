import { Feedback } from '../shared/feedback';
import { inject, signal } from '@angular/core';
import type { SupabaseClient } from '@supabase/supabase-js';
import { contentClient } from '../features/news/news-store';

export abstract class RemoteStore {
  private readonly feedback = inject(Feedback);
  readonly connect = inject(contentClient);
  readonly ready = signal(false);
  readonly warning = signal('');
  readonly busy = signal(false);
  abstract read(db: SupabaseClient): Promise<void>;
  async load() {
    this.busy.set(true);
    try {
      await this.read(await this.connect());
      this.ready.set(true);
      this.warning.set('');
    } catch {
      this.warning.set('Lecture impossible. Vérifiez la connexion et réessayez.');
    } finally {
      this.busy.set(false);
    }
  }
  async write(
    change: (db: SupabaseClient) => Promise<void>,
    message = 'Modifications enregistrées.',
  ) {
    if (this.busy()) return false;
    this.busy.set(true);
    try {
      await change(await this.connect());
    } catch {
      this.warning.set(
        'Opération impossible. Vérifiez la connexion et les champs, puis réessayez. Votre saisie est conservée.',
      );
      this.busy.set(false);
      return false;
    }
    await this.load();
    if (this.warning())
      this.warning.set('Enregistrement réussi. Actualisez pour voir les modifications.');
    else this.feedback.success(message);
    return true;
  }
}
