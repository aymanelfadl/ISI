import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { siteFixture } from '../../../layout/navigation.fixture';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createAlbum, findStudents } from '../data/album';
import { AlbumReader } from './album-reader';

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [{ provide: PUBLIC_CONTENT, useValue: siteFixture }],
  });
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
});

afterEach(() => {
  for (const album of albums) sessionStorage.removeItem('isi-album-' + album.year);
  vi.unstubAllGlobals();
});

function cohort(year: string, names: string[]) {
  const students = Array.from({ length: 40 }, (_, i) => ({
    name: names[i] ?? 'Personne A' + i,
    rosterName: names[i] ?? 'Personne A' + i,
  }));
  return createAlbum({ year, students });
}
const older = cohort('2024–2026', ['Amine Ikram', 'Zarri Amine']);
const current = createAlbum({
  year: '2025–2027',
  students: [
    {
      name: 'Élève Test',
      rosterName: 'ELEVE TEST',
      linkedin: 'https://www.linkedin.com/in/example',
      photo: { src: 'https://example.org/image.jpg' },
      quote: 'Merci',
    },
    { name: 'Noureddine Exemple', rosterName: 'Nouredine Exemple' },
    ...cohort('', []).students,
  ],
});
const albums = [older, current];

it('keeps submitted details and roster names inside the selected cohort', () => {
  expect(findStudents(current, '  Eleve  Test ')).toEqual([current.students[0]]);
  expect(current.students[0]).toMatchObject({
    quote: 'Merci',
    photo: { src: 'https://example.org/image.jpg' },
  });
  expect(findStudents(current, 'Noureddine')).toEqual(findStudents(current, 'Nouredine'));
  expect(findStudents(older, 'Eleve')).toEqual([]);
  expect(findStudents(older, 'Zarri Amine')).toHaveLength(1);
  expect(findStudents(current, 'Zarri Amine')).toEqual([]);
});

for (const album of albums) {
  it('renders every student once and stops at the last page of ' + album.year, () => {
    const fixture = TestBed.createComponent(AlbumReader);
    const reader = fixture.componentInstance;
    reader.album.set(album);
    reader.mobile.set(false);
    reader.flip(-1);
    expect(reader.visible()).toEqual([0, 1]);
    const names: string[] = [];
    for (let i = 0; i < album.pageCount; i += 2) {
      fixture.detectChanges();
      const root: HTMLElement = fixture.nativeElement;
      root
        .querySelectorAll('.pages > isi-album-page strong')
        .forEach((name) => names.push(name.textContent!.trim()));
      reader.flip(1);
    }
    expect(names).toEqual(album.students.map((student) => student.name));
    expect(new Set(names).size).toBe(names.length);
    expect(fixture.nativeElement.querySelector('.pages .next')).toBeNull();
    expect(reader.last()).toBe(album.pageCount - 1);
    expect(reader.turn()).toBeNull();
  });
}

it('restores the right bookmark when switching between books', async () => {
  const fixture = TestBed.createComponent(AlbumReader);
  fixture.detectChanges();
  const reader = fixture.componentInstance;
  const button = document.createElement('button');
  const dialog = fixture.nativeElement.querySelector('dialog');
  dialog.showModal = vi.fn();
  dialog.close = vi.fn();
  reader.mobile.set(true);

  await reader.open(button, older);
  reader.flip(1);
  await reader.close();
  await reader.open(button, current);
  expect(reader.first()).toBe(0);
  reader.flip(1);
  reader.flip(1);
  await reader.close();
  await reader.open(button, older);
  expect(reader.visible()).toEqual([1]);
});

it('keeps the selected page when changing between a phone and a spread', () => {
  const reader = TestBed.createComponent(AlbumReader).componentInstance;
  reader.album.set(older);
  reader.mobile.set(true);
  reader.flip(1);
  expect(reader.visible()).toEqual([1]);
  reader.mobile.set(false);
  expect(reader.visible()).toEqual([0, 1]);
  reader.mobile.set(true);
  expect(reader.visible()).toEqual([1]);
});

it('turns from the available sides of a single page without bottom controls', () => {
  const fixture = TestBed.createComponent(AlbumReader);
  const reader = fixture.componentInstance;
  const root: HTMLElement = fixture.nativeElement;
  reader.mobile.set(true);
  reader.album.set(current);
  fixture.detectChanges();
  expect(root.querySelector('nav')).toBeNull();
  expect(root.querySelector('.pages .previous')).toBeNull();
  root.querySelector<HTMLButtonElement>('.pages .next')!.click();
  fixture.detectChanges();
  expect(reader.visible()).toEqual([1]);
  root.querySelector<HTMLButtonElement>('.pages .previous')!.click();
  fixture.detectChanges();
  expect(reader.visible()).toEqual([0]);
});

