import sharp from "sharp";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const assets = path.join(root, "assets");
const screens = path.join(assets, "screens");
const srcDir = path.join(
  "C:",
  "Users",
  "Odyxsey",
  ".cursor",
  "projects",
  "c-Users-Odyxsey-Downloads-okowe",
  "assets"
);

const PHONE_W = 780;
const PHONE_H = 1688;

const screenMap = {
  countries: "IMG-20261201-WA0018-294db71c-c6d7-4bcf-8ee7-e0d829a36328.jpg",
  home: "IMG-20261201-WA0044-9430499d-a382-426c-96c0-27f342a9f17a.jpg",
  login: "IMG-20261201-WA0017-829bcb7c-5c74-4515-937c-8e64f1efd40e.jpg",
  explore: "IMG-20261201-WA0043-7447a5cb-bd8e-4c81-bf18-b4202b22049d.jpg",
  compare: "IMG-20261201-WA0041-7c33e301-82ca-42e0-9fb8-4b779d2d07e7.jpg",
  matrix: "IMG-20261201-WA0042-aca4ba85-9f5a-4ad1-b857-75e2d7a5231f.jpg",
  store: "IMG-20261201-WA0020-1bd80c8b-f76d-4543-9215-f385900da546.jpg",
  preloved: "IMG-20261201-WA0022-2fa9404e-89a9-40b2-8139-090337df8fc8.jpg",
  list: "IMG-20261201-WA0021-214eca3e-394d-4aca-9ca5-171b5033c561.jpg",
  profile: "IMG-20261201-WA0019-9f66e344-d6ee-49e0-8647-5f771c4461c0.jpg",
  tutoring: "IMG-20261201-WA0040-7a03bb21-b754-4b43-89cb-d31216fbd2ad.jpg",
  support: "IMG-20261201-WA0032-4060f80f-5e3c-44c6-922f-372d3c428b66.jpg",
  rankszw: "IMG-20261201-WA0031-d19ced0d-4698-4580-b768-275f18fe17bb.jpg",
  ranksbw: "IMG-20261201-WA0030-7dbd2f2c-3046-4766-aac7-ef2d0886e910.jpg",
  transport: "IMG-20261201-WA0028-81d5dccd-ea1a-4f14-a7f2-1a83b48ac146.jpg",
  bookings: "IMG-20261201-WA0026-5b1df18d-302c-4adc-9fa2-185307da1d5c.jpg",
  operator: "IMG-20261201-WA0029-d3735da8-dfa6-46b6-a9c9-7b2028964222.jpg",
  alerts: "IMG-20261201-WA0027-e1d383c6-a61f-4397-bcb8-5bea41619f37.jpg",
};

async function makeTransparentLogo() {
  const logoSrc = path.join(srcDir, "IMG-20261201-WA0024-c85021ba-19bc-4fdb-b13b-aae61339066b.jpg");
  const raw = await sharp(logoSrc).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data, info } = raw;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    // Knock out light grey / near-white studio background
    if (r > 220 && g > 220 && b > 220) {
      data[i + 3] = 0;
    } else if (r > 200 && g > 200 && b > 200 && Math.abs(r - g) < 12 && Math.abs(g - b) < 12) {
      data[i + 3] = 0;
    }
  }

  const trimmed = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .trim({ threshold: 8 })
    .png()
    .toBuffer();

  await sharp(trimmed).png().toFile(path.join(assets, "logo-full.png"));

  // Full wordmark for header / hero
  await sharp(trimmed)
    .resize({ width: 640, withoutEnlargement: true })
    .png()
    .toFile(path.join(assets, "logo.png"));

  const meta = await sharp(trimmed).metadata();
  const h = meta.height || 400;
  const w = meta.width || 400;
  // Icon is roughly the top ~58% of the stacked logo
  const iconH = Math.round(h * 0.58);
  const icon = await sharp(trimmed)
    .extract({ left: 0, top: 0, width: w, height: iconH })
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

  console.log("Logo processed");
}

async function cropForPhone(inputPath, outPath) {
  const img = sharp(inputPath);
  const meta = await img.metadata();
  const w = meta.width || 1080;
  const h = meta.height || 1920;

  // Chat exports often have soft padding / rounded corners — trim then cover-crop to phone ratio
  const buffer = await sharp(inputPath)
    .trim({ threshold: 18 })
    .toBuffer();

  const trimmedMeta = await sharp(buffer).metadata();
  const tw = trimmedMeta.width || w;
  const th = trimmedMeta.height || h;
  const targetRatio = PHONE_W / PHONE_H;
  const srcRatio = tw / th;

  let left = 0;
  let top = 0;
  let width = tw;
  let height = th;

  if (srcRatio > targetRatio) {
    // too wide
    width = Math.round(th * targetRatio);
    left = Math.round((tw - width) / 2);
  } else {
    // too tall — keep top of UI (status/header), crop bottom a bit less aggressively
    height = Math.round(tw / targetRatio);
    top = Math.round((th - height) * 0.08);
  }

  await sharp(buffer)
    .extract({
      left: Math.max(0, left),
      top: Math.max(0, top),
      width: Math.min(width, tw - left),
      height: Math.min(height, th - top),
    })
    .resize(PHONE_W, PHONE_H, { fit: "cover", position: "top" })
    .jpeg({ quality: 90 })
    .toFile(outPath);
}

async function processScreens() {
  fs.mkdirSync(screens, { recursive: true });
  for (const [name, file] of Object.entries(screenMap)) {
    const input = path.join(srcDir, file);
    if (!fs.existsSync(input)) {
      console.warn("missing", file);
      continue;
    }
    const rawOut = path.join(screens, `${name}.jpg`);
    const fitOut = path.join(screens, `${name}-fit.jpg`);
    await sharp(input).jpeg({ quality: 92 }).toFile(rawOut);
    await cropForPhone(input, fitOut);
    console.log("screen", name);
  }
}

await makeTransparentLogo();
await processScreens();
console.log("done");
