import { sources, srcsets } from '@shared/images.generated';
import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { Icon } from '@shared/ui/icon/icon';

@Component({
  imports: [PageIntro, NgOptimizedImage, RouterLink, Icon],
  templateUrl: './error-page.html',
  styleUrl: './error-page.css',
})
export class ErrorPage {
  protected readonly error = inject(ActivatedRoute).snapshot.data['error'];
  protected readonly image = sources['assets/images/' + this.error.code + '.png'];
  protected readonly srcset = srcsets[this.image];
}
