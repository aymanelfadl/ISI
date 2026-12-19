import { inject } from '@angular/core';
import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { ActivatedRouteSnapshot, Route, Routes } from '@angular/router';
import { HomePage } from './features/home/home-page';
export const routes: Routes = [
  {
    path: '',
    component: HomePage,
    pathMatch: 'full',
    title: () => inject(PUBLIC_CONTENT).pages['home']?.browser_title ?? '',
  },
  {
    path: 'programme',
    title: () => inject(PUBLIC_CONTENT).pages['programme']?.browser_title ?? '',
    loadComponent: () =>
      import('./features/programme/programme').then((module) => module.Programme),
  },
  {
    path: 'admission',
    title: () => inject(PUBLIC_CONTENT).pages['admission']?.browser_title ?? '',
    loadComponent: () =>
      import('./features/admission/admission').then((module) => module.Admission),
  },
  {
    path: 'enseignants',
    title: () => inject(PUBLIC_CONTENT).pages['enseignants']?.browser_title ?? '',
    loadComponent: () => import('./features/teachers/teachers').then((module) => module.Teachers),
  },
  {
    path: 'promotions',
    title: () => inject(PUBLIC_CONTENT).pages['promotions']?.browser_title ?? '',
    loadComponent: () =>
      import('./features/promotions/promotions').then((module) => module.Promotions),
  },
  {
    path: 'actualites',
    title: () => inject(PUBLIC_CONTENT).pages['actualites']?.browser_title ?? '',
    loadComponent: () =>
      import('./features/news/news-list/news-list').then((module) => module.NewsList),
  },
  {
    path: 'actualites/:slug',
    canMatch: [
      (_, segments) => {
        return inject(PUBLIC_CONTENT).news.some((article) => article.slug === segments[1].path);
      },
    ],
    title: (route: ActivatedRouteSnapshot) =>
      inject(PUBLIC_CONTENT).news.find((a) => a.slug === route.paramMap.get('slug'))?.title ?? '',
    loadComponent: () =>
      import('./features/news/news-detail/news-detail').then((module) => module.NewsDetail),
  },
  {
    path: 'alumni',
    title: () => inject(PUBLIC_CONTENT).pages['alumni']?.browser_title ?? '',
    loadComponent: () => import('./features/alumni/alumni').then((module) => module.Alumni),
  },
  {
    path: 'contact',
    title: () => inject(PUBLIC_CONTENT).pages['contact']?.browser_title ?? '',
    loadComponent: () => import('./features/contact/contact').then((module) => module.Contact),
  },
  errorRoute('403', 'Accès refusé', 'Vous n’avez pas accès à cette page.'),
  errorRoute(
    '500',
    'Erreur du serveur',
    'Le serveur n’a pas pu traiter votre demande. Veuillez réessayer dans quelques instants.',
  ),
  errorRoute(
    '503',
    'Service indisponible',
    'Le service est temporairement indisponible. Veuillez réessayer plus tard.',
  ),
  errorRoute('404', 'Page introuvable', 'Cette page a changé d’adresse ou n’existe plus.'),
];

function errorRoute(code: string, heading: string, message: string): Route {
  return {
    path: code === '404' ? '**' : code,
    title: `${code} – ${heading}`,
    data: { error: { code, heading, message } },
    loadComponent: () =>
      import('./features/error-page/error-page').then((module) => module.ErrorPage),
  };
}
