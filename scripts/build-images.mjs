// Builds the optimized images in public/images from the originals in assets-src.
// Run with `npm run images` after replacing or adding a source image.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const OUT = "public/images";

/** name → source file, optional crop (fractions of the source), output widths */
const jobs = [
  {
    name: "portrait",
    src: "assets-src/portrait.jpeg",
    // Tighter, slightly landscape-leaning crop: head and shoulders down to the hands.
    crop: { left: 0.02, top: 0.06, width: 0.96, height: 0.86 },
    widths: [480, 960],
  },
  {
    name: "caio-award-2025",
    src: "assets-src/caio-award-2025.png",
    // The source is a screenshot with a carousel arrow on the left edge: crop it out.
    crop: { left: 0.18, top: 0, width: 0.64, height: 1 },
    widths: [480, 820],
  },
  {
    name: "premio-leonardo-2021",
    src: "assets-src/premio-leonardo-2021.jpg",
    widths: [480, 800],
  },
];

await mkdir(OUT, { recursive: true });

for (const job of jobs) {
  const meta = await sharp(job.src).metadata();
  const region = job.crop && {
    left: Math.round(meta.width * job.crop.left),
    top: Math.round(meta.height * job.crop.top),
    width: Math.round(meta.width * job.crop.width),
    height: Math.round(meta.height * job.crop.height),
  };
  for (const width of job.widths) {
    const base = () => {
      let img = sharp(job.src).rotate();
      if (region) img = img.extract(region);
      return img.resize({ width, withoutEnlargement: true });
    };
    const avif = await base().avif({ quality: 52, effort: 6 }).toFile(`${OUT}/${job.name}-${width}.avif`);
    await base().webp({ quality: 78 }).toFile(`${OUT}/${job.name}-${width}.webp`);
    console.log(`${job.name}-${width}: ${avif.width}x${avif.height}, avif ${(avif.size / 1024).toFixed(0)} KB`);
  }
}
