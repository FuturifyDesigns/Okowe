import sharp from "sharp";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assets = path.join(__dirname, "..", "assets");
const src = path.join(
  "C:",
  "Users",
  "Odyxsey",
  ".cursor",
  "projects",
  "c-Users-Odyxsey-Downloads-okowe",
  "assets",
  "IMG-20261201-WA0024-c85021ba-19bc-4fdb-b13b-aae61339066b.jpg"
);

function isBg(r, g, b) {
  // Light grey / off-white studio backdrop only (keep logo whites that sit inside teal)
  const avg = (r + g + b) / 3;
  const spread = Math.max(r, g, b) - Math.min(r, g, b);
  return avg > 210 && spread < 18;
}

async function floodClear() {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const visited = new Uint8Array(width * height);
  const stack = [];

  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = y * width + x;
    if (visited[i]) return;
    const p = i * 4;
    if (!isBg(data[p], data[p + 1], data[p + 2])) return;
    visited[i] = 1;
    stack.push(i);
  };

  // Seed from edges
  for (let x = 0; x < width; x++) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    push(0, y);
    push(width - 1, y);
  }

  while (stack.length) {
    const i = stack.pop();
    const p = i * 4;
    data[p + 3] = 0;
    const x = i % width;
    const y = (i / width) | 0;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }

  const png = await sharp(data, {
    raw: { width, height, channels: 4 },
  })
    .trim()
    .png()
    .toBuffer();

  await sharp(png).resize({ width: 720, withoutEnlargement: true }).png().toFile(path.join(assets, "logo.png"));
  await sharp(png).resize({ width: 720, withoutEnlargement: true }).png().toFile(path.join(assets, "logo-full.png"));

  const meta = await sharp(png).metadata();
  const w = meta.width;
  const h = meta.height;
  const iconH = Math.round(h * 0.62);
  const icon = await sharp(png)
    .extract({ left: 0, top: 0, width: w, height: Math.min(iconH, h) })
    .trim()
    .png()
    .toBuffer();

  await sharp(icon)
    .resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(assets, "logo-mark.png"));
  await sharp(icon)
    .resize(64, 64, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(assets, "favicon-64.png"));
  await sharp(icon)
    .resize(32, 32, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(assets, "favicon.png"));
  await sharp(icon)
    .resize(180, 180, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(assets, "apple-touch-icon.png"));

  // Also rasterize SVG mark as crisp fallback favicon
  const svgMark = fs.readFileSync(path.join(assets, "logo-mark.svg"));
  await sharp(svgMark)
    .resize(64, 64, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(assets, "favicon.png"));

  console.log("logo fixed");
}

await floodClear();
