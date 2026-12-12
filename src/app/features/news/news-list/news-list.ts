import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgOptimizedImage } from '@angular/common';
import news from '@mock/news.json';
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
  readonly homepage = input(false);
  readonly lead = news.find((article) => article.lead)!;
  readonly articles = news.filter((article) => article.homepage);
  readonly archive = news.filter((article) => article.category === 'Archives');
}
