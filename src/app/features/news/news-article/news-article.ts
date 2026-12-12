import { NgOptimizedImage } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import type news from '@mock/news.json';

@Component({
  selector: 'isi-news-article',
  imports: [Icon, NgOptimizedImage, RouterLink],
  templateUrl: './news-article.html',
  styleUrl: './news-article.css',
})
export class NewsArticle {
  readonly article = input.required<(typeof news)[number]>();
}
