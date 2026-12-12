import { Component } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { NextPage } from '@shared/ui/next-page/next-page';
import { FeatureBand } from '@shared/ui/feature-band/feature-band';
import alumni from '@mock/alumni.json';
@Component({
  imports: [Icon, PageIntro, NextPage, FeatureBand],
  templateUrl: './alumni.html',
  styleUrl: './alumni.css',
})
export class Alumni {
  readonly featured = alumni[0];
  readonly graduates = alumni.slice(1);
}
