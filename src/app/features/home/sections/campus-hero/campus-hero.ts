import { FSAC_URL } from '@shared/institution-links';
import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { NotebookIllustration } from './notebook-illustration/notebook-illustration';

@Component({
  selector: 'isi-campus-hero',
  imports: [RouterLink, Icon, NotebookIllustration],
  templateUrl: './campus-hero.html',
  styleUrl: './campus-hero.css',
})
export class CampusHero {
  readonly site = inject(PUBLIC_CONTENT);
  readonly facultyUrl = FSAC_URL;
  readonly brochureOpen = signal(false);
  private readonly brochureDialog =
    viewChild.required<ElementRef<HTMLDialogElement>>('brochure');

  openBrochure() {
    this.brochureOpen.set(true);
    const dialog = this.brochureDialog().nativeElement;
    if (!dialog.open) dialog.showModal();
  }

  closeBrochure() {
    this.brochureDialog().nativeElement.close();
  }
}
