// Composites the transparent PNGs from blender-floating-previs.py over the page colour,
// softening the ground shadow and dissolving it before the image borders, then writes the
// 1440 + 720 webp sequence.
//
// The backdrop is flattened INTO the pixels, so whatever colour is used here must match
// .workflow-section in globals.css exactly or a seam appears at the canvas edges.
//
// Usage: node scripts/composite-blender-frames.mjs <rawDir> <outDir> [from] [to] [bgHex] [shadowGain] [halo]
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [rawDir, outDir, from = 0, to = 1e9, bgHex = "#e7e1d8", shadowGain = 0.5, halo = 0] =
  process.argv.slice(2);
const GAIN = Number(shadowGain);
const HALO = Number(halo);

const sm = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
const hex = bgHex.replace("#", "");
const BG = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));

for (const w of [1440, 720]) fs.mkdirSync(path.join(outDir, String(w)), { recursive: true });

const frames = fs.readdirSync(rawDir).filter((f) => f.endsWith(".png")).sort()
  .filter((f) => { const n = Number(f.slice(6, 10)) - 1; return n >= Number(from) && n <= Number(to); });

for (const f of frames) {
  const { data, info } = await sharp(path.join(rawDir, f)).raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;

  // Backdrop plate. The halo darkens behind the model and is forced to zero near every
  // border by edgeGuard, so the frame's outer pixels stay exactly the page colour.
  const plate = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let k = 0;
    if (HALO > 0) {
      const nx = (x / W - 0.5) / 0.5, ny = (y / H - 0.52) / 0.5;
      const r = Math.sqrt(nx * nx + ny * ny);
      const falloff = 1 - sm(r / 0.92);                       // fades out well before the border
      const edgeGuard = Math.min(sm((x / W) / 0.18), sm(((W - x) / W) / 0.18),
                                 sm((y / H) / 0.18), sm(((H - y) / H) / 0.18));
      k = HALO * falloff * edgeGuard;
    }
    const j = (y * W + x) * 3;
    for (let c = 0; c < 3; c++) plate[j + c] = Math.round(BG[c] * (1 - k));
  }

  // Ground shadow: the model itself is opaque, so partial alpha is shadow.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, a = data[i + 3];
    if (a > 0 && a < 250) {
      const fade = Math.min(sm((x / W) / 0.12), sm(((W - x) / W) / 0.12), sm(((H - y) / H) / 0.14));
      data[i + 3] = Math.round(a * GAIN * fade);
    }
  }

  const bgPlate = await sharp(plate, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer();
  const model = await sharp(data, { raw: info }).png().toBuffer();
  const flat = await sharp(bgPlate).composite([{ input: model }]).png().toBuffer();

  const name = f.replace(".png", ".webp");
  for (const w of [1440, 720])
    await sharp(flat).resize(w).webp({ quality: 95 }).toFile(path.join(outDir, String(w), name));
}
console.log(`composited ${frames.length} frames (gain=${GAIN}, halo=${HALO}, bg=${bgHex})`);