it('links only the portrait to the student’s LinkedIn in a new tab', () => {
  const fixture = TestBed.createComponent(AlbumReader);
  const reader = fixture.componentInstance;
  reader.album.set(current);
  reader.mobile.set(false);
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  const entry = root.querySelector<HTMLElement>('.pages > isi-album-page figure')!;
  const link = entry.querySelector<HTMLAnchorElement>('a')!;
  expect(link.getAttribute('href')).toBe(current.students[0].linkedin);
  expect(link.target).toBe('_blank');
  expect(link.relList.contains('noopener')).toBe(true);
  expect(link.getAttribute('aria-label')).toContain(current.students[0].name);
  expect(link.querySelector('isi-portrait')).not.toBeNull();
  expect(link.querySelector('figcaption')).toBeNull();
  expect(root.querySelectorAll('dialog')).toHaveLength(1);
});

it('keeps portraits without LinkedIn non-interactive and searchable', () => {
  const fixture = TestBed.createComponent(AlbumReader);
  const reader = fixture.componentInstance;
  reader.album.set(older);
  reader.mobile.set(true);
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  const entry = root.querySelector<HTMLElement>('.pages > isi-album-page figure')!;
  expect(entry.querySelector('a, button')).toBeNull();
  const portrait = entry.querySelector<HTMLElement>('[data-student]')!;
  expect(portrait.tabIndex).toBe(-1);
  portrait.click();
  fixture.detectChanges();
  expect(reader.first()).toBe(0);
  expect(root.querySelectorAll('dialog')).toHaveLength(1);
});

it('keeps every match in the index until a name is selected', () => {
  const fixture = TestBed.createComponent(AlbumReader);
  const reader = fixture.componentInstance;
  const root: HTMLElement = fixture.nativeElement;
  reader.album.set(older);
  reader.mobile.set(true);
  fixture.detectChanges();
  reader.flip(1);
  reader.toggleIndex();
  fixture.detectChanges();

  const field = root.querySelector<HTMLInputElement>('isi-student-index input')!;
  const results = () => root.querySelectorAll<HTMLButtonElement>('isi-student-index li button');
  expect(results()).toHaveLength(reader.index()!.pageSize);
  field.value = 'Amine';
  field.form!.requestSubmit();
  fixture.detectChanges();
  expect(reader.index()).not.toBeNull();
  expect(reader.first()).toBe(0);
  expect(results()).toHaveLength(2);
  expect(results()[0].textContent).toContain('Amine Ikram');
  expect(results()[1].textContent).toContain('Zarri Amine');

  results()[1].click();
  fixture.detectChanges();
  expect(reader.index()).toBeNull();
  expect(reader.first()).toBe(findStudents(older, 'Zarri Amine')[0].page);
  expect(root.querySelector('.pages')!.textContent).toContain('Zarri Amine');
  expect(root.querySelectorAll('dialog')).toHaveLength(1);
});

it('clears an empty search and returns to the original spread without turning it', () => {
  const fixture = TestBed.createComponent(AlbumReader);
  const reader = fixture.componentInstance;
  const root: HTMLElement = fixture.nativeElement;
  reader.album.set(current);
  reader.mobile.set(false);
  fixture.detectChanges();
  reader.flip(1);
  reader.toggleIndex();
  fixture.detectChanges();
  const field = root.querySelector<HTMLInputElement>('isi-student-index input')!;
  field.value = 'zzzzzz';
  field.form!.requestSubmit();
  fixture.detectChanges();
  expect(root.querySelectorAll('isi-student-index li')).toHaveLength(0);
  expect(root.querySelector('isi-student-index')!.textContent).toContain('Aucun nom');
  field.value = '';
  field.dispatchEvent(new Event('input'));
  fixture.detectChanges();
  expect(root.querySelectorAll('.pages isi-student-index li')).toHaveLength(
    2 * reader.index()!.pageSize,
  );
  reader.flip(1);
  reader.toggleIndex();
  fixture.detectChanges();
  expect(reader.visible()).toEqual([2, 3]);
});

for (const mobile of [true, false]) {
  it('turns through the filtered index in order on ' + (mobile ? 'mobile' : 'desktop'), () => {
    const fixture = TestBed.createComponent(AlbumReader);
    const reader = fixture.componentInstance;
    const root: HTMLElement = fixture.nativeElement;
    reader.mobile.set(mobile);
    reader.album.set(older);
    fixture.detectChanges();
    reader.flip(1);
    const startingPage = reader.first();
    reader.toggleIndex();
    fixture.detectChanges();
    reader.flip(1);
    expect(reader.first()).toBe(mobile ? 1 : 2);
    const field = root.querySelector<HTMLInputElement>('.pages input')!;
    field.value = 'a';
    field.form!.requestSubmit();
    fixture.detectChanges();
    expect(reader.first()).toBe(0);
    const found: string[] = [];
    for (let i = 0; i < reader.count(); i += mobile ? 1 : 2) {
      fixture.detectChanges();
      root
        .querySelectorAll('.pages li button span:not([class])')
        .forEach((name) => found.push(name.textContent!.trim()));
      reader.flip(1);
    }
    expect(found).toEqual(findStudents(older, 'a').map((student) => student.name));
    expect(reader.last()).toBe(reader.count() - 1);
    expect(root.querySelector('.pages .next')).toBeNull();
    reader.flip(-1);
    expect(reader.last()).toBeLessThan(reader.count() - 1);
    reader.toggleIndex();
    expect(reader.first()).toBe(startingPage);
  });
}
