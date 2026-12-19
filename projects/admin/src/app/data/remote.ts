import { inject, signal } from '@angular/core';
import type { SupabaseClient } from '@supabase/supabase-js';
import { contentClient } from '../features/news/news-store';

export abstract class RemoteStore {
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
  async write(change: (db: SupabaseClient) => Promise<void>) {
    if (this.busy()) return false;
    this.busy.set(true);
    try {
      await change(await this.connect());
    } catch {
      this.warning.set(
        'Échec de l’enregistrement. Vérifiez les champs, les doublons et la connexion.',
      );
      this.busy.set(false);
      return false;
    }
    await this.load();
    if (this.warning())
      this.warning.set('Enregistrement réussi. Actualisez pour voir les modifications.');
    return true;
  }
}
