/**
 * Renders the PNG icons and the social share image from SVG sources.
 * Run after changing the logo: `npm run icons`.
 */
import sharp from 'sharp';

const X = 'M0 0H34L60 28L86 0H120V20L90 50L120 80V100H86L60 72L34 100H0V80L30 50L0 20Z';
const E = 'M137 0H237V22H167V39H227V61H167V78H237V100H137Z';
const R = 'M254 0H359V60H336L359 100H324L304 64H284V100H254Z M284 22V40H329V22Z';
const O = 'M376 0H486V100H376Z M406 24V76H456V24Z';

const icon = (
  size,
) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-40 -50 200 200">
  <rect x="-40" y="-50" width="200" height="200" fill="#000"/><path fill="#fff" d="${X}"/></svg>`;

const share = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="teal" cx="0.45" cy="0.4" r="0.45"><stop offset="0" stop-color="#2ae5f7" stop-opacity="0.22"/><stop offset="1" stop-color="#2ae5f7" stop-opacity="0"/></radialGradient>
    <radialGradient id="orange" cx="0.7" cy="0.7" r="0.35"><stop offset="0" stop-color="#ff6a1a" stop-opacity="0.18"/><stop offset="1" stop-color="#ff6a1a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#000"/><rect width="1200" height="630" fill="url(#teal)"/><rect width="1200" height="630" fill="url(#orange)"/>
  <g transform="translate(157 215) scale(1.82)" fill="#f4f7fa" fill-rule="evenodd"><path d="${X}"/><path d="${E}"/><path d="${R}"/><path d="${O}"/></g>
</svg>`;

const outputs = [
  ['public/apple-touch-icon.png', icon(180)],
  ['public/icon-192.png', icon(192)],
  ['public/icon-512.png', icon(512)],
  ['public/og-image.png', share],
];
for (const [file, svg] of outputs) {
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(file);
  console.log(file);
}
