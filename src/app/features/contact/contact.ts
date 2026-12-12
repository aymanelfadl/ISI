import { Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { Icon } from '@shared/ui/icon/icon';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import contact from '@mock/contact.json';
@Component({
  imports: [Icon, PageIntro, NgOptimizedImage],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  readonly contact = contact;
}
