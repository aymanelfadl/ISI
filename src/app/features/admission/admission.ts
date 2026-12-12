import { Component } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { NextPage } from '@shared/ui/next-page/next-page';
import { RouterLink } from '@angular/router';
import admission from '@mock/admission.json';
@Component({
  imports: [Icon, PageIntro, NextPage, RouterLink],
  templateUrl: './admission.html',
  styleUrl: './admission.css',
})
export class Admission {
  readonly campaign = admission.campaign;
  readonly questions = admission.faq;
  readonly sections = admission.sections;
}
