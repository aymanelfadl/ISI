import { ProgrammeStore } from '../programme/programme-store';
import { PromotionStore } from '../promotions/promotion-store';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { sections } from '../../navigation';
import { Workspace } from '../../data/workspace';
import { NewsList } from '../news/list/list';
import { NewsStore } from '../news/news-store';
@Component({
  imports: [RouterLink, Icon, NewsList],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  readonly workspace = inject(Workspace);
  readonly promotions = inject(PromotionStore);
  readonly programme = inject(ProgrammeStore);
  readonly news = inject(NewsStore);
  readonly stats = computed(() => [
    { path: 'actualites', label: 'Actualités', value: this.news.articles().length },
    { path: 'programme', label: 'Modules', value: this.programme.count() },
    {
      path: 'enseignants',
      label: 'Enseignants',
      value: this.workspace.content().enseignants.length,
    },
    { path: 'promotions', label: 'Promotions', value: this.promotions.groups().length },
  ]);
  readonly shortcuts = sections.filter((s) => ['admission', 'medias'].includes(s.path));
}
