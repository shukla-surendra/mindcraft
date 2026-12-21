// Renders the MINDCRAFT brain logo into every icon the Expo app needs.
// Usage: npm run icons 
const sharp = require('sharp');
const path = require('path');
const out = process.argv[2];
const COBALT = '#1f3bd6';
const SPARK = '#ff6a4a';

// Left hemisphere outline (top view), mirrored for the right. Coordinates in a 1024 box.
const left = 'M 498 250 C 446 212 366 222 340 278 C 272 282 236 344 256 400 C 204 438 206 524 258 556 C 232 626 278 694 344 700 C 368 762 448 790 498 756 Z';
const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${1024 - +x} ${y}`);
const right = mirror(left);
// Folds (gyri), cut out of the hemispheres.
const foldsL = [
  'M 340 278 C 372 316 420 314 446 344',
  'M 256 400 C 306 398 344 426 360 466',
  'M 446 400 C 470 432 474 470 452 504',
  'M 258 556 C 316 546 360 560 392 522',
  'M 344 700 C 352 646 400 622 446 604',
];
const foldsR = foldsL.map(mirror);

// The glyph: white brain with transparent folds and a transparent gap between the halves.
function glyph(fill) {
  return `
  <defs>
    <mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
      <rect width="1024" height="1024" fill="black"/>
      <path d="${left}" fill="white"/><path d="${right}" fill="white"/>
      <g fill="none" stroke="black" stroke-width="28" stroke-linecap="round">
        ${[...foldsL, ...foldsR].map((d) => `<path d="${d}"/>`).join('')}
      </g>
      <rect x="499" y="200" width="26" height="620" fill="black"/>
    </mask>
  </defs>
  <rect width="1024" height="1024" fill="${fill}" mask="url(#m)"/>`;
}

// scale: share of the canvas the brain's ~600px height should fill.
const svg = ({ bg, fill = 'white', scale = 1, round = 0, spark = false }) => {
  const s = scale;
  const tx = 512 - 512 * s, ty = 512 - 503 * s; // brain centre is at about (512, 503)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${bg ? `<rect width="1024" height="1024" rx="${round}" fill="${bg}"/>` : ''}
  <g transform="translate(${tx} ${ty}) scale(${s})">${glyph(fill)}
  ${spark ? `<circle cx="790" cy="262" r="34" fill="${SPARK}"/>` : ''}</g>
</svg>`;
};

const render = (opts, size, file) =>
  sharp(Buffer.from(svg(opts))).resize(size, size).png().toFile(path.join(out, file)).then(() => console.log('wrote', file, size));

(async () => {
  await render({ bg: COBALT, scale: 1.12, spark: true }, 1024, 'icon.png'); // iOS + store icon: full bleed
  await render({ scale: 0.78, spark: true }, 512, 'android-icon-foreground.png'); // inside the adaptive-icon safe zone
  await render({ bg: COBALT }, 512, 'android-icon-background.png');
  await render({ scale: 0.82 }, 432, 'android-icon-monochrome.png'); // themed icons use the alpha only
  await render({ bg: COBALT, scale: 1.25, round: 220 }, 48, 'favicon.png');
  await render({ fill: COBALT, scale: 0.9, spark: true }, 1024, 'splash-icon.png');
  await render({ scale: 1.6 }, 256, 'logo-mark.png'); // header mark, white on the blue band
  // App Store icons must have no transparency.
  const icon = path.join(out, 'icon.png');
  await sharp(icon).flatten({ background: COBALT }).removeAlpha().toBuffer().then((b) => require('fs').writeFileSync(icon, b));
})();
