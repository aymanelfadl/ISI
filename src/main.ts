import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

import { pageRequest } from '@shared/supabase/scopes';
import { PublishedPages, PUBLIC_CONTENT } from '@shared/supabase/published';

const loader = document.getElementById('content-loader')!;
const root = document.querySelector('app-root')!;

async function start() {
  const pages = new PublishedPages();
  const content = await pages.get(...pageRequest(location.pathname));
  await bootstrapApplication(App, {
    providers: [
      ...appConfig.providers,
      { provide: PublishedPages, useValue: pages },
      { provide: PUBLIC_CONTENT, useValue: content },
    ],
  });

  root.removeAttribute('inert');
  loader.style.pointerEvents = 'none';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fade = loader.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: reduced ? 100 : 250,
    easing: 'ease-out',
  });
  fade.onfinish = fade.oncancel = () => loader.remove();
}

start().catch(() => {
  loader.classList.add('failed');
  loader.querySelector('p')!.textContent = 'Le contenu est temporairement indisponible.';
  const retry = loader.querySelector('button')!;
  retry.hidden = false;
  retry.onclick = () => location.reload();
});
