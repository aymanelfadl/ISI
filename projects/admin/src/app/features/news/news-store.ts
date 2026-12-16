import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { get, set } from 'idb-keyval';
import { Workspace } from '../../data/workspace';
import { Article, initialArticles } from './news';

const key = 'isi-admin-news-v1';
@Injectable({ providedIn: 'root' })
export class NewsStore {
  readonly articles = signal(initialArticles);
  readonly now = signal(Date.now());
  readonly warning = signal('');
  private readonly workspace = inject(Workspace);
  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 15000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
  async load() {
    try {
      this.articles.set((await get<Article[]>(key)) ?? initialArticles);
    } catch {
      this.warning.set('Stockage local indisponible. Les modifications restent en mémoire.');
    }
  }
  async save(article: Article, action: string) {
    const remaining = this.articles().filter((a) => a.id !== article.id);
    if (action === 'Suppression') this.articles.set(remaining);
    else
      this.articles.set([
        article,
        ...remaining.map((a) => (article.lead && a.lead ? { ...a, lead: false } : a)),
      ]);
    this.now.set(Date.now());
    this.workspace.content.update((data) => ({
      ...data,
      historique: [
        { title: article.title, detail: 'Actualités', group: action },
        ...data.historique,
      ],
    }));
    try {
      await set(key, this.articles());
      this.warning.set('');
    } catch {
      this.warning.set('Enregistrement local impossible. Les modifications restent en mémoire.');
    }
  }
}
