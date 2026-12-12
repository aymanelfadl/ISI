import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';

@Component({
  imports: [NgOptimizedImage, RouterLink, Icon],
  templateUrl: './error-page.html',
  styleUrl: './error-page.css',
})
export class ErrorPage {
  protected readonly error = inject(ActivatedRoute).snapshot.data['error'];
}
