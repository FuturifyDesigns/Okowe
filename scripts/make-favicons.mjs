import sharp from "sharp";
import fs from "fs";
import path from "path";

const outDir = "assets";
const svg = fs.readFileSync("assets/logo-mark.svg");

async function make(size, file, bg = "#ffffff") {
  const icon = await sharp(svg)
    .resize(Math.round(size * 0.78), Math.round(size * 0.78), {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: bg,
    },
  })
    .composite([{ input: icon, gravity: "centre" }])
    .png()
    .toFile(path.join(outDir, file));

  console.log(file, size);
}

await make(16, "favicon-16.png");
await make(32, "favicon-32.png");
await make(48, "favicon-48.png");
await make(64, "favicon-64.png");
await make(180, "apple-touch-icon.png");
await make(192, "favicon-192.png");
await make(512, "favicon-512.png");
await make(48, "favicon.png");

const mark = await sharp(svg)
  .resize(220, 300, {
    fit: "contain",
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  })
  .png()
  .toBuffer();

const ogSvg = `
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#f4fafa"/>
  <text x="520" y="300" font-family="Arial, sans-serif" font-size="84" font-weight="700" fill="#0a8f96">OKOWE</text>
  <text x="520" y="360" font-family="Arial, sans-serif" font-size="30" fill="#5a6f75">Schools across Botswana &amp; Zimbabwe</text>
</svg>`;

await sharp({
  create: {
    width: 1200,
    height: 630,
    channels: 3,
    background: { r: 244, g: 250, b: 250 },
  },
})
  .composite([
    { input: Buffer.from(ogSvg), top: 0, left: 0 },
    { input: mark, left: 220, top: 165 },
  ])
  .jpeg({ quality: 82 })
  .toFile("assets/og-image.jpg");

// Build a multi-size ICO from PNGs (ICO is RIFF-like; use packed PNG entries)
const sizes = [16, 32, 48];
const pngs = [];
for (const size of sizes) {
  pngs.push(fs.readFileSync(path.join(outDir, `favicon-${size}.png`)));
}

function createIco(pngBuffers) {
  const count = pngBuffers.length;
  const headerSize = 6 + count * 16;
  let offset = headerSize;
  const entries = [];
  for (const buf of pngBuffers) {
    const meta = {};
    // PNG IHDR width/height are at bytes 16-23 big-endian
    meta.width = buf[16] === 0 && buf[17] === 0 && buf[18] === 0 && buf[19] === 0 ? 256 : buf[19] || buf[16];
    // For our generated PNGs sharp writes actual size; read from IHDR
    const w = buf.readUInt32BE(16);
    const h = buf.readUInt32BE(20);
    entries.push({ w, h, buf, offset });
    offset += buf.length;
  }
  const out = Buffer.alloc(offset);
  out.writeUInt16LE(0, 0);
  out.writeUInt16LE(1, 2);
  out.writeUInt16LE(count, 4);
  let entryOffset = 6;
  for (const e of entries) {
    out.writeUInt8(e.w >= 256 ? 0 : e.w, entryOffset);
    out.writeUInt8(e.h >= 256 ? 0 : e.h, entryOffset + 1);
    out.writeUInt8(0, entryOffset + 2);
    out.writeUInt8(0, entryOffset + 3);
    out.writeUInt16LE(1, entryOffset + 4);
    out.writeUInt16LE(32, entryOffset + 6);
    out.writeUInt32LE(e.buf.length, entryOffset + 8);
    out.writeUInt32LE(e.offset, entryOffset + 12);
    e.buf.copy(out, e.offset);
    entryOffset += 16;
  }
  return out;
}

fs.writeFileSync("favicon.ico", createIco(pngs));
fs.copyFileSync("favicon.ico", path.join(outDir, "favicon.ico"));
console.log("favicon.ico + og-image.jpg ready");
