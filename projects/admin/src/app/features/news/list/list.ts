import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { Article, dateLabel, normalize, status } from '../news';
import { NewsStore } from '../news-store';
import { Preview } from '../preview/preview';

@Component({
  selector: 'news-list',
  imports: [Icon, RouterLink, Preview],
  templateUrl: './list.html',
  styleUrls: ['./list.css', './toolbar.css', './actions.css'],
})
export class NewsList {
  readonly compact = input(false);
  readonly store = inject(NewsStore);
  readonly query = signal('');
  readonly category = signal('');
  readonly tab = signal('Toutes');
  readonly selected = signal<Article | null>(null);
  readonly date = dateLabel;
  readonly state = (a: Article) => status(a, this.store.now());
  readonly categories = computed(() => [...new Set(this.store.articles().map((a) => a.category))]);
  readonly filtered = computed(() =>
    this.store
      .articles()
      .filter(
        (a) =>
          (!this.category() || a.category === this.category()) &&
          normalize([a.title, a.author, a.excerpt].join(' ')).includes(normalize(this.query())),
      ),
  );
  readonly tabs = computed(() =>
    ['Toutes', 'Publiée', 'Brouillon', 'Programmée', 'Archivée'].map((value) => ({
      value,
      label: value === 'Toutes' ? value : value + 's',
      count: this.filtered().filter((a) => value === 'Toutes' || this.state(a) === value).length,
    })),
  );
  readonly results = computed(() =>
    this.compact()
      ? this.store.articles().slice(0, 5)
      : this.filtered().filter((a) => this.tab() === 'Toutes' || this.state(a) === this.tab()),
  );
  reset() {
    this.category.set('');
    this.query.set('');
    this.tab.set('Toutes');
  }
  duplicate(a: Article) {
    this.store.save(
      {
        ...a,
        id: crypto.randomUUID(),
        title: 'Copie · ' + a.title,
        state: 'draft',
        lead: false,
        date: '',
        start: '',
        end: '',
      },
      'Duplication',
    );
    this.reset();
    this.tab.set('Brouillon');
  }
  archive(a: Article) {
    const restore = this.state(a) === 'Archivée';
    this.store.save(
      {
        ...a,
        state: restore ? 'draft' : 'archived',
        lead: false,
        start: restore ? '' : a.start,
        end: '',
      },
      restore ? 'Restauration' : 'Archivage',
    );
    this.reset();
    this.tab.set(restore ? 'Brouillon' : 'Archivée');
  }
  remove(a: Article) {
    this.store.save(a, 'Suppression');
    this.reset();
  }
}
