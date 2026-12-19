import { ArticleBody } from '@shared/ui/article-body/article-body';
import { Component, signal, viewChild, ElementRef } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { Article, dateLabel } from '../news';
@Component({
  selector: 'news-preview',
  imports: [ArticleBody, Icon],
  templateUrl: './preview.html',
  styleUrl: './preview.css',
})
export class Preview {
  readonly article = signal<Article | null>(null);
  date(a: Article) {
    if (!a.display_date) return dateLabel(a);
    return new Date(a.display_date + 'T12:00:00Z').toLocaleDateString('fr-FR', {
      day: a.date_precision === 'month' ? undefined : 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }
  readonly modal = viewChild.required<ElementRef<HTMLDialogElement>>('modal');
  open(item: Article) {
    this.article.set(item);
    this.modal().nativeElement.showModal();
    this.modal().nativeElement.scrollTop = 0;
  }
  download(file: Article['attachments'][number]) {
    if (!(file instanceof File)) {
      if (file.url) window.open(file.url, '_blank', 'noopener');
      return;
    }
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
