import { ProgrammeStore } from '../programme/programme-store';
import { PromotionStore } from '../promotions/promotion-store';
import { Component, inject } from '@angular/core';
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
  readonly data = this.workspace.content;
  readonly promotions = inject(PromotionStore);
  readonly programme = inject(ProgrammeStore);
  readonly news = inject(NewsStore);
  readonly stats = ['actualites', 'programme', 'enseignants', 'promotions'].map((path) =>
    sections.find((s) => s.path === path)!,
  );
  readonly shortcuts = sections.filter((s) => ['admission', 'medias'].includes(s.path));
}
