import { Component, computed, input } from '@angular/core';
import { editorialIcons } from '@shared/editorial-icons';
import { Icon } from '../icon/icon';

// Read only known list metadata from inert markup. All HTML fragments still go
// through Angular's normal innerHTML sanitization in both preview and detail.
function articleBlocks(html: string) {
  const template = document.createElement('template');
  template.innerHTML = html;
  for (const el of template.content.querySelectorAll('*')) {
    el.removeAttribute('style');
    el.removeAttribute('class');
    el.removeAttribute('id');
  }
  return Array.from(template.content.childNodes).map((node) => {
    const element = node instanceof HTMLElement ? node : null;
    const tag = element?.tagName;
    if (element && (tag === 'UL' || tag === 'OL')) {
      const items = Array.from(element.children)
        .filter((li) => li.tagName === 'LI')
        .map((li) => {
          const icon = li.getAttribute('data-icon');
          return { icon: icon && editorialIcons.includes(icon) ? icon : null, html: li.innerHTML };
        });
      return { tag, items, start: Number(element.getAttribute('start') || 1) };
    }
    if (element && (tag === 'H2' || tag === 'P')) return { tag, html: element.innerHTML };
    return {
      tag: 'other',
      html: element?.outerHTML,
      text: node.nodeType === Node.TEXT_NODE ? node.textContent : null,
    };
  });
}

@Component({
  selector: 'isi-article-body',
  imports: [Icon],
  template: ` @for (block of blocks(); track $index) {
    @switch (block.tag) {
      @case ('P') {
        <p [innerHTML]="block.html"></p>
      }
      @case ('H2') {
        <h2 [innerHTML]="block.html"></h2>
      }
      @case ('UL') {
        <ul>
          @for (item of block.items; track $index) {
            <li [class.point]="item.icon">
              @if (item.icon) {
                <isi-icon [name]="item.icon" />
              }
              <div [innerHTML]="item.html"></div>
            </li>
          }
        </ul>
      }
      @case ('OL') {
        <ol [attr.start]="block.start">
          @for (item of block.items; track $index) {
            <li [class.point]="item.icon">
              @if (item.icon) {
                <isi-icon [name]="item.icon" />
              }
              <div [innerHTML]="item.html"></div>
            </li>
          }
        </ol>
      }
      @default {
        @if (block.html) {
          <div [innerHTML]="block.html"></div>
        } @else {
          {{ block.text }}
        }
      }
    }
  }`,
  styleUrl: './article-body.css',
})
export class ArticleBody {
  readonly html = input.required<string>();
  readonly blocks = computed(() => articleBlocks(this.html()));
}
