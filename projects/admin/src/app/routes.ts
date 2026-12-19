import { inject } from '@angular/core';
import { Changes } from './shared/changes';
import { Routes } from '@angular/router';
import { sections } from './navigation';
const pages: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Tableau de bord · Master ISI',
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'actualites',
    title: 'Actualités · Master ISI',
    loadComponent: () => import('./features/news/list/list').then((m) => m.NewsList),
  },
  {
    path: 'actualites/nouvelle',
    title: 'Nouvelle actualité · Master ISI',
    loadComponent: () => import('./features/news/editor/editor').then((m) => m.NewsEditor),
  },
  {
    path: 'actualites/:id',
    title: 'Modifier une actualité · Master ISI',
    loadComponent: () => import('./features/news/editor/editor').then((m) => m.NewsEditor),
  },
  {
    path: 'promotions',
    title: 'Promotions · Master ISI',
    loadComponent: () => import('./features/promotions/promotions').then((m) => m.Promotions),
  },
  {
    path: 'promotions/:year',
    title: 'Étudiants · Master ISI',
    loadComponent: () => import('./features/promotions/students').then((m) => m.Students),
  },
  {
    path: 'programme',
    title: 'Programme · Master ISI',
    loadComponent: () => import('./features/programme/programme').then((m) => m.Programme),
  },
  {
    path: 'enseignants',
    title: 'Enseignants · Master ISI',
    loadComponent: () => import('./features/teachers/teachers').then((m) => m.Teachers),
  },
  {
    path: 'admission',
    title: 'Admissions · Master ISI',
    loadComponent: () => import('./features/admission/admission').then((m) => m.Admission),
  },
  ...[
    { path: 'accueil', label: 'Accueil' },
    { path: 'site', label: 'Site' },
    { path: 'programme/contenu', label: 'Contenu du programme' },
  ].map(({ path, label }) => ({
    path,
    title: label + ' · Master ISI',
    data: { path, label },
    loadComponent: () => import('./features/editorial/editorial').then((m) => m.Editorial),
  })),
  ...sections
    .filter(
      (s) =>
        s.path !== 'accueil' &&
        s.path !== 'site' &&
        s.path !== 'actualites' &&
        s.path !== 'promotions' &&
        s.path !== 'programme' &&
        s.path !== 'enseignants' &&
        s.path !== 'admission',
    )
    .map((section) => ({
      path: section.path,
      title: section.label + ' · Master ISI',
      data: { section },
      loadComponent: () => import('./features/collection/collection').then((m) => m.Collection),
    })),
  { path: '**', redirectTo: '' },
];
export const routes: Routes = pages.map((page) =>
  page.redirectTo !== undefined
    ? page
    : {
        ...page,
        canDeactivate: [
          () =>
            inject(Changes).canLeave(
              page.path?.startsWith('actualites/')
                ? 'Quitter sans enregistrer les modifications sur le site ?'
                : undefined,
            ),
        ],
      },
);
