/**
 * Builds the WebP images the site serves (public/img) from the source JPEGs (assets/images),
 * keeping the folder layout. Run after adding or replacing a photo: `npm run images`.
 * The sources stay out of public/ so they are never deployed.
 */
import { mkdir, readdir, stat } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import sharp from 'sharp';

const SOURCE = 'assets/images';
const TARGET = 'public/img';
const QUALITY = 82;
// Images shown smaller than their source: width to keep (2x the largest CSS size).
const MAX_WIDTH = { 'founders.jpg': 640 };

async function* jpegs(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* jpegs(path);
    else if (entry.name.endsWith('.jpg')) yield { path, name: entry.name };
  }
}

for await (const { path, name } of jpegs(SOURCE)) {
  const out = join(TARGET, relative(SOURCE, path)).replace(/\.jpg$/, '.webp');
  await mkdir(dirname(out), { recursive: true });
  const width = MAX_WIDTH[name];
  const image = width ? sharp(path).resize({ width }) : sharp(path);
  const info = await image.webp({ quality: QUALITY, effort: 6 }).toFile(out);
  const before = (await stat(path)).size;
  console.log(
    `${out}  ${Math.round(before / 1024)} KB → ${Math.round(info.size / 1024)} KB  (${info.width}×${info.height})`,
  );
}
