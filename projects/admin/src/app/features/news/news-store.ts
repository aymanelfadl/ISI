import { Feedback } from '../../shared/feedback';
import { DestroyRef, inject, Injectable, InjectionToken, signal } from '@angular/core';
import { adminClient } from '@shared/supabase/client';
import { readArticles } from '@shared/supabase/articles';
import { uploadMedia } from '@shared/supabase/media';
import { Article } from './news';

export const contentClient = new InjectionToken<typeof adminClient>('Content client', {
  factory: () => adminClient,
});
function localTime(value: string | null) {
  if (!value) return '';
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
}
@Injectable({ providedIn: 'root' })
export class NewsStore {
  private readonly feedback = inject(Feedback);
  readonly busy = signal(false);
  readonly connect = inject(contentClient);
  readonly extended = signal(false);
  readonly categories = signal<string[]>([]);
  readonly articles = signal<Article[]>([]);
  readonly now = signal(Date.now());
  readonly warning = signal('');
  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 15000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
  async load() {
    this.busy.set(true);
    try {
      return await this.read();
    } finally {
      this.busy.set(false);
    }
  }
  private async read() {
    try {
      const db = await this.connect();
      const [rows, categories] = await Promise.all([
        readArticles(db),
        db.from('news_categories').select('name').order('name').returns<{ name: string }[]>(),
      ]);
      if (categories.error) throw categories.error;
      this.extended.set(
        rows.length
          ? 'headline' in rows[0]
          : !(await db.from('articles').select('headline', { head: true })).error,
      );
      this.categories.set(categories.data.map((c) => c.name));
      this.articles.set(
        rows.map((a) => ({
          ...a,
          body: a.body_html,
          coverId: a.cover?.id,
          start: localTime(a.publish_at),
          end: localTime(a.archive_at),
          date: '',
        })),
      );
      this.now.set(Date.now());
      this.warning.set('');
      return true;
    } catch {
      this.warning.set('Lecture des actualités impossible. Réessayez.');
      return false;
    }
  }
  async save(a: Article, action: string) {
    if (this.busy()) return false;
    this.busy.set(true);
    try {
      return await this.write(a, action);
    } finally {
      this.busy.set(false);
    }
  }
  private async write(a: Article, action: string) {
    try {
      const db = await this.connect();
      if (action === 'Suppression') {
        const { error } = await db.from('articles').delete().eq('id', a.id).select('id').single();
        if (error) throw error;
      } else {
        const cover_id = a.image.startsWith('data:')
          ? await uploadMedia('news', a.image)
          : (a.coverId ?? null);
        const files = [];
        for (const file of a.attachments)
          files.push(file instanceof File ? await uploadMedia('news', file) : file.id);
        const story = {
          id: a.id,
          slug: a.slug || a.id,
          title: a.title,
          ...(this.extended()
            ? {
                headline: a.headline?.trim() || null,
                icon: a.icon || null,
                display_date: a.display_date || null,
                date_precision: a.display_date ? a.date_precision || 'day' : null,
                position: a.position ?? null,
                home_position: a.home_position ?? null,
              }
            : {}),
          category: a.category,
          author: a.author,
          excerpt: a.excerpt,
          body: a.body,
          lead: a.lead,
          homepage: a.homepage ?? true,
          state: a.state,
          cover_id,
          publish_at: a.start ? new Date(a.start).toISOString() : null,
          archive_at: a.end ? new Date(a.end).toISOString() : null,
        };
        const { error } = await db.rpc('save_article', { story, files });
        if (error) throw error;
      }
    } catch {
      this.warning.set(
        action === 'Suppression'
          ? 'Suppression impossible. Vérifiez la connexion et réessayez.'
          : 'Enregistrement impossible. Vérifiez les dates, les fichiers et la connexion, puis réessayez.',
      );
      return false;
    }
    const loaded = await this.read();
    const outcomes: Record<string, string> = {
      Suppression: 'Actualité supprimée.',
      Duplication: 'Copie enregistrée en brouillon.',
      Restauration: 'Actualité restaurée en brouillon.',
      Archivage: 'Actualité archivée.',
      Brouillon: 'Brouillon enregistré.',
      Programmation: 'Publication programmée.',
      Publication: 'Actualité publiée.',
    };
    if (loaded) this.feedback.success(outcomes[action]);
    else
      this.warning.set(
        'Enregistrement réussi. Rechargez les actualités pour voir les modifications.',
      );
    return true;
  }
}
