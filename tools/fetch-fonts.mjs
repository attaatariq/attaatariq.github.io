// Copies the self-hosted variable fonts (latin subset) from the installed
// @fontsource-variable packages into assets/fonts/.
import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const out = join(root, 'assets/fonts');

const fonts = [
  ['bricolage-grotesque', 'bricolage-grotesque-latin-wght-normal.woff2', 'bricolage-grotesque-var.woff2'],
  ['manrope', 'manrope-latin-wght-normal.woff2', 'manrope-var.woff2'],
  ['jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2', 'jetbrains-mono-var.woff2']
];

await mkdir(out, { recursive: true });
for (const [pkg, file, target] of fonts) {
  const src = join(here, 'node_modules/@fontsource-variable', pkg, 'files', file);
  await copyFile(src, join(out, target));
  console.log(`fonts: ${target}`);
}
