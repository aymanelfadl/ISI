import { PUBLIC_CONTENT, pageContentProvider } from '@shared/supabase/published';
import { Component, inject } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { NextPage } from '@shared/ui/next-page/next-page';
@Component({
  providers: [pageContentProvider],
  imports: [Icon, PageIntro, NextPage],
  templateUrl: './admission.html',
  styleUrl: './admission.css',
})
export class Admission {
  readonly site = inject(PUBLIC_CONTENT);
  readonly page = this.site.pages['admission'];

  readonly questions = this.site.admission.faq;
  readonly sections = this.site.admission.sections.filter((s) => s.heading && s.items.length);
}
