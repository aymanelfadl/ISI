import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

import { loadPublished, PUBLIC_CONTENT } from '@shared/supabase/published';
const homeOnly = location.pathname.replace(/\/+$/, '') === '';

loadPublished(homeOnly)
  .then((content) =>
    bootstrapApplication(App, {
      providers: [...appConfig.providers, { provide: PUBLIC_CONTENT, useValue: content }],
    }).then((app) => {
      if (!homeOnly) return;
      // Complete non-home content after Angular has rendered the initial route.
      void loadPublished().then((complete) => {
        content.failures.clear();
        for (const failure of complete.failures) content.failures.add(failure);
        Object.assign(content, complete, { failures: content.failures });
        app.tick();
      });
    }),
  )
  .catch(() => {
    const notice = document.createElement('p');
    notice.setAttribute('role', 'alert');
    notice.textContent = 'Le contenu est temporairement indisponible. ';
    const retry = document.createElement('button');
    retry.textContent = 'Réessayer';
    retry.onclick = () => location.reload();
    notice.append(retry);
    document.body.append(notice);
  });
