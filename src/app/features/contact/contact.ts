import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { Component, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { Icon } from '@shared/ui/icon/icon';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
@Component({
  imports: [Icon, PageIntro, NgOptimizedImage],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  readonly site = inject(PUBLIC_CONTENT);
  readonly page = this.site.pages['contact'];

  readonly contact = this.site.contact;
}
