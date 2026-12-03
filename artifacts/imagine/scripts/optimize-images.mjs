import { createRequire } from 'node:module';
import { readdir, mkdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Reuse the existing server image processor instead of adding a second copy.
const require = createRequire(new URL('../../api-server/package.json', import.meta.url));
const sharp = require('sharp');
let originalBytes = 0;
const totals = { 480: 0, 768: 0, 1024: 0 };

for (const collection of ['demo', 'projects']) {
  const sourceDir = fileURLToPath(new URL(`../public/images/${collection}/`, import.meta.url));
  const outputDir = path.join(sourceDir, 'responsive');
  await mkdir(outputDir, { recursive: true });
  for (const file of (await readdir(sourceDir)).filter(f => /\.(?:webp|jpg)$/.test(f))) {
    const source = path.join(sourceDir, file);
    const metadata = await sharp(source).metadata();
    if (metadata.width !== metadata.height || !metadata.width || metadata.width < 1024) {
      throw new Error(`${file}: responsive photos must be square and at least 1024 pixels wide.`);
    }
    originalBytes += (await stat(source)).size;
    for (const width of [480, 768, 1024]) {
      const output = path.join(outputDir, file.replace(/\.(?:webp|jpg)$/, `-${width}.webp`));
      await sharp(source).resize(width, width).webp({ quality: 78, effort: 5 }).toFile(output);
      totals[width] += (await stat(output)).size;
    }
  }
}
console.log(JSON.stringify({ originalBytes, responsiveBytesByWidth: totals }, null, 2));
