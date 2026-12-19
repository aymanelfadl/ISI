import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

import { loadPublished, PUBLIC_CONTENT } from '@shared/supabase/published';

loadPublished()
  .then((content) =>
    bootstrapApplication(App, {
      providers: [...appConfig.providers, { provide: PUBLIC_CONTENT, useValue: content }],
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
