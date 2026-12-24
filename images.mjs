// Makes the pictures of this README out of the built portfolio next to this folder:
//   (cd ../landing-page && npm run build) && node images.mjs
// Run it again when a project is added, because the city then has a new building.
import { createRequire } from 'node:module';

const site = new URL('../landing-page/', import.meta.url);
const sharp = createRequire(site)('sharp');
const at = (path) => new URL(path, site).pathname;

// Like on the site: Pixelify only for the name, and Jersey for the rest, which is easier to read.
const PIXELIFY = ['Pixelify Sans Bold', at('src/assets/pixelify-sans.ttf')];
const JERSEY = ['Jersey 15', new URL('jersey-15.ttf', import.meta.url).pathname];

const words = (text, [font, fontfile], size, color) =>
  sharp({ text: { text: `<span foreground="${color}">${text}</span>`, font: `${font} ${size}`, fontfile, rgba: true, dpi: 72 } }).png().toBuffer({ resolveWithObject: true });

/** A flat color with one-step pixel corners, like the signs on the site. */
const sign = (width, height, step, color) =>
  sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" shape-rendering="crispEdges" fill="${color}">
    <path d="M${step} 0H${width - step}V${step}H${width}V${height - step}H${width - step}V${height}H${step}V${height - step}H0V${step}H${step}Z"/></svg>`));

// Twice the width of a README, so that it stays sharp on a dense screen.
const [WIDTH, HEIGHT, PX] = [1680, 640, 2];
const part = { left: 0, top: 70, width: WIDTH / PX, height: HEIGHT / PX };

for (const [light, sky, ink] of [['day', '#a5dfe2', '#14253d'], ['night', '#141b3a', '#ffffff']]) {
  const city = await sharp(at(`dist/city-${light}.webp`)).extract(part).png().toBuffer();
  const large = await sharp(city).resize(WIDTH, HEIGHT, { kernel: 'nearest' }).png().toBuffer();
  const name = await words('Ilham Gilang\nPamungkas', PIXELIFY, 100, ink);
  const role = await words('Software Engineer\nBackend &amp; Full-Stack', JERSEY, 60, ink);
  const shape = await sign(WIDTH, HEIGHT, 8, '#fff').png().toBuffer();
  const flat = await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 4, background: sky } })
    .composite([
      { input: large },
      { input: name.data, left: 64, top: 60 },
      { input: role.data, left: 66, top: 60 + name.info.height + 36 },
    ])
    .png().toBuffer();
  await sharp(flat).composite([{ input: shape, blend: 'dest-in' }]).png({ palette: true }).toFile(`images/city-${light}.png`);
}

for (const [file, label, color, ink] of [
  ['email', "Let's work together", '#0b6b45', '#ffffff'],
  ['portfolio', 'Walk through my city', '#a5dfe2', '#14253d'],
  ['cv', 'Download my CV', '#a5dfe2', '#14253d'],
]) {
  const text = await words(label, JERSEY, 52, ink);
  await sign(text.info.width + 72, 88, 8, color).composite([{ input: text.data, left: 36, top: 24 }]).png({ palette: true }).toFile(`images/${file}.png`);
}

for (const project of ['donation', 'rekapin']) {
  await sharp(at(`src/content/projects/${project}/cover.webp`)).resize(960).webp({ quality: 88 }).toFile(`images/${project}.webp`);
}
