import {
  Component,
  inject,
  signal,
  viewChild,
  ElementRef,
  afterNextRender,
  DestroyRef,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Editor } from '@tiptap/core';
import { listIcons } from './list-icons';
import StarterKit from '@tiptap/starter-kit';
import { get, set, del } from 'idb-keyval';
import { Icon } from '@shared/ui/icon/icon';
import { Changes } from '../../../shared/changes';
import { Session } from '../../../auth/session';
import { NewsStore } from '../news-store';
import { Article, blank, status } from '../news';
import { editorialIcons } from '../../editorial/icons';
import { Preview } from '../preview/preview';

@Component({
  imports: [ReactiveFormsModule, RouterLink, Icon, Preview],
  templateUrl: './editor.html',
  styleUrl: './editor.css',
})
export class NewsEditor {
  private readonly changes = inject(Changes);
  readonly store = inject(NewsStore);
  readonly router = inject(Router);
  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  readonly original = this.store.articles().find((a) => a.id === this.id) ?? blank();
  readonly originalStatus = status(this.original, Date.now());
  readonly icons = editorialIcons;
  readonly categories = this.store.categories();
  readonly message = signal('Prêt');
  readonly error = signal('');
  readonly ready = signal(false);
  readonly saving = signal(false);
  readonly scheduled = signal(false);
  readonly field = viewChild.required<ElementRef>('writing');
  private readonly builder = inject(FormBuilder);
  readonly form = this.builder.nonNullable.group({
    title: ['', [Validators.required, Validators.pattern(/\S/)]],
    category: ['', Validators.required],
    headline: this.builder.control<string | null>(null),
    icon: this.builder.control<string | null>(null),
    display_date: this.builder.control<string | null>(null),
    date_precision: this.builder.control<string | null>(null),
    position: this.builder.control<number | null>(null),
    home_position: this.builder.control<number | null>(null),
    excerpt: '',
    author: ['', Validators.required],
    start: '',
    end: '',
    lead: false,
    homepage: true,
    image: '',
    attachments: [[] as Article['attachments']],
  });
  private readonly recovery =
    'isi-server-recovery-' + inject(Session).userId + '-' + (this.id ?? 'new');
  private timer?: ReturnType<typeof setTimeout>;
  private dirty = false;
  editor?: Editor;
  readonly listIcon = signal<string | null>(null);
  private updateListIcon(editor: Editor) {
    this.listIcon.set(
      editor.isActive('listItem') ? (editor.getAttributes('listItem')['icon'] ?? '') : null,
    );
  }
  setListIcon(icon: string) {
    if (icon && !this.icons.includes(icon)) return;
    this.editor
      ?.chain()
      .focus()
      .updateAttributes('listItem', { icon: icon || null })
      .run();
  }
  constructor() {
    this.changes.track(() => this.dirty);
    const destroy = inject(DestroyRef);
    if (this.id && this.id !== this.original.id) {
      this.router.navigateByUrl('/actualites');
      return;
    }
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.changed());
    afterNextRender(async () => {
      const recovered = await get<Article>(this.recovery).catch(() => undefined);
      if (destroy.destroyed) return;
      this.init(recovered ?? this.original);
      if (recovered && !recovered.coverId && !recovered.image)
        this.form.controls.image.markAsDirty();
      if (recovered) {
        this.dirty = true;
        this.message.set('Modifications récupérées sur cet appareil');
      }
    });
    destroy.onDestroy(() => {
      clearTimeout(this.timer);
      if (this.dirty && !this.saving()) void this.recover();
      this.editor?.destroy();
    });
  }
  private init(article: Article) {
    this.form.patchValue(article, { emitEvent: false });
    this.scheduled.set(!!article.start && Date.parse(article.start) > Date.now());
    this.editor = new Editor({
      element: this.field().nativeElement,
      extensions: [
        listIcons,
        StarterKit.configure({ heading: { levels: [2] }, link: { openOnClick: false } }),
      ],
      content: article.body,
      editorProps: {
        attributes: { dir: 'auto', 'aria-label': 'Contenu de l’article', role: 'textbox' },
      },
      onSelectionUpdate: ({ editor }) => this.updateListIcon(editor),
      onUpdate: ({ editor }) => {
        this.updateListIcon(editor);
        this.changed();
      },
    });
    this.ready.set(true);
  }
  changed() {
    this.dirty = true;
    this.error.set('');
    this.message.set('Copie locale…');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.recover(), 600);
  }
  article(): Article {
    return {
      ...this.original,
      ...this.form.getRawValue(),
      coverId:
        this.form.controls.image.dirty && !this.form.controls.image.value
          ? undefined
          : this.original.coverId,
      body: this.editor?.getHTML() ?? '',
    };
  }
  async recover() {
    try {
      await set(this.recovery, this.article());
      this.message.set('Copie enregistrée sur cet appareil');
    } catch {
      this.message.set(
        'Copie locale indisponible. Enregistrez vos modifications avant de quitter la page',
      );
    }
  }
  async discard() {
    if (
      this.saving() ||
      !this.ready() ||
      !this.changes.canLeave('Abandonner les modifications et supprimer la copie locale ?')
    )
      return;
    clearTimeout(this.timer);
    this.dirty = false;
    await del(this.recovery).catch(() => {});
    this.router.navigateByUrl('/actualites');
  }
  async save(draft: boolean) {
    if (this.saving() || !this.ready()) return;
    if (this.store.busy()) {
      this.error.set('Actualisation en cours. Patientez un instant puis réessayez.');
      return;
    }
    const a = this.article();
    const now = Date.now();
    if ([a.position, a.home_position].some((p) => p != null && (!Number.isInteger(p) || p < 0))) {
      this.error.set('Les positions doivent être des entiers positifs ou nuls.');
      return;
    }
    if (this.form.invalid) {
      this.error.set('Saisissez un titre, une catégorie et un auteur.');
      return;
    }
    if (!draft) {
      if (!this.editor?.getText().trim()) {
        this.error.set('Ajoutez le contenu de l’article.');
        return;
      }
      if (this.scheduled() && (!a.start || Date.parse(a.start) <= now)) {
        this.error.set('Choisissez une date de publication future.');
        return;
      }
      if (!this.scheduled() && a.start && Date.parse(a.start) > now) a.start = '';
      if (a.end && Date.parse(a.end) <= Math.max(now, Date.parse(a.start) || 0)) {
        this.error.set('Choisissez une fin après la publication et après maintenant.');
        return;
      }
      if (!a.start && (!a.date || this.original.state !== 'published'))
        a.date = new Date().toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
    }
    if (
      draft &&
      this.originalStatus === 'Publiée' &&
      !confirm('Dépublier cette actualité et enregistrer les modifications en brouillon ?')
    )
      return;
    if (
      draft &&
      this.originalStatus === 'Programmée' &&
      !confirm('Annuler la publication programmée et enregistrer en brouillon ?')
    )
      return;
    this.error.set('');
    this.saving.set(true);
    clearTimeout(this.timer);
    await this.recover();
    a.state = draft ? 'draft' : 'published';
    if (draft) a.lead = false;
    const saved = await this.store.save(
      a,
      draft ? 'Brouillon' : this.scheduled() ? 'Programmation' : 'Publication',
    );
    if (!saved) {
      this.error.set(this.store.warning() + ' Votre saisie est conservée.');
      this.saving.set(false);
      return;
    }
    this.dirty = false;
    await del(this.recovery).catch(() => {});
    this.router.navigateByUrl('/actualites');
  }
  cover(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5000000) {
      this.error.set('Image JPG, PNG ou WebP de 5 Mo maximum.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      this.error.set('');
      this.form.controls.image.setValue(String(reader.result));
    };
    reader.onerror = () => this.error.set('Image illisible. Choisissez un autre fichier.');
    reader.readAsDataURL(file);
  }
  attach(input: HTMLInputElement) {
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (files.some((f) => f.type !== 'application/pdf' || f.size > 10000000)) {
      this.error.set('Chaque fichier doit être un PDF de 10 Mo maximum.');
      return;
    }
    this.error.set('');
    const control = this.form.controls.attachments;
    control.setValue([...control.value, ...files]);
  }
  remove(index: number) {
    const c = this.form.controls.attachments;
    c.setValue(c.value.filter((_, i) => i !== index));
  }
  link() {
    const url = window.prompt(
      'Adresse du lien (https://)',
      this.editor?.getAttributes('link')['href'] ?? '',
    );
    if (url === null) return;
    if (!url) this.editor?.chain().focus().extendMarkRange('link').unsetLink().run();
    else if (/^https?:\/\//i.test(url))
      this.editor?.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    else this.error.set('Utilisez une adresse commençant par https://');
  }
}
