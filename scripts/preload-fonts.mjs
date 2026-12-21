import { readFile, readdir, writeFile } from 'node:fs/promises';

// Use the actual hashed output names so a font upgrade can't leave stale hints.
const root = 'dist/master-isi-angular/browser';
const files = await readdir(root + '/media');
const hints = ['plus-jakarta-sans-latin-wght-normal-', 'archivo-latin-800-italic-'].map(
  (prefix) => {
    const file = files.find((name) => name.startsWith(prefix) && name.endsWith('.woff2'));
    if (!file) throw new Error('Missing production font ' + prefix);
    return (
      '<link rel="preload" href="/media/' + file + '" as="font" type="font/woff2" crossorigin>'
    );
  },
);
const html = await readFile(root + '/index.html', 'utf8');
await writeFile(
  root + '/index.html',
  html.replace('<head>', '<head>\n    ' + hints.join('\n    ')),
);
