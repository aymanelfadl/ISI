import { ArticleBody } from '@shared/ui/article-body/article-body';
import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { Component, inject, computed } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { Icon } from '@shared/ui/icon/icon';
import { NextPage } from '@shared/ui/next-page/next-page';

@Component({
  imports: [ArticleBody, PageIntro, NgOptimizedImage, RouterLink, Icon, NextPage],
  templateUrl: './news-detail.html',
  styleUrl: './news-detail.css',
})
export class NewsDetail {
  readonly fallbackImage = '/assets/images/master-isi-cover.webp';
  readonly site = inject(PUBLIC_CONTENT);
  readonly labels = this.site.sections['news.list']?.details;
  readonly page = this.site.pages['actualites'];

  private readonly params = toSignal(inject(ActivatedRoute).paramMap);
  readonly stories = this.site.news;
  private readonly index = computed(() =>
    this.stories.findIndex((article) => article.slug === this.params()?.get('slug')),
  );
  readonly article = computed(() => this.stories[this.index()]);
  readonly next = computed(() => this.stories[this.index() + 1]);
}
