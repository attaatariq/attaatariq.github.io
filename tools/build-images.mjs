// Generates responsive WebP copies of the site images and writes
// assets/json/images.json, which maps each original image path to its
// intrinsic size and optimized variants. Originals are never modified.
//
// Drop a new or replacement image into one of the folders below and re-run:
//   node tools/build-images.mjs
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, join, parse, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

const groups = [
  { dir: 'assets/image/work', widths: [640, 1200, 1920], quality: 78 },
  { dir: 'assets/image/covers', widths: [480, 800, 1200], quality: 80, skip: ['og-image.jpg'] },
  { dir: 'assets/image/inixio', widths: [320, 640], quality: 82 }
];

const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);

async function isFresh(source, target) {
  try {
    const [s, t] = await Promise.all([stat(source), stat(target)]);
    return t.mtimeMs >= s.mtimeMs;
  } catch {
    return false;
  }
}

const manifest = {};

for (const group of groups) {
  const absDir = join(root, group.dir);
  const outDir = join(absDir, 'optimized');
  await mkdir(outDir, { recursive: true });

  const files = (await readdir(absDir, { withFileTypes: true }))
    .filter((d) => d.isFile() && IMAGE_EXT.has(extname(d.name).toLowerCase()))
    .map((d) => d.name)
    .filter((name) => !(group.skip || []).includes(name))
    .sort();

  for (const name of files) {
    const source = join(absDir, name);
    const meta = await sharp(source).metadata();
    const rotated = (meta.orientation || 1) >= 5;
    const width = rotated ? meta.height : meta.width;
    const height = rotated ? meta.width : meta.height;

    const widths = group.widths.filter((w) => w < width);
    if (!widths.length || widths[widths.length - 1] < width) widths.push(Math.min(width, group.widths[group.widths.length - 1]));
    const unique = [...new Set(widths)].sort((a, b) => a - b);

    const variants = [];
    for (const w of unique) {
      const h = Math.round((height / width) * w);
      const outName = `${parse(name).name}-${w}.webp`;
      const target = join(outDir, outName);
      if (!(await isFresh(source, target))) {
        await sharp(source).rotate().resize({ width: w }).webp({ quality: group.quality, effort: 5 }).toFile(target);
        console.log(`images: ${group.dir}/optimized/${outName}`);
      }
      variants.push({ src: `${group.dir}/optimized/${outName}`, width: w, height: h });
    }

    manifest[`${group.dir}/${name}`] = { width, height, variants };
  }
}

const out = join(root, 'assets/json/images.json');
await writeFile(out, `${JSON.stringify({ generated: new Date().toISOString().slice(0, 10), images: manifest }, null, 2)}\n`);
console.log(`images: wrote ${Object.keys(manifest).length} entries to assets/json/images.json`);
