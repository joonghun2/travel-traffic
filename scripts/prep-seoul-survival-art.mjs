// Scene pictures for the Seoul survival game: the Gemini art in the drive's 서울생존게임/장면 folder
// (<place>.png) → public/images/seoul-survival/<place>.jpg, 960x540. Trims 6% off every edge, which
// removes Gemini's sparkle mark in the corner and keeps the 16:9 shape.
// usage: node scripts/prep-seoul-survival-art.mjs
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const SRC = '/Volumes/무제/사진 data/서울생존게임/장면';
const OUT = 'public/images/seoul-survival';
if (!existsSync(SRC)) throw new Error(`Drive not mounted: ${SRC}`);
mkdirSync(OUT, { recursive: true });

for (const file of readdirSync(SRC).filter((f) => f.endsWith('.png'))) {
  const place = file.replace(/\.png$/, '');
  const img = sharp(join(SRC, file));
  const { width, height } = await img.metadata();
  const mx = Math.round(width * 0.06);
  const my = Math.round(height * 0.06);
  await img
    .extract({ left: mx, top: my, width: width - 2 * mx, height: height - 2 * my })
    .resize(960, 540, { fit: 'cover' })
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(join(OUT, `${place}.jpg`));
  console.log(`✓ ${place}`);
}
