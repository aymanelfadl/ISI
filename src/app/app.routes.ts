import { inject } from '@angular/core';
import { PUBLIC_CONTENT, resolveContent } from '@shared/supabase/published';
import { ActivatedRouteSnapshot, Route, Routes } from '@angular/router';
import { HomePage } from './features/home/home-page';
export const routes: Routes = [
  {
    path: '',
    resolve: { content: () => resolveContent('home') },
    component: HomePage,
    pathMatch: 'full',
    title: () => inject(PUBLIC_CONTENT).pages['home']?.browser_title ?? '',
  },
  {
    path: 'programme',
    resolve: { content: () => resolveContent('programme') },
    title: () => inject(PUBLIC_CONTENT).pages['programme']?.browser_title ?? '',
    loadComponent: () =>
      import('./features/programme/programme').then((module) => module.Programme),
  },
  {
    path: 'admission',
    resolve: { content: () => resolveContent('admission') },
    title: () => inject(PUBLIC_CONTENT).pages['admission']?.browser_title ?? '',
    loadComponent: () =>
      import('./features/admission/admission').then((module) => module.Admission),
  },
  {
    path: 'enseignants',
    resolve: { content: () => resolveContent('enseignants') },
    title: () => inject(PUBLIC_CONTENT).pages['enseignants']?.browser_title ?? '',
    loadComponent: () => import('./features/teachers/teachers').then((module) => module.Teachers),
  },
  {
    path: 'promotions',
    resolve: { content: () => resolveContent('promotions') },
    title: () => inject(PUBLIC_CONTENT).pages['promotions']?.browser_title ?? '',
    loadComponent: () =>
      import('./features/promotions/promotions').then((module) => module.Promotions),
  },
  {
    path: 'actualites',
    resolve: { content: () => resolveContent('actualites') },
    title: () => inject(PUBLIC_CONTENT).pages['actualites']?.browser_title ?? '',
    loadComponent: () =>
      import('./features/news/news-list/news-list').then((module) => module.NewsList),
  },
  {
    path: 'actualites/:slug',
    canMatch: [
      async (_, segments) => {
        const slug = segments[1].path;
        const page = await resolveContent('article', slug);
        return page.news.some((article) => article.slug === slug);
      },
    ],
    resolve: {
      content: (route: ActivatedRouteSnapshot) => resolveContent('article', route.params['slug']),
    },
    title: async (route: ActivatedRouteSnapshot) => {
      const slug = route.params['slug'];
      const page = await resolveContent('article', slug);
      return page.news.find((a) => a.slug === slug)?.title ?? '';
    },
    loadComponent: () =>
      import('./features/news/news-detail/news-detail').then((module) => module.NewsDetail),
  },
  {
    path: 'alumni',
    resolve: { content: () => resolveContent('alumni') },
    title: () => inject(PUBLIC_CONTENT).pages['alumni']?.browser_title ?? '',
    loadComponent: () => import('./features/alumni/alumni').then((module) => module.Alumni),
  },
  {
    path: 'contact',
    resolve: { content: () => resolveContent('contact') },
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
