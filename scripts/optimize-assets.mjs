/**
 * Asset optimisation for the KBRC GULF virtual tour.
 *
 * Reads the untouched originals from /assets-src and writes web-ready files
 * to /public/tour. Originals are never modified.
 *
 * Panorama note
 * -------------
 * The supplied panoramas are 16:9 (2576×1449 in this delivery; 8333×4688 in
 * the master set) but they are NOT cropped spheres. Analysis shows:
 *   - the left and right edges join seamlessly (full 360° horizontal), and
 *   - the top and bottom rows are uniform (zenith / nadir are present → 180°).
 * They are full 360°×180° equirectangular renders that were exported with a
 * squeezed vertical axis. Feeding them to Photo Sphere Viewer as-is makes the
 * EquirectangularAdapter infer a ~320° crop (fullWidth = height×2) leaving a
 * visible seam gap. The faithful fix is to restore the true 2:1 aspect by
 * resampling the vertical axis, which is what this script does.
 *
 * Run: npm run optimize
 */
import sharp from 'sharp';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'assets-src');
const OUT = path.join(root, 'public', 'tour');

const PANO_WIDTH = 4096; // max texture width that works on virtually every GPU
const THUMB_WIDTH = 480;

/** @type {Array<{ src: string; id: string }>} */
const panoramas = [
  { src: '3- Street_View_1.jpeg', id: 'street-1' },
  { src: '4- Street_View_2.jpeg', id: 'street-2' },
  { src: '5- Street_View_3.jpeg', id: 'street-3' },
  { src: '6-foyer.jpeg', id: 'foyer' },
  { src: '7-living.jpeg', id: 'living' },
  { src: '8-dining.jpeg', id: 'dining' },
  { src: '9-kitchen.jpeg', id: 'kitchen' },
  { src: '10-drawing.jpeg', id: 'drawing' },
  { src: '11-bed.jpeg', id: 'bedroom-1' },
  { src: '12-bath.jpeg', id: 'bathroom-1' },
  { src: '13-bed.jpeg', id: 'bedroom-2' },
  { src: '14-bath.jpeg', id: 'bathroom-2' },
];

/** Flat (non-360) images keep their original aspect ratio. */
const flats = [
  { src: '1-TOP_VIEW.jpeg', id: 'top-view' },
  { src: '2-PERSPECTIVE.jpeg', id: 'perspective' },
];

const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;

async function run() {
  await mkdir(path.join(OUT, 'pano'), { recursive: true });
  await mkdir(path.join(OUT, 'thumb'), { recursive: true });

  for (const { src, id } of panoramas) {
    const input = path.join(SRC, src);
    const meta = await sharp(input).metadata();
    const width = Math.min(PANO_WIDTH, meta.width ?? PANO_WIDTH);
    const height = Math.round(width / 2);

    const panoFile = path.join(OUT, 'pano', `${id}.webp`);
    await sharp(input)
      .resize(width, height, { fit: 'fill', kernel: 'lanczos3' })
      .webp({ quality: 84, effort: 5 })
      .toFile(panoFile);

    // Thumbnail = the front-facing (yaw 0) portion of the scene, 16:9.
    const thumbFile = path.join(OUT, 'thumb', `${id}.webp`);
    const cropW = Math.round((meta.width ?? 0) * 0.34);
    const cropH = Math.round(cropW * (9 / 16));
    await sharp(input)
      .extract({
        left: Math.round(((meta.width ?? 0) - cropW) / 2),
        top: Math.round(((meta.height ?? 0) - cropH) / 2),
        width: cropW,
        height: cropH,
      })
      .resize(THUMB_WIDTH)
      .webp({ quality: 74 })
      .toFile(thumbFile);

    // Tiny equirectangular placeholder shown blurred while the full pano loads.
    await sharp(input)
      .resize(256, 128, { fit: 'fill' })
      .webp({ quality: 50 })
      .toFile(path.join(OUT, 'thumb', `${id}-placeholder.webp`));

    const { size } = await stat(panoFile);
    console.log(`pano  ${src.padEnd(24)} ${meta.width}×${meta.height} → ${width}×${height}  ${kb(size)}`);
  }

  for (const { src, id } of flats) {
    const input = path.join(SRC, src);
    const meta = await sharp(input).metadata();
    const file = path.join(OUT, `${id}.webp`);
    await sharp(input).webp({ quality: 86, effort: 5 }).toFile(file);
    await sharp(input).resize(THUMB_WIDTH).webp({ quality: 72 }).toFile(path.join(OUT, 'thumb', `${id}.webp`));
    const { size } = await stat(file);
    console.log(`flat  ${src.padEnd(24)} ${meta.width}×${meta.height} (aspect kept)  ${kb(size)}`);
  }

  // Logo: keep proportions; lossless PNG so the thin linework stays crisp.
  await sharp(path.join(SRC, 'LOGO.JPG')).png({ compressionLevel: 9 }).toFile(path.join(OUT, 'logo.png'));
  console.log('logo  LOGO.JPG → logo.png');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
