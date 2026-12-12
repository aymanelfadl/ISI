import { Component, computed, signal } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { NextPage } from '@shared/ui/next-page/next-page';
import promotions from '@mock/promotions.json';
@Component({
  imports: [Icon, PageIntro, NextPage],
  templateUrl: './promotions.html',
  styleUrl: './promotions.css',
})
export class Promotions {
  readonly promotions = promotions;
  readonly selected = signal(promotions[0]);
  readonly search = signal('');
  readonly students = computed(() => {
    const term = this.search().trim().toLowerCase();
    return this.selected().students.filter((name) => name.toLowerCase().includes(term));
  });
}
