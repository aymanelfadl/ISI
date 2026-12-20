import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import sharp from 'sharp';

// Explicitly limited to artwork already shipped with the site. Never copy Storage uploads.
const output = 'public/assets/optimized';
await mkdir(output, { recursive: true });
const fingerprint = createHash('sha256').update(await readFile(new URL(import.meta.url)));
fingerprint.update(JSON.stringify(sharp.versions));
for (const dir of ['public/assets/images/', 'public/assets/images/notebook/']) {
  for (const file of (await readdir(dir)).sort()) {
    if (/\.(png|jpg|webp)$/.test(file)) fingerprint.update(await readFile(dir + file));
  }
}
const revision = fingerprint.digest('hex');
const manifest = 'src/app/shared/images.generated.ts';
const previous = await readFile(manifest, 'utf8').catch(() => '');
const available = new Set(await readdir(output));
if (
  previous.startsWith('// ' + revision) &&
  [...previous.matchAll(/optimized\/([\w.-]+)/g)].every((m) => available.has(m[1]))
)
  process.exit(0);
const sources = {};
const srcsets = {};
async function prepare(name, widths = [], logo = false) {
  const source = 'assets/images/' + name;
  const original = await readFile('public/' + source);
  const { width } = await sharp(original).metadata();
  const candidates = widths.filter((size) => size < width);
  if (!logo || !candidates.length) candidates.push(width);
  const files = [];
  for (const size of candidates) {
    let data = await sharp(original)
      .resize({ width: size })
      .webp(logo ? { lossless: true } : { quality: 86, smartSubsample: true })
      .toBuffer();
    // Avoid re-encoding a smaller source at its original size.
    const keep = size === width && (extname(name) === '.webp' || original.length < data.length);
    if (keep) data = original;
    const hash = createHash('sha256').update(data).digest('hex').slice(0, 16);
    const file = basename(name, extname(name)) + '-' + hash + (keep ? extname(name) : '.webp');
    await writeFile(output + '/' + file, data);
    const url = '/assets/optimized/' + file;
    sources[source] = url;
    files.push(url + ' ' + size + 'w');
  }
  if (files.length > 1) srcsets[sources[source]] = files.join(', ');
}

for (const name of ['logo-fsac', 'logo-isi', 'logo-isi-white'])
  await prepare(name + '.png', [400], true);
for (const name of ['oracle', 'spotify', 'ocp', 'dataprotect'])
  await prepare(
    'partner-' + name + '.png',
    ['spotify', 'ocp'].includes(name) ? [224] : [512],
    true,
  );
for (const name of [
  'faculty-entrance',
  'campus-walkway',
  'students-workshop',
  'department',
  '403',
  '404',
  '500',
  '503',
]) {
  await prepare(name + '.png', [480, 800, 1280]);
}
for (const name of [
  'faculty',
  'event-ai-workshop',
  'event-cyber-women',
  'event-oracle',
  'event-irict',
]) {
  await prepare(name + '.jpg', [480, 800, 1280]);
}
for (const name of [
  'al-khwarizmi',
  'alan-turing',
  'claude-shannon',
  'al-kindi',
  'linus-torvalds',
]) {
  await prepare('notebook/' + name + '.webp');
}
await prepare('master-isi-cover.webp');
await writeFile(
  manifest,
  '// ' +
    revision +
    '\n' +
    'export const sources: Record<string,string> = ' +
    JSON.stringify(sources) +
    ';\n' +
    'export const srcsets: Record<string,string> = ' +
    JSON.stringify(srcsets) +
    ';\n',
);
