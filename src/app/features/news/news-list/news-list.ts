import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgOptimizedImage } from '@angular/common';
import { Icon } from '@shared/ui/icon/icon';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { ScrollReveal } from '@shared/directives/scroll-reveal';
import { NewsArticle } from '../news-article/news-article';

@Component({
  selector: 'isi-news-list',
  imports: [RouterLink, Icon, PageIntro, ScrollReveal, NewsArticle, NgOptimizedImage],
  templateUrl: './news-list.html',
  styleUrl: './news-list.css',
})
export class NewsList {
  readonly site = inject(PUBLIC_CONTENT);
  readonly page = this.site.pages['actualites'];

  readonly homepage = input(false);
  readonly stories = this.site.news;
  readonly lead = this.stories.find((a) => a.lead) ?? this.stories[0];
  get articles() {
    return this.homepage() ? this.site.homeNews : this.stories.filter((a) => a !== this.lead);
  }
}
