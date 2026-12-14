import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import promotions from '@mock/promotions.json';
import { albums, findStudents } from '../data/album';
import profiles from '../data/profiles.json';
import photos from '../data/photos.json';
import { AlbumReader } from './album-reader';

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
});

afterEach(() => {
  for (const album of albums) sessionStorage.removeItem('isi-album-' + album.year);
  vi.unstubAllGlobals();
});

const older = albums.find((album) => album.year === '2024–2026')!;
const current = albums.find((album) => album.year === '2025–2027')!;

it('keeps submitted profiles with the correct cohort', () => {
  for (const [key, entry] of Object.entries(profiles)) {
    const student = current.students.find((person) => person.rosterName === key);
    expect(student).toMatchObject(entry);
    if (!('quote' in entry)) expect(student?.quote).toBeUndefined();
  }
  expect(older.students.some((person) => person.quote || person.linkedin)).toBe(false);
});

it('maps each portrait to one roster entry in the correct year', () => {
  for (const [year, pictures] of Object.entries(photos)) {
    const album = albums.find((entry) => entry.year === year)!;
    for (const [name, picture] of Object.entries(pictures)) {
      const student = album.students.find((entry) => entry.rosterName === name);
      expect(student?.photo).toEqual(picture);
    }
  }
  const paths = albums.flatMap((album) =>
    album.students.flatMap((student) => (student.photo ? [student.photo.src] : [])),
  );
  expect(new Set(paths).size).toBe(paths.length);
});

it('searches submitted and roster names only in the selected index', () => {
  expect(findStudents(current, '  El Fadl  ')).toHaveLength(1);
  expect(findStudents(current, 'El Fadl')).toEqual(findStudents(current, 'ELFADL AYMAN'));
  expect(findStudents(current, 'Noureddine')).toEqual(findStudents(current, 'Nouredine'));
  expect(findStudents(older, 'El Fadl')).toEqual([]);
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
    const roster = promotions.find((group) => group.year === album.year)!;
    expect(album.students.map((person) => person.rosterName).sort()).toEqual(
      [...roster.students].sort(),
    );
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
