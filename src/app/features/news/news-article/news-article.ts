import { NgOptimizedImage } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import type { PublicContent } from '@shared/supabase/published';

@Component({
  selector: 'isi-news-article',
  imports: [Icon, NgOptimizedImage, RouterLink],
  templateUrl: './news-article.html',
  styleUrl: './news-article.css',
  host: { '[class.scrapbook]': 'scrapbook()' },
})
export class NewsArticle {
  readonly fallbackImage = '/assets/images/master-isi-cover.webp';
  readonly scrapbook = input(false);
  readonly article =
    input.required<
      Pick<
        PublicContent['news'][number],
        'slug' | 'srcset' | 'alt' | 'image' | 'icon' | 'category' | 'month' | 'monthLabel' | 'headline'
      >
    >();
}
