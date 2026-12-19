import type { Asset } from './media';

export const pageKeys = [
  'home',
  'programme',
  'admission',
  'enseignants',
  'promotions',
  'actualites',
  'alumni',
  'contact',
];

export interface Page {
  key: string;
  browser_title: string;
  nav_label: string;
  nav_icon: string;
  heading: string;
  intro: string | null;
  next_page_key: string | null;
  next_heading: string | null;
  next_detail: string | null;
}
export interface Section {
  key: string;
  heading: string | null;
  eyebrow: string | null;
  body: string | null;
  image: Asset | null;
  speaker_id: string | null;
  details: Record<string, string>;
  primary_label: string | null;
  primary_page_key: string | null;
  secondary_label: string | null;
  secondary_page_key: string | null;
}
export interface SiteLink {
  key: string;
  label: string;
  short_label: string | null;
  url: string;
}
export interface NotebookEntry {
  key: string;
  name: string;
  caption: string;
  contribution: string;
  language: 'fr' | 'ar' | 'en';
  signature: string;
  quote_lines: string[];
  source_url: string;
  credit: string;
  portrait: Asset | null;
  portrait_credit: string;
  portrait_url: string;
  license_label: string;
  license_url: string | null;
  diagram_key: 'weave' | 'cube' | 'surface' | 'network' | 'circuit';
  position: number;
}
export interface ProgrammeItem {
  key: string;
  kind: 'fact' | 'career';
  label: string;
  value: string | null;
  icon: string;
  position: number;
}
export interface ModuleLesson {
  module_id: string;
  heading: string;
  definition: string;
  diagram_key: string;
  labels: string[];
}

export function keyed<T extends { key: string }>(rows: T[]): Partial<Record<string, T>> {
  return Object.fromEntries(rows.map((row) => [row.key, row]));
}
export function position<T extends { position?: number | null }>(a: T, b: T) {
  return (a.position ?? Infinity) - (b.position ?? Infinity);
}
export function homePosition<T extends { home_position?: number | null }>(a: T, b: T) {
  return (a.home_position ?? Infinity) - (b.home_position ?? Infinity);
}
export function sitePages(rows: Page[]) {
  const pages = keyed(rows);
  function path(key: string | null) {
    return key && pageKeys.includes(key) && pages[key] ? (key === 'home' ? '/' : '/' + key) : null;
  }
  const navigation = pageKeys.flatMap((key) => {
    const page = pages[key];
    return page
      ? [{ path: key === 'home' ? '' : key, label: page.nav_label, icon: page.nav_icon }]
      : [];
  });
  return {
    path,
    navigation,
    pages: keyed(
      rows.map((page) => {
        const target = path(page.next_page_key);
        return {
          ...page,
          next:
            target && page.next_heading
              ? { path: target, heading: page.next_heading, detail: page.next_detail }
              : null,
        };
      }),
    ),
  };
}
