import { Component, computed, inject, input, model, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { Article, dateLabel, normalize, status } from '../news';
import { NewsStore } from '../news-store';
import { Preview } from '../preview/preview';

@Component({
  selector: 'news-list',
  imports: [Icon, RouterLink, Preview],
  templateUrl: './list.html',
  styleUrls: ['./list.css', './actions.css'],
})
export class NewsList {
  readonly articles = computed(() => this.store.articles());
  readonly compact = input(false);
  readonly store = inject(NewsStore);
  readonly query = signal('');
  readonly category = signal('');
  readonly tab = model('Toutes');
  readonly selected = signal<Article | null>(null);
  readonly date = dateLabel;
  readonly state = (a: Article) => status(a, this.store.now());
  readonly categories = computed(() => [...new Set(this.articles().map((a) => a.category))]);
  readonly filtered = computed(() =>
    this.compact()
      ? this.articles()
      : this.articles().filter(
          (a) =>
            (!this.category() || a.category === this.category()) &&
            normalize([a.title, a.headline, a.author, a.excerpt].join(' ')).includes(
              normalize(this.query()),
            ),
        ),
  );
  readonly tabs = computed(() =>
    ['Toutes', 'Publiée', 'Brouillon', 'Programmée', 'Archivée'].map((value) => ({
      value,
      label: value === 'Toutes' ? value : value + 's',
      count: this.filtered().filter((a) => value === 'Toutes' || this.state(a) === value).length,
    })),
  );
  readonly results = computed(() => {
    const matches = this.filtered().filter(
      (a) => this.tab() === 'Toutes' || this.state(a) === this.tab(),
    );
    return this.compact() ? matches.slice(0, 5) : matches;
  });
  reset() {
    this.category.set('');
    this.query.set('');
    this.tab.set('Toutes');
  }
  async duplicate(a: Article) {
    if (
      !(await this.store.save(
        {
          ...a,
          id: crypto.randomUUID(),
          slug: undefined,
          title: 'Copie · ' + a.title,
          state: 'draft',
          lead: false,
          date: '',
          start: '',
          end: '',
        },
        'Duplication',
      ))
    )
      return;
    this.reset();
    this.tab.set('Brouillon');
  }
  async archive(a: Article) {
    const restore = this.state(a) === 'Archivée';
    if (!restore && !confirm('Archiver cette actualité et la retirer du site ?')) return;
    if (
      !(await this.store.save(
        {
          ...a,
          state: restore ? 'draft' : 'archived',
          lead: false,
          start: restore ? '' : a.start,
          end: '',
        },
        restore ? 'Restauration' : 'Archivage',
      ))
    )
      return;
    this.reset();
    this.tab.set(restore ? 'Brouillon' : 'Archivée');
  }
  async remove(a: Article) {
    if (!(await this.store.save(a, 'Suppression'))) return;
    this.reset();
  }
}
