// Share images, 1200x630, without any translated text so one file serves the seven languages.
// Needs the Space Grotesk font installed. Run by hand and commit the output:
//   npm run build:og
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { COMPETITORS } from "../lib/compare";
import { DATABASE_SLUGS, getDatabase } from "../lib/databases";
import { FEATURE_PAGES } from "../lib/features";

const WIDTH = 1200;
const HEIGHT = 630;
const PUBLIC = path.join(process.cwd(), "public");
const OUTPUT = path.join(PUBLIC, "og");
const DEFAULT_SHOT = "/images/showcase-v2/query-workspace-dark.webp";

const escapeSvg = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const background = (content = "") =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
  <defs>
    <radialGradient id="wash" cx="80%" cy="40%" r="75%">
      <stop offset="0" stop-color="#7a6cff" stop-opacity="0.38"/>
      <stop offset="1" stop-color="#7a6cff" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="148" height="44" patternUnits="userSpaceOnUse">
      <path d="M148 0H0V44" fill="none" stroke="#fff" stroke-opacity="0.06"/>
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="#0e1014"/>
  <rect width="100%" height="100%" fill="url(#grid)"/>
  <rect width="100%" height="100%" fill="url(#wash)"/>
  ${content}
</svg>`);

const text = (
  value: string,
  x: number,
  y: number,
  size: number,
  fill = "#f3f4f7",
) =>
  `<text x="${x}" y="${y}" font-family="Space Grotesk" font-weight="600" font-size="${size}" letter-spacing="${-size * 0.04}" fill="${fill}">${escapeSvg(value)}</text>`;

const cell = (x: number, y: number, width: number, height: number) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="14" fill="#17191f" stroke="#aa9fff" stroke-width="4"/>
  <rect x="${x + width - 10}" y="${y + height - 10}" width="20" height="20" rx="4" fill="#aa9fff" stroke="#0e1014" stroke-width="4"/>`;

async function contain(source: string, size: number) {
  return sharp(path.join(PUBLIC, source))
    .resize(size, size, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();
}

async function brand(): Promise<OverlayOptions> {
  return { input: await contain("/logo-white.png", 56), left: 72, top: 64 };
}

const brandName = text("QoreDB", 144, 104, 38);

async function shot(source: string, width: number) {
  const height = Math.round((width * 1310) / 2000);
  const mask = Buffer.from(
    `<svg width="${width}" height="${height}"><rect width="${width}" height="${height}" rx="16"/></svg>`,
  );
  return sharp(path.join(PUBLIC, source))
    .resize(width, height, { fit: "cover", position: "top" })
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();
}

async function write(name: string, svg: string, layers: OverlayOptions[]) {
  const target = path.join(OUTPUT, `${name}.jpg`);
  await mkdir(path.dirname(target), { recursive: true });
  await sharp(background(svg))
    .composite([await brand(), ...layers])
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(target);
}

async function writeShot(name: string, source: string) {
  const image = await sharp(await shot(source, 960))
    .extract({ left: 0, top: 0, width: 960, height: 462 })
    .png()
    .toBuffer();
  await write(name, brandName, [{ input: image, left: 120, top: 168 }]);
}

async function writeLogos(name: string, slugs: readonly string[]) {
  const columns = 8;
  const size = 72;
  const gap = 57;
  const layers = await Promise.all(
    slugs.slice(0, columns * 3).map(async (slug, index) => {
      const database = getDatabase(slug);
      if (!database) throw new Error(`Unknown database: ${slug}`);
      return {
        input: await contain(database.image, size),
        left: 72 + (index % columns) * (size + gap) + 18,
        top: 200 + Math.floor(index / columns) * (size + 56),
      };
    }),
  );
  await write(name, brandName, layers);
}

async function main() {
  await writeShot("default", DEFAULT_SHOT);
  await writeLogos("databases", DATABASE_SLUGS);

  for (const slug of DATABASE_SLUGS) {
    const database = getDatabase(slug);
    if (!database) continue;
    const size = Math.min(104, Math.floor(1500 / database.name.length));
    await write(
      `databases/${slug}`,
      `${brandName}${cell(72, 214, 176, 176)}${text(database.name, 72, 530, size)}`,
      [{ input: await contain(database.image, 112), left: 104, top: 246 }],
    );
  }

  for (const competitor of COMPETITORS) {
    await write(
      `compare/${competitor.slug}`,
      `${cell(68, 220, 432, 150)}${text("QoreDB", 100, 326, 104)}${text("vs", 548, 326, 64, "#a3a8b5")}${text(competitor.name, 72, 510, 104)}`,
      [],
    );
  }

  for (const feature of FEATURE_PAGES) {
    if (!feature.image) continue;
    if (!existsSync(path.join(PUBLIC, feature.image)))
      throw new Error(`Missing image: ${feature.image}`);
    await writeShot(`features/${feature.slug}`, feature.image);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
