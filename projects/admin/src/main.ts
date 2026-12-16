import { inject, provideAppInitializer } from '@angular/core';
import { NewsStore } from './app/features/news/news-store';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { Shell } from './app/layout/shell';
import { routes } from './app/routes';
bootstrapApplication(Shell, {
  providers: [
    provideAppInitializer(() => inject(NewsStore).load()),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
  ],
}).catch(console.error);
