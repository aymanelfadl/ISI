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
}
