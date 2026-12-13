import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import promotions from '@mock/promotions.json';
import { albums, findStudents } from '../data/album';
import profiles from '../data/profiles.json';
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
