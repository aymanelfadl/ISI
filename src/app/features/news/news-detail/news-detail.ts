import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { Component, inject, computed } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { Icon } from '@shared/ui/icon/icon';
import { NextPage } from '@shared/ui/next-page/next-page';

@Component({
  imports: [PageIntro, NgOptimizedImage, RouterLink, Icon, NextPage],
  templateUrl: './news-detail.html',
  styleUrl: './news-detail.css',
})
export class NewsDetail {
  private readonly params = toSignal(inject(ActivatedRoute).paramMap);
  readonly stories = inject(PUBLIC_CONTENT).news;
  private readonly index = computed(() =>
    this.stories.findIndex((article) => article.slug === this.params()?.get('slug')),
  );
  readonly article = computed(() => this.stories[this.index()]);
  readonly next = computed(() => this.stories[this.index() + 1]);
}
