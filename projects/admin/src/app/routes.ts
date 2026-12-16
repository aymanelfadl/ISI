import { Routes } from '@angular/router';
import { sections } from './navigation';
export const routes: Routes = [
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
  ...sections
    .filter(
      (s) =>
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
