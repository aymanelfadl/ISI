import { Component, inject, computed } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { Icon } from '@shared/ui/icon/icon';
import { NextPage } from '@shared/ui/next-page/next-page';
import news from '@mock/news.json';

@Component({
  imports: [PageIntro, NgOptimizedImage, RouterLink, Icon, NextPage],
  templateUrl: './news-detail.html',
  styleUrl: './news-detail.css',
})
export class NewsDetail {
  private readonly params = toSignal(inject(ActivatedRoute).paramMap);
  private readonly index = computed(() =>
    news.findIndex((article) => article.slug === this.params()?.get('slug')),
  );
  readonly article = computed(() => news[this.index()]);
  readonly next = computed(() => news[this.index() + 1]);
}
