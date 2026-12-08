// Generates the AT brand icon set (SVG, PNG, ICO) and the social share image.
// Run: node tools/build-icons.mjs
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import pngToIco from 'png-to-ico';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const iconsDir = join(root, 'assets/image/icons');
const coversDir = join(root, 'assets/image/covers');

const INK = '#0A0B0D';
const PANEL = '#121418';
const BRASS = '#C9A45C';
const IVORY = '#ECE7DF';

// The monogram, drawn on a 64x64 grid. The A's flat top doubles as the T's
// crossbar, so both letters share one continuous stroke. The clip squares off
// the slanted leg ends on a common baseline.
let clipSeq = 0;
const strokes = (brass = BRASS, ivory = IVORY) => {
  const id = `atc${clipSeq++}`;
  return `
  <defs><clipPath id="${id}"><rect x="0" y="11.5" width="64" height="39"/></clipPath></defs>
  <g clip-path="url(#${id})" fill="none" stroke-width="5">
    <path d="M7 53 19.6 14H57" stroke="${brass}" stroke-linejoin="miter" stroke-miterlimit="8"/>
    <path d="M27.5 14 39 53M46 14v39" stroke="${brass}"/>
  </g>
  <path d="M15.2 37h16.3" stroke="${ivory}" stroke-width="4" fill="none"/>`;
};

// Tile with rounded corners and a brass hairline; the mark sits slightly inset.
const tileSVG = ({ size = 64, radius = 14, inset = 0.16, border = true } = {}) => {
  const s = 64;
  const scale = 1 - inset * 2;
  const offset = s * inset;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${s} ${s}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${PANEL}"/>
      <stop offset="1" stop-color="${INK}"/>
    </linearGradient>
  </defs>
  <rect width="${s}" height="${s}" rx="${radius}" fill="url(#g)"/>
  ${border ? `<rect x="1" y="1" width="${s - 2}" height="${s - 2}" rx="${radius - 1}" fill="none" stroke="${BRASS}" stroke-opacity=".55" stroke-width="1"/>` : ''}
  <g transform="translate(${offset} ${offset}) scale(${scale})">${strokes()}</g>
</svg>`;
};

// Maskable icons must survive any mask shape, so the background is full-bleed
// and the mark stays inside the central ~60% safe zone.
const maskableSVG = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="${INK}"/>
  <g transform="translate(12.16 12.16) scale(.62)">${strokes()}</g>
</svg>`;

const wordmarkSVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 64" role="img" aria-label="Atta Ullah Tariq">
  <g>${strokes()}</g>
  <text x="76" y="31" fill="${IVORY}" font-family="'Bricolage Grotesque', 'Segoe UI', Arial, sans-serif" font-size="24" font-weight="600" letter-spacing="-.4">Atta Ullah Tariq</text>
  <text x="77" y="51" fill="${BRASS}" font-family="'JetBrains Mono', Consolas, monospace" font-size="10.5" letter-spacing="2.4">SOFTWARE ENGINEER</text>
</svg>`;

const maskIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${strokes('#000', '#000')}</svg>`;

const png = (svg, size) => sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

await mkdir(iconsDir, { recursive: true });

await writeFile(join(iconsDir, 'favicon.svg'), tileSVG());
await writeFile(join(iconsDir, 'logo.svg'), wordmarkSVG);
await writeFile(join(iconsDir, 'mask-icon.svg'), maskIconSVG);
await writeFile(
  join(iconsDir, 'logo-mark.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="AT monogram">${strokes()}</svg>`
);

const outputs = [
  ['favicon-16.png', tileSVG({ radius: 12, inset: 0.1 }), 16],
  ['favicon-32.png', tileSVG({ radius: 12, inset: 0.12 }), 32],
  ['favicon-48.png', tileSVG({ radius: 12, inset: 0.14 }), 48],
  ['apple-touch-icon.png', tileSVG({ radius: 0, inset: 0.2, border: false }), 180],
  ['icon-192.png', tileSVG(), 192],
  ['icon-512.png', tileSVG(), 512],
  ['imsk-192.png', maskableSVG(192), 192],
  ['imsk-512.png', maskableSVG(512), 512]
];

const buffers = {};
for (const [name, svg, size] of outputs) {
  buffers[name] = await png(svg, size);
  await writeFile(join(iconsDir, name), buffers[name]);
  console.log(`icons: ${name}`);
}

await writeFile(
  join(iconsDir, 'favicon.ico'),
  await pngToIco([buffers['favicon-16.png'], buffers['favicon-32.png'], buffers['favicon-48.png']])
);
console.log('icons: favicon.ico');

// Social share image (1200x630): brand text on the left, portrait on the right.
const portrait = await sharp(await readFile(join(coversDir, 'image.jpg')))
  .resize(460, 540, { fit: 'cover', position: 'top' })
  .composite([{
    input: Buffer.from(`<svg width="460" height="540"><rect width="460" height="540" rx="28" fill="#fff"/></svg>`),
    blend: 'dest-in'
  }])
  .png()
  .toBuffer();

const ogSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx=".85" cy=".2" r=".7">
      <stop offset="0" stop-color="${BRASS}" stop-opacity=".18"/>
      <stop offset="1" stop-color="${INK}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0H0V48" fill="none" stroke="#fff" stroke-opacity=".04"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="${INK}"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <g transform="translate(72 72) scale(1.25)">${strokes()}</g>
  <text x="72" y="268" fill="${IVORY}" font-family="'Segoe UI', Arial, sans-serif" font-size="68" font-weight="700" letter-spacing="-1.5">Atta Ullah Tariq</text>
  <text x="74" y="326" fill="${BRASS}" font-family="'Segoe UI', Arial, sans-serif" font-size="30" font-weight="600">Senior Full Stack Software Engineer</text>
  <text x="74" y="384" fill="#9C978E" font-family="'Segoe UI', Arial, sans-serif" font-size="24">PHP · Laravel · CodeIgniter · NestJS · Next.js</text>
  <text x="74" y="420" fill="#9C978E" font-family="'Segoe UI', Arial, sans-serif" font-size="24">Backend Architecture · DevOps · AI Integration</text>
  <rect x="74" y="490" width="56" height="3" fill="${BRASS}"/>
  <text x="74" y="536" fill="${IVORY}" font-family="Consolas, monospace" font-size="20" letter-spacing="2">ATTAATARIQ.GITHUB.IO</text>
  <rect x="667" y="44" width="476" height="556" rx="34" fill="none" stroke="${BRASS}" stroke-opacity=".5"/>
</svg>`;

await sharp(Buffer.from(ogSVG))
  .composite([{ input: portrait, left: 675, top: 52 }])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile(join(coversDir, 'og-image.jpg'));
console.log('covers: og-image.jpg');
