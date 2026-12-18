import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { Component, inject } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { NextPage } from '@shared/ui/next-page/next-page';
@Component({
  imports: [Icon, PageIntro, NextPage],
  templateUrl: './admission.html',
  styleUrl: './admission.css',
})
export class Admission {
  readonly questions = inject(PUBLIC_CONTENT).admission.faq;
  readonly sections = inject(PUBLIC_CONTENT).admission.sections;
}
