import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { Component, inject } from '@angular/core';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { ScrollReveal } from '@shared/directives/scroll-reveal';
import { NewsArticle } from '../news-article/news-article';

@Component({
  selector: 'isi-news-list',
  imports: [PageIntro, ScrollReveal, NewsArticle],
  templateUrl: './news-list.html',
  styleUrl: './news-list.css',
})
export class NewsList {
  readonly site = inject(PUBLIC_CONTENT);
  readonly page = this.site.pages['actualites'];

  readonly articles = this.site.news;
}
