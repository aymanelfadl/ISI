import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { Component, inject } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { NextPage } from '@shared/ui/next-page/next-page';
import { FeatureBand } from '@shared/ui/feature-band/feature-band';
@Component({
  imports: [Icon, PageIntro, NextPage, FeatureBand],
  templateUrl: './alumni.html',
  styleUrl: './alumni.css',
})
export class Alumni {
  readonly featured = inject(PUBLIC_CONTENT).alumni[0];
  readonly graduates = inject(PUBLIC_CONTENT).alumni.slice(1);
}
