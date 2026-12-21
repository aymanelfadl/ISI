import { readFile, writeFile } from 'node:fs/promises';

// Reuse the exact Phosphor masks from the header, homepage and footer. Other
// icons (including editorial choices) retain the individual file fallback.
const icons = [
  'map-trifold',
  'house',
  'books',
  'users-three',
  'chalkboard-teacher',
  'clipboard-text',
  'graduation-cap',
  'envelope',
  'newspaper',
  'arrow-up-right',
  'map-pin-line',
  'bank',
  'arrow-right',
  'cloud-check',
  'chart-scatter',
  'navigation-arrow',
  'whatsapp-logo',
  'book-open-text',
  'arrow-left',
  'certificate',
  'robot',
  'building-office',
  'x',
];
const declarations = await Promise.all(
  icons.map(async (name) => {
    const file = 'public/assets/icons/phosphor/' + name + '-duotone.svg';
    const svg = (await readFile(file, 'utf8')).trim();
    return '  --isi-' + name + ': url("data:image/svg+xml,' + encodeURIComponent(svg) + '");';
  }),
);
await writeFile('src/icons.generated.css', 'isi-icon {\n' + declarations.join('\n') + '\n}\n');
