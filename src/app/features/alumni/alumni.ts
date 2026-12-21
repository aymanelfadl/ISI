import { PUBLIC_CONTENT, pageContentProvider } from '@shared/supabase/published';
import { Component, inject } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { NextPage } from '@shared/ui/next-page/next-page';
import { FeatureBand } from '@shared/ui/feature-band/feature-band';
@Component({
  providers: [pageContentProvider],
  imports: [Icon, PageIntro, NextPage, FeatureBand],
  templateUrl: './alumni.html',
  styleUrl: './alumni.css',
})
export class Alumni {
  readonly site = inject(PUBLIC_CONTENT);
  readonly page = this.site.pages['alumni'];

  readonly feature = this.site.sections['alumni.feature'];
  readonly featured = this.feature?.image ? this.site.alumni.find((r) => r.featured) : undefined;
  readonly graduates = this.site.alumni.filter((r) => r !== this.featured);
}
