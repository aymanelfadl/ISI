import { readOverview } from './overview';
import { status } from '../news/news';
import { Component, computed, inject, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { sections } from '../../navigation';
import { NewsList } from '../news/list/list';
import { NewsStore } from '../news/news-store';
@Component({
  imports: [RouterLink, Icon, NewsList],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  readonly selectedStatus = signal('Toutes');
  readonly news = inject(NewsStore);

  readonly overview = resource({ loader: () => readOverview(this.news) });
  readonly upcoming = computed(() => {
    const now = this.news.now();
    const next = this.news
      .articles()
      .filter((article) => status(article, now) === 'Programmée')
      .sort((a, b) => Date.parse(a.start) - Date.parse(b.start))[0];
    if (!next) return null;
    return {
      ...next,
      when: new Date(next.start).toLocaleString('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    };
  });
  readonly stats = computed(() => [
    {
      path: 'actualites',
      icon: 'newspaper',
      label: 'Actualités',
      value: this.news.articles().length,
    },
    { path: 'programme', icon: 'books', label: 'Modules', value: this.overview.value()?.modules },
    {
      path: 'enseignants',
      icon: 'chalkboard-teacher',
      label: 'Enseignants',
      value: this.overview.value()?.teachers,
    },
    {
      path: 'promotions',
      icon: 'graduation-cap',
      label: 'Promotions',
      value: this.overview.value()?.promotions,
    },
  ]);
  readonly shortcuts = sections.filter((s) => ['admission', 'medias'].includes(s.path));
}
