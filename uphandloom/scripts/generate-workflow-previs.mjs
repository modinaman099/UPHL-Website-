// TEMPORARY PREVIS frame generator for the construction workflow section.
//
// Renders a fixed-camera room being assembled (16 stages) into numbered WebP
// frames + a manifest. These frames are an animatic: they define choreography
// and timing for the production renders (Blender / archviz) that will replace
// them. The website engine only reads the manifest + numbered frames, so real
// renders can be dropped into public/workflow/ without touching the code.
//
// Usage:  node scripts/generate-workflow-previs.mjs            (all frames)
//         node scripts/generate-workflow-previs.mjs 0 40       (frame range)
//         node scripts/generate-workflow-previs.mjs manifest   (manifest only)
//
// shortcut: flat-shaded boxes with a software z-buffer, no textures/GI;
// replace with production renders rather than improving this renderer.
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public/workflow");
const MANIFEST = path.join(ROOT, "src/data/workflow-sequence.json");

const W = 1600, H = 900, SS = 2, RW = W * SS, RH = H * SS;
const SIZES = [1600, 800];
const STAGES = 16;
const F = 18; // frames per stage
const COUNT = STAGES * F + 1; // frame 0 = bare shell

// ───────────────────────── scene description ─────────────────────────
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const els = [];
let nextId = 1;
// add a box. opts: t [t0,t1] global time; from [dx,dy,dz] start offset;
// grow {axis, anchor}; alpha; ghost [[a,b]] cutaway windows; emit {at, color}; id (shared outline group)
function add(min, max, color, opts = {}) {
  els.push({ min, max, color: hex(color), alpha: 1, ...opts, id: opts.id ?? nextId++, emit: opts.emit && { ...opts.emit, color: hex(opts.emit.color) } });
}
// i-th of n items spread across [a,b] of a 1-based stage; each lasts k slots (overlap)
const st = (stage, a, b, n = 1, i = 0, k = 1) => {
  const slot = (b - a) / (n + k - 1);
  return [stage - 1 + a + i * slot, stage - 1 + a + i * slot + slot * k];
};

const X = 3.4, D = 6, HT = 3.2, CL = 2.7, WT = 0.22; // half width, depth, slab height, ceiling height, wall thickness
const FLOOR = 0.045; // finished floor level
const C = {
  wall: "#bdb6aa", slab: "#b1aa9e", floor: "#a59e93", supply: "#6f93a6", drain: "#5b5650", fire: "#b5483a",
  conduit: "#46525c", duct: "#c3c7c9", screed: "#8f8a82", tileA: "#d9d1c4", tileB: "#d2cabd", grid: "#f2efe9",
  panel: "#ebe7de", timber: "#b08a5f", door: "#6f4e37", putty: "#cdc6ba", paint: "#f1ece2", paper: "#b9aa92",
  walnut: "#7b5b41", carcass: "#e6dfd2", front: "#dad0c0", stone: "#3b3835", alu: "#5c5248", glass: "#cfe0e4",
  bronze: "#b58a60", steel: "#2f2c29", lightOff: "#d6d2ca", lightOn: "#fff3d2", white: "#f4f2ee", chrome: "#b9bcc0",
  oak: "#c9a77d", charcoal: "#2b2824", ivory: "#e6ded0", blind: "#e3dccd", curtain: "#b7a58c", carpet: "#6a655f", rug: "#8b7d6b",
};

// ── bare shell (present from frame 0). Windows on the back wall, door on the left wall.
const WIN = [[0.7, 1.8], [2.1, 3.2]], WY = [0.9, 2.4], DOOR = [4.7, 5.6], DOORH = 2.1;
const shell = { id: 0 };
add([-X - WT, -0.25, -WT], [X + WT, 0, D], C.floor, shell);
add([-X - WT, HT, -WT], [X + WT, HT + 0.25, D], C.slab, shell);
add([X, 0, -WT], [X + WT, HT, D], C.wall, shell);
add([-X - WT, 0, -WT], [-X, HT, DOOR[0]], C.wall, shell);
add([-X - WT, DOORH, DOOR[0]], [-X, HT, DOOR[1]], C.wall, shell);
add([-X - WT, 0, DOOR[1]], [-X, HT, D], C.wall, shell);
add([-X, 0, -WT], [WIN[0][0], HT, 0], C.wall, shell);
add([WIN[0][1], 0, -WT], [WIN[1][0], HT, 0], C.wall, shell);
add([WIN[1][1], 0, -WT], [X, HT, 0], C.wall, shell);
for (const [a, b] of WIN) {
  add([a, 0, -WT], [b, WY[0], 0], C.wall, shell);
  add([a, WY[1], -WT], [b, HT, 0], C.wall, shell);
}

// run of n segments along an axis that "telescope" out from the source end
function run(axis, a, b, fixed, half, color, n, timeOf, fromLen) {
  const len = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const lo = a + i * len, hi = lo + len;
    const min = [0, 0, 0], max = [0, 0, 0], from = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      if (k === axis) { min[k] = Math.min(lo, hi); max[k] = Math.max(lo, hi); from[k] = -Math.sign(b - a) * fromLen; }
      else { min[k] = fixed[k] - half; max[k] = fixed[k] + half; }
    }
    add(min, max, color, { t: timeOf(i), from });
  }
}

// ── 01 Plumbing (+ fire-safety piping)
{
  const px = -X + 0.05;
  run(1, HT, 0.4, [px, 0, 0.2], 0.035, C.supply, 3, (i) => st(1, 0.05, 0.27, 3, i, 2), 0.9);
  run(2, 0.2, 4.2, [px, 1.05, 0], 0.03, C.supply, 5, (i) => st(1, 0.18, 0.48, 5, i, 2), 0.8);
  run(2, 0.2, 4.2, [px, 0.45, 0], 0.04, C.drain, 5, (i) => st(1, 0.22, 0.52, 5, i, 2), 0.8);
  [1.2, 4.15].forEach((z, i) => {
    add([px - 0.03, 1.02, z - 0.03], [-X + 0.2, 1.08, z + 0.03], C.supply, { t: st(1, 0.46, 0.6, 2, i), from: [0.5, 0, 0] });
    add([px - 0.03, 0.41, z - 0.04], [-X + 0.2, 0.49, z + 0.04], C.drain, { t: st(1, 0.5, 0.62, 2, i), from: [0.5, 0, 0] });
  });
  const fy = 3.12, fx = -0.6;
  run(2, D, 0, [fx, fy, 0], 0.03, C.fire, 6, (i) => st(1, 0.5, 0.7, 6, 5 - i, 2), 1.6);
  [1, 3, 5].forEach((z, i) => {
    run(0, fx, -2.8, [0, fy, z], 0.025, C.fire, 2, (j) => st(1, 0.62, 0.8, 4, i + j, 1), 0.7);
    run(0, fx, 2.8, [0, fy, z], 0.025, C.fire, 2, (j) => st(1, 0.62, 0.8, 4, i + j, 1), 0.7);
    [-2.2, 0.9, 2.4].forEach((x, j) => add([x - 0.03, 2.64, z - 0.03], [x + 0.03, fy, z + 0.03], C.fire, { t: st(1, 0.72, 0.84, 9, i * 3 + j, 3), from: [0, 0.45, 0] }));
  });
}

// ── 02 Electrical conduit
const LIGHTS = [[-2.3, 2.5], [-0.9, 2.9], [-0.9, 4.0], [-2.4, 5.0], [1.9, 4.3], [1.9, 5.3]]; // linear light centres (x, z)
{
  const cy = 3.18;
  [2.2, 4.6].forEach((z, r) => run(0, -X + 0.02, X - 0.02, [0, cy, z], 0.015, C.conduit, 6, (i) => st(2, 0.05, 0.4, 7, i + r, 2), 1.0));
  const drops = [["L", 4.45, 1.2], ["L", 1.5, 1.15], ["B", -0.1, 0.3], ["B", 1.95, 0.3], ["R", 4.2, 0.3]];
  drops.forEach(([wall, p, yEnd], i) => {
    const fixed = wall === "L" ? [-X + 0.035, 0, p] : wall === "R" ? [X - 0.035, 0, p] : [p, 0, 0.035];
    run(1, cy, yEnd, fixed, 0.015, C.conduit, 2, (j) => st(2, 0.36, 0.66, 6, i + j, 1), 0.8);
    const b = wall === "L" ? [[-X + 0.01, yEnd - 0.06, p - 0.05], [-X + 0.07, yEnd + 0.06, p + 0.05]] : wall === "R" ? [[X - 0.07, yEnd - 0.06, p - 0.05], [X - 0.01, yEnd + 0.06, p + 0.05]] : [[p - 0.05, yEnd - 0.06, 0.01], [p + 0.05, yEnd + 0.06, 0.07]];
    add(b[0], b[1], C.conduit, { t: st(2, 0.62, 0.8, 5, i, 2), from: wall === "L" ? [0.5, 0, 0] : wall === "R" ? [-0.5, 0, 0] : [0, 0, 0.5] });
  });
  LIGHTS.forEach(([x, z], i) => add([x - 0.05, cy - 0.05, z - 0.05], [x + 0.05, cy + 0.015, z + 0.05], C.conduit, { t: st(2, 0.64, 0.84, 6, i, 2), from: [0, -0.5, 0] }));
}

// ── 03 HVAC & AC
{
  for (let i = 0; i < 6; i++) add([-2.15, 2.78, 0.4 + i * 0.9], [-1.45, 3.06, 1.3 + i * 0.9], C.duct, { t: st(3, 0.05, 0.4, 6, i, 2), from: [0, 0.9, 0] });
  [1.5, 4.2].forEach((z, r) => {
    for (let i = 0; i < 4; i++) add([-1.45 + i * 1.05, 2.8, z - 0.2], [-1.45 + (i + 1) * 1.05, 3.04, z + 0.2], C.duct, { t: st(3, 0.36, 0.66, 5, i + r, 2), from: [1.3, 0, 0] });
    [-0.35, 2.15].forEach((x, j) => add([x - 0.25, 2.69, z - 0.25], [x + 0.25, 2.8, z + 0.25], C.duct, { t: st(3, 0.6, 0.8, 4, r * 2 + j, 2), from: [0, -0.6, 0] }));
  });
  add([1.25, 2.69, 4.75], [2.05, 2.98, 5.55], C.white, { t: st(3, 0.62, 0.84), from: [0, 0, 2.2] });
}

// ── 04 Flooring & tiling
{
  for (let i = 0; i < 4; i++) add([-X, 0, i * 1.5], [X, 0.02, (i + 1) * 1.5], C.screed, { t: st(4, 0.04, 0.3, 4, i, 2), from: [0, 0, 2.4] });
  const cols = 10, rows = 10, tw = (2 * X) / cols, td = D / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    add([-X + c * tw, 0.02, r * td], [-X + (c + 1) * tw, FLOOR, (r + 1) * td], (r + c) % 2 ? C.tileA : C.tileB, { t: st(4, 0.26, 0.84, rows + cols - 1, r + c, 5), from: [0, 0.4, 0.3] });
}

// ── 05 False ceiling
{
  [-2.55, -0.85, 0.85, 2.55].forEach((x, i) => [1, 3, 5].forEach((z, j) => add([x - 0.01, 2.76, z - 0.01], [x + 0.01, HT, z + 0.01], C.grid, { t: st(5, 0.04, 0.22, 6, i + j, 2), grow: { axis: 1, anchor: "max" } })));
  const cw = 0.85;
  for (let i = 1; i < 8; i++) add([-X + i * cw - 0.015, 2.73, 0], [-X + i * cw + 0.015, 2.76, D], C.grid, { t: st(5, 0.16, 0.46, 7, i - 1, 3), from: [0, 0, 2.6] });
  for (let j = 1; j < 6; j++) add([-X, 2.73, j - 0.015], [X, 2.76, j + 0.015], C.grid, { t: st(5, 0.4, 0.58, 5, j - 1, 2), from: [1.6, 0, 0] });
  for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) {
    const ghost = r >= 2 ? [[12.04, 12.64]] : undefined; // cutaway while lighting is installed (stage 13)
    add([-X + c * cw + 0.012, CL, r + 0.012], [-X + (c + 1) * cw - 0.012, 2.73, r + 1 - 0.012], C.panel, { t: st(5, 0.52, 0.84, 13, r + c, 4), from: [0, 0.4, 0], ghost });
  }
}

// ── 06 Carpentry & woodwork
{
  const fx = [-X - WT, -X + 0.04];
  add([fx[0], 0, DOOR[0]], [fx[1], DOORH, DOOR[0] + 0.06], C.timber, { t: st(6, 0.05, 0.2), from: [0.8, 0, 0] });
  add([fx[0], 0, DOOR[1] - 0.06], [fx[1], DOORH, DOOR[1]], C.timber, { t: st(6, 0.1, 0.25), from: [0.8, 0, 0] });
  add([fx[0], DOORH - 0.06, DOOR[0]], [fx[1], DOORH, DOOR[1]], C.timber, { t: st(6, 0.15, 0.3), from: [0.8, 0, 0] });
  add([-X - 0.05, 0.01, DOOR[0] + 0.06], [-X - 0.01, DOORH - 0.06, DOOR[1] - 0.06], C.door, { t: st(6, 0.28, 0.5), from: [1.1, 0, 0] });
  WIN.forEach(([a, b], w) => {
    const t = (i) => st(6, 0.3, 0.6, 8, w * 4 + i, 2), from = [0, 0, 1.0];
    add([a, WY[0], -WT], [b, WY[0] + 0.04, 0.02], C.timber, { t: t(0), from });
    add([a, WY[1] - 0.04, -WT], [b, WY[1], 0.02], C.timber, { t: t(1), from });
    add([a, WY[0], -WT], [a + 0.04, WY[1], 0.02], C.timber, { t: t(2), from });
    add([b - 0.04, WY[0], -WT], [b, WY[1], 0.02], C.timber, { t: t(3), from });
  });
  add([-X + 0.1, 0, 0], [-0.3, 0.05, 0.09], C.timber, { t: st(6, 0.5, 0.62), from: [0, 0, 1.2] });
  add([-X + 0.1, 2.65, 0], [-0.3, CL, 0.09], C.timber, { t: st(6, 0.54, 0.66), from: [0, 0, 1.2] });
  for (let i = 0; i < 7; i++) add([-X + 0.1 + i * 0.492, 0.05, 0], [-X + 0.15 + i * 0.492, 2.65, 0.09], C.timber, { t: st(6, 0.6, 0.84, 7, i, 2), from: [0, 0, 1.2] });
}

// ── 07 wall lining/putty, 08 paint: strips that sweep along each wall
{
  const strips = []; // [wall, a, b, y0, y1]
  const lz = [0.1, 0.7, 1.3, 1.9, 2.5, 3.1, 3.7, 4.2, 4.7];
  for (let i = 0; i < lz.length - 1; i++) strips.push(["L", lz[i], lz[i + 1], 0, CL]);
  strips.push(["L", DOOR[0], DOOR[1], DOORH, CL], ["L", DOOR[1], D, 0, CL]);
  const bx = [-0.3, 0.2, 0.7, 1.25, 1.8, 2.1, 2.65, 3.2, X - 0.1];
  for (let i = 0; i < bx.length - 1; i++) {
    const inWin = WIN.some(([a, b]) => bx[i] >= a && bx[i + 1] <= b);
    if (inWin) strips.push(["B", bx[i], bx[i + 1], 0, WY[0]], ["B", bx[i], bx[i + 1], WY[1], CL]);
    else strips.push(["B", bx[i], bx[i + 1], 0, CL]);
  }
  for (let i = 0; i < 10; i++) strips.push(["R", i * 0.6, (i + 1) * 0.6, 0, CL]);
  const box = ([wall, a, b, y0, y1], th) => wall === "L" ? [[-X, y0, a], [-X + th, y1, b]] : wall === "R" ? [[X - th, y0, a], [X, y1, b]] : [[a, y0, 0], [b, y1, th]];
  strips.forEach((s, i) => {
    const ghost = s[0] === "L" && s[1] >= 3.7 && s[2] <= 4.7 ? [[13.04, 13.64]] : undefined; // cutaway at the basin (stage 14)
    const [m1, M1] = box(s, 0.1), [m2, M2] = box(s, 0.112);
    add(m1, M1, C.putty, { t: st(7, 0.05, 0.84, strips.length, i, 4), grow: { axis: 1, anchor: "min" }, ghost });
    add(m2, M2, C.paint, { t: st(8, 0.05, 0.7, strips.length, i, 4), grow: { axis: 1, anchor: "max" }, ghost });
  });
  add([-X - 0.01, 0.01, DOOR[0] + 0.06], [-X - 0.004, DOORH - 0.06, DOOR[1] - 0.06], "#5d3f2c", { t: st(8, 0.68, 0.84), grow: { axis: 1, anchor: "max" } }); // door polish coat
}

// ── 09 Wallpaper & wall panelling
{
  for (let i = 0; i < 5; i++) add([X - 0.12, 0, 3.05 + i * 0.58], [X, CL, 3.05 + (i + 1) * 0.58], C.paper, { t: st(9, 0.05, 0.42, 5, i, 2), grow: { axis: 1, anchor: "max" } });
  for (let i = 0; i < 6; i++) {
    const a = -X + 0.1 + i * 0.5, t = st(9, 0.36, 0.84, 6, i, 2), from = [0, 0, 1.6], id = nextId++;
    add([a + 0.005, 0.05, 0.09], [a + 0.495, 2.68, 0.13], C.walnut, { t, from, id });
    for (let r = 0; r < 4; r++) add([a + 0.05 + r * 0.115, 0.05, 0.13], [a + 0.1 + r * 0.115, 2.68, 0.15], C.walnut, { t, from });
  }
}

// ── 10 Kitchen (pantry) & wardrobe: carcass first, then fronts
{
  const x0 = -X + 0.112, xf = -2.72;
  add([x0, FLOOR, 0.3], [xf - 0.06, 0.1, 2.2], C.steel, { t: st(10, 0.04, 0.16), from: [1.4, 0, 0] });
  for (let i = 0; i < 3; i++) {
    const z0 = 0.3 + i * 0.635, z1 = z0 + 0.63;
    add([x0, 0.1, z0], [xf, 0.86, z1], C.carcass, { t: st(10, 0.08, 0.36, 3, i, 2), from: [1.4, 0, 0] });
    add([xf, 0.11, z0 + 0.01], [xf + 0.02, 0.85, z1 - 0.01], C.front, { t: st(10, 0.3, 0.48, 3, i, 2), from: [0.5, 0, 0] });
    add([x0, 1.5, z0], [-2.95, 2.2, z1], C.carcass, { t: st(10, 0.5, 0.7, 3, i, 2), from: [1.2, 0, 0] });
    add([-2.95, 1.51, z0 + 0.01], [-2.93, 2.19, z1 - 0.01], C.front, { t: st(10, 0.62, 0.78, 3, i, 2), from: [0.5, 0, 0] });
  }
  add([x0, 0.86, 0.28], [xf + 0.04, 0.9, 2.21], C.stone, { t: st(10, 0.44, 0.6), from: [0, 0.6, 0] });
  for (let i = 0; i < 2; i++) {
    const z0 = 2.4 + i * 0.6;
    add([x0, FLOOR, z0], [xf, 2.5, z0 + 0.6], C.carcass, { t: st(10, 0.58, 0.8, 2, i, 1), from: [1.6, 0, 0] });
    add([xf, FLOOR + 0.05, z0 + 0.01], [xf + 0.02, 2.49, z0 + 0.59], C.walnut, { t: st(10, 0.7, 0.84, 2, i, 1), from: [0.5, 0, 0] });
  }
}

// ── 11 Glass & aluminium: frames first, glass slides horizontally into them
const PX = 0.5, PZ = 3.0; // glass cabin partition lines
{
  const glass = { alpha: 0.3 };
  WIN.forEach(([a, b], w) => {
    const t = st(11, 0.05, 0.24, 2, w), from = [0, 0, 1.0], x0 = a + 0.04, x1 = b - 0.04, y0 = WY[0] + 0.04, y1 = WY[1] - 0.04, id = nextId++;
    add([x0, y0, -0.08], [x1, y0 + 0.05, -0.02], C.alu, { t, from, id });
    add([x0, y1 - 0.05, -0.08], [x1, y1, -0.02], C.alu, { t, from, id });
    add([x0, y0, -0.08], [x0 + 0.05, y1, -0.02], C.alu, { t, from, id });
    add([x1 - 0.05, y0, -0.08], [x1, y1, -0.02], C.alu, { t, from, id });
    add([x0 + 0.05, y0 + 0.05, -0.055], [x1 - 0.05, y1 - 0.05, -0.045], C.glass, { ...glass, t: st(11, 0.2, 0.4, 2, w), from: [-1.3, 0, 0] });
  });
  const ch = (min, max, t) => add(min, max, C.alu, { t, from: [0, 0, 2.4] });
  ch([PX, FLOOR, PZ - 0.03], [X - 0.112, 0.085, PZ + 0.03], st(11, 0.3, 0.42));
  ch([PX, 2.66, PZ - 0.03], [X - 0.112, CL, PZ + 0.03], st(11, 0.33, 0.45));
  ch([PX - 0.03, FLOOR, 0.112], [PX + 0.03, 0.085, PZ - 0.03], st(11, 0.36, 0.48));
  ch([PX - 0.03, 2.66, 0.112], [PX + 0.03, CL, PZ - 0.03], st(11, 0.39, 0.51));
  const post = (x, z, i) => ch([x - 0.025, 0.085, z - 0.025], [x + 0.025, 2.66, z + 0.025], st(11, 0.44, 0.6, 5, i, 2));
  post(PX, PZ, 0); post(1.46, PZ, 1); post(2.42, PZ, 2); post(PX, 1.0, 3); post(PX, 2.0, 4);
  const xs = [PX + 0.025, 1.46, 2.42, X - 0.112];
  for (let i = 2; i >= 0; i--) add([xs[i] + 0.025, 0.085, PZ - 0.006], [xs[i + 1] - 0.025, 2.66, PZ + 0.006], C.glass, { ...glass, t: st(11, 0.56, 0.74, 3, 2 - i, 1), from: [-(1.2 + i * 0.5), 0, 0] });
  [[0.112, 1.0], [1.0, 2.0]].forEach(([a, b], i) => add([PX - 0.006, 0.085, a + 0.025], [PX + 0.006, 2.66, b - 0.025], C.glass, { ...glass, t: st(11, 0.62, 0.8, 2, i, 1), from: [0, 0, 3.4] }));
  add([PX - 0.008, 0.07, 2.04], [PX + 0.008, 2.2, 2.95], C.glass, { ...glass, alpha: 0.38, t: st(11, 0.74, 0.86), from: [0, 0, 3.0] }); // glass door
  add([PX - 0.03, 2.2, 2.0], [PX + 0.03, 2.26, PZ], C.alu, { t: st(11, 0.72, 0.84), from: [0, 0, 3.0] });
}

// ── 12 Metal fabrication: bronze fin screen + pulls/handles
{
  const sx = 0.6;
  add([sx - 0.045, FLOOR, 3.6], [sx + 0.045, 0.07, 5.6], C.steel, { t: st(12, 0.05, 0.22), from: [0, 0, 2.2] });
  add([sx - 0.045, 2.67, 3.6], [sx + 0.045, CL, 5.6], C.steel, { t: st(12, 0.1, 0.27), from: [0, 0, 2.2] });
  for (let i = 0; i < 12; i++) add([sx - 0.035, 0.07, 3.66 + i * 0.165], [sx + 0.035, 2.67, 3.69 + i * 0.165], C.bronze, { t: st(12, 0.24, 0.7, 12, i, 3), from: [0, 0, 2.2] });
  const pull = (min, max, i, from) => add(min, max, C.bronze, { t: st(12, 0.68, 0.84, 4, i, 1), from });
  pull([-X, 0.9, 5.4], [-X + 0.035, 1.3, 5.43], 0, [0.5, 0, 0]);
  pull([PX - 0.04, 0.9, 2.1], [PX + 0.04, 1.3, 2.125], 1, [0, 0, 0.6]);
  pull([-2.7, 1.1, 2.94], [-2.675, 1.5, 2.965], 2, [0.5, 0, 0]);
  pull([-2.7, 1.1, 3.035], [-2.675, 1.5, 3.06], 3, [0.5, 0, 0]);
}

// ── 13 Electrical & lighting (ceiling cutaway shows fixtures meeting their conduit points)
const LIGHTS_ON = 12.76;
{
  const emit = { at: LIGHTS_ON, color: C.lightOn };
  LIGHTS.forEach(([x, z], i) => add([x - 0.6, 2.685, z - 0.06], [x + 0.6, 2.7, z + 0.06], C.lightOff, { t: st(13, 0.1, 0.5, 6, i, 2), from: [0, 0.38, 0], emit }));
  [[-2.6, 3.5], [-2.9, 1.2], [-1.6, 1.0], [0.0, 5.2], [2.9, 3.6], [2.9, 5.6], [1.0, 0.6], [2.9, 0.6]].forEach(([x, z], i) =>
    add([x - 0.07, 2.69, z - 0.07], [x + 0.07, 2.7, z + 0.07], C.lightOff, { t: st(13, 0.16, 0.54, 8, i, 2), from: [0, 0.38, 0], emit }));
  [1.55, 2.5].forEach((x, i) => {
    const t = st(13, 0.3, 0.58, 2, i, 1), from = [0, 1.0, 0], id = nextId++;
    add([x - 0.006, 1.75, 1.444], [x + 0.006, CL, 1.456], C.steel, { t, from, id });
    add([x - 0.14, 1.55, 1.31], [x + 0.14, 1.75, 1.59], C.bronze, { t, from, id });
    add([x - 0.1, 1.54, 1.35], [x + 0.1, 1.55, 1.55], C.lightOff, { t, from, emit });
  });
  const plate = (min, max, i, from) => add(min, max, C.white, { t: st(13, 0.5, 0.72, 4, i, 1), from });
  plate([-X + 0.112, 1.14, 4.4], [-X + 0.125, 1.26, 4.5], 0, [0.5, 0, 0]);
  plate([-0.15, 0.24, 0.112], [-0.05, 0.36, 0.125], 1, [0, 0, 0.5]);
  plate([1.9, 0.24, 0.112], [2.0, 0.36, 0.125], 2, [0, 0, 0.5]);
  plate([X - 0.135, 0.24, 4.15], [X - 0.12, 0.36, 4.25], 3, [-0.5, 0, 0]);
}

// ── 14 Sanitaryware & fittings (wall cutaway shows the supply/drain stub-outs being connected)
{
  const wx = -X + 0.112;
  add([wx, 0.78, 3.9], [-2.9, 0.9, 4.4], C.white, { t: st(14, 0.12, 0.4), from: [1.0, 0, 0] });
  add([wx, 0.45, 4.125], [-3.12, 0.78, 4.175], C.chrome, { t: st(14, 0.32, 0.46), from: [0.6, 0, 0] });
  add([-3.26, 0.9, 4.13], [-3.22, 1.06, 4.17], C.chrome, { t: st(14, 0.4, 0.52), from: [0, 0.4, 0] });
  add([-3.26, 1.03, 4.135], [-3.1, 1.06, 4.165], C.chrome, { t: st(14, 0.4, 0.52), from: [0, 0.4, 0] });
  add([wx, 1.15, 3.85], [wx + 0.02, 1.95, 4.45], "#aebfc4", { t: st(14, 0.48, 0.64), from: [0, 0.7, 0] });
  add([-3.22, 0.9, 1.0], [-2.8, 0.908, 1.5], C.chrome, { t: st(14, 0.56, 0.7), from: [0, 0.5, 0] });
  add([-3.18, 0.905, 1.04], [-2.84, 0.91, 1.46], "#6f7275", { t: st(14, 0.56, 0.7), from: [0, 0.5, 0] });
  add([-3.27, 0.9, 1.23], [-3.23, 1.2, 1.27], C.chrome, { t: st(14, 0.66, 0.8), from: [0, 0.5, 0] });
  add([-3.27, 1.17, 1.235], [-3.05, 1.2, 1.265], C.chrome, { t: st(14, 0.66, 0.8), from: [0, 0.5, 0] });
}

// ── 15 Furniture
{
  const chair = (x, z, backSide, t, from, seat = C.charcoal) => { // backSide: +1 back at higher z, -1 at lower z
    const id = nextId++, o = { t, from, id };
    add([x - 0.2, FLOOR, z - 0.2], [x + 0.2, 0.075, z + 0.2], C.steel, o);
    add([x - 0.025, 0.075, z - 0.025], [x + 0.025, 0.42, z + 0.025], C.steel, o);
    add([x - 0.23, 0.42, z - 0.23], [x + 0.23, 0.48, z + 0.23], seat, o);
    add([x - 0.22, 0.48, backSide > 0 ? z + 0.19 : z - 0.23], [x + 0.22, 0.92, backSide > 0 ? z + 0.23 : z - 0.19], seat, o);
  };
  const desk = (x0, z0, t) => {
    const id = nextId++, o = { t, from: [0, 0, 3.0], id };
    add([x0, 0.72, z0], [x0 + 1.1, 0.75, z0 + 0.65], C.oak, o);
    add([x0 + 0.02, FLOOR, z0 + 0.05], [x0 + 0.06, 0.72, z0 + 0.6], C.charcoal, o);
    add([x0 + 1.04, FLOOR, z0 + 0.05], [x0 + 1.08, 0.72, z0 + 0.6], C.charcoal, o);
  };
  [-1.35, -0.25].forEach((x, i) => chair(x, 2.2, -1, st(15, 0.04, 0.2, 2, i), [0, 0, 3.0]));
  [-1.9, -0.8].forEach((x, i) => desk(x, 2.5, st(15, 0.14, 0.34, 2, i)));
  [-1.9, -0.8].forEach((x, i) => desk(x, 3.15, st(15, 0.24, 0.44, 2, i)));
  add([-1.9, 0.75, 3.135], [0.3, 1.1, 3.165], C.ivory, { t: st(15, 0.36, 0.48), from: [0, 0.6, 0] });
  [-1.35, -0.25].forEach((x, i) => chair(x, 4.1, 1, st(15, 0.38, 0.54, 2, i), [0, 0, 2.6]));
  {
    const t = st(15, 0.44, 0.62), from = [0, 0.65, 0], id = nextId++;
    add([1.1, 0.72, 1.0], [2.9, 0.76, 1.9], C.walnut, { t, from, id });
    add([1.35, FLOOR, 1.25], [1.45, 0.72, 1.65], C.steel, { t, from, id });
    add([2.55, FLOOR, 1.25], [2.65, 0.72, 1.65], C.steel, { t, from, id });
  }
  [1.4, 2.0, 2.6].forEach((x, i) => {
    chair(x, 0.72, -1, st(15, 0.56, 0.74, 3, i, 1), [0, 0, -0.45], C.ivory);
    chair(x, 2.2, 1, st(15, 0.58, 0.76, 3, i, 1), [0, 0, 0.45], C.ivory);
  });
  {
    const t = st(15, 0.6, 0.8), from = [0, 0, 2.6], id = nextId++;
    add([2.6, FLOOR, 3.65], [3.25, 0.16, 5.35], C.charcoal, { t, from, id });
    add([2.55, 0.16, 3.6], [3.26, 0.44, 5.4], C.ivory, { t, from, id });
    add([3.08, 0.44, 3.6], [3.26, 0.84, 5.4], C.ivory, { t, from, id });
    add([2.55, 0.44, 3.6], [3.08, 0.6, 3.74], C.ivory, { t, from, id });
    add([2.55, 0.44, 5.26], [3.08, 0.6, 5.4], C.ivory, { t, from, id });
  }
  {
    const t = st(15, 0.68, 0.84), from = [0, 0, 2.4], id = nextId++;
    add([1.2, 0.14, 4.2], [1.85, 0.42, 4.85], C.bronze, { t, from, id });
    add([1.2, 0.42, 4.2], [1.32, 0.78, 4.85], C.bronze, { t, from, id });
    add([1.24, FLOOR, 4.24], [1.81, 0.14, 4.81], C.steel, { t, from, id });
    add([1.98, 0.32, 4.15], [2.42, 0.36, 4.95], C.stone, { t: st(15, 0.72, 0.86), from, id: nextId });
    add([2.14, FLOOR, 4.45], [2.26, 0.32, 4.65], C.steel, { t: st(15, 0.72, 0.86), from, id: nextId++ });
  }
}

// ── 16 Curtains, blinds & carpets
{
  WIN.forEach(([a, b], w) => {
    add([a, 2.36, 0.02], [b, 2.45, 0.11], C.white, { t: st(16, 0.05, 0.2, 2, w), from: [0, 0, 0.9] });
    add([a + 0.03, 1.35, 0.05], [b - 0.03, 2.36, 0.062], C.blind, { t: st(16, 0.18, 0.44, 2, w), grow: { axis: 1, anchor: "max" } });
  });
  add([0.56, 2.6, 0.13], [X - 0.12, 2.64, 0.17], C.steel, { t: st(16, 0.24, 0.36), from: [0, 0, 0.9] });
  [[0.57, 0.72], [1.82, 2.08], [3.17, 3.28]].forEach(([a, b], i) => add([a, 0.06, 0.12], [b, 2.6, 0.2], C.curtain, { t: st(16, 0.34, 0.6, 3, i, 2), grow: { axis: 1, anchor: "max" } }));
  for (let i = 0; i < 4; i++) add([0.54 + i * 0.686, FLOOR, 0.115], [0.54 + (i + 1) * 0.686, 0.058, 2.96], C.carpet, { t: st(16, 0.5, 0.76, 4, i, 2), grow: { axis: 2, anchor: "min" } });
  add([1.0, FLOOR, 3.9], [2.6, 0.057, 5.3], C.rug, { t: st(16, 0.7, 0.86), grow: { axis: 0, anchor: "min" } });
}

// ───────────────────────── animation ─────────────────────────
const easeIO = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
// remaining travel 1→0: glide to just short of the seat, then a short firm "lock-in"
const remaining = (p) => (p < 0.84 ? 1 - 0.965 * easeIO(p / 0.84) : 0.035 * (1 - ((p - 0.84) / 0.16) ** 2));

function stateAt(el, T) {
  let min = el.min, max = el.max, alpha = el.alpha, color = el.color, emissive = false;
  if (el.t) {
    const p = (T - el.t[0]) / (el.t[1] - el.t[0]);
    if (p <= 0) return null;
    if (p < 1) {
      if (el.grow) {
        const k = el.grow.axis, s = easeIO(p);
        min = [...min]; max = [...max];
        if (el.grow.anchor === "min") max[k] = min[k] + (max[k] - min[k]) * s; else min[k] = max[k] - (max[k] - min[k]) * s;
      } else {
        const r = remaining(p);
        min = min.map((v, k) => v + el.from[k] * r); max = max.map((v, k) => v + el.from[k] * r);
        alpha *= Math.min(1, p / 0.22); // enters visibly while already travelling; never pops in at rest
      }
    }
  }
  for (const [a, b] of el.ghost ?? []) {
    if (T > a && T < b) { const e = Math.min(1, (T - a) / 0.12, (b - T) / 0.12); alpha *= 1 - 0.84 * easeIO(e); }
  }
  if (el.emit && T > el.emit.at) {
    const e = Math.min(1, (T - el.emit.at) / 0.06);
    color = color.map((c, k) => c + (el.emit.color[k] - c) * e); emissive = true;
  }
  return { min, max, alpha, color, emissive };
}

// ───────────────────────── renderer (software z-buffer) ─────────────────────────
// Fixed camera: one-point perspective looking straight down the room. Lens shift
// (not rotation) frames the room, so verticals and the section cut stay square.
const EYE = [1.3, 1.9, 13], FOVY = 34.5, FRONT = 13 - 6;
const fl = 1 / Math.tan((FOVY * Math.PI) / 360);
const SHIFT_X = (fl * EYE[0]) / FRONT / (W / H), SHIFT_Y = (fl * (1.6 - EYE[1])) / FRONT; // centre the room section in frame
const FACES = [ // normal, 4 corner selectors (0=min,1=max per axis), shade
  [[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], 0.9],
  [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 0.8],
  [[0, 1, 0], [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]], 1.0],
  [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.82],
  [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 0.95],
  [[0, 0, -1], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]], 0.7],
];
const BG = hex("#e7e1d8"), INK = hex("#2a2622"), POCHE = hex("#4a443d");

const rgb = new Float32Array(RW * RH * 3), zbuf = new Float32Array(RW * RH), key = new Int32Array(RW * RH);

function project(p) {
  const xv = p[0] - EYE[0], dy = p[1] - EYE[1], zv = EYE[2] - p[2];
  return [(0.5 + 0.5 * ((fl * xv) / zv / (W / H) + SHIFT_X)) * RW, (0.5 - 0.5 * ((fl * dy) / zv - SHIFT_Y)) * RH, 1 / zv, zv];
}

function tri(a, b, c, col, k, alpha) {
  const minX = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), maxX = Math.min(RW - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const minY = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), maxY = Math.min(RH - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-9) return;
  const inv = 1 / area;
  for (let y = minY; y <= maxY; y++) {
    const py = y + 0.5;
    for (let x = minX; x <= maxX; x++) {
      const px = x + 0.5;
      const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) * inv;
      const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) * inv;
      const w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = w0 * a[2] + w1 * b[2] + w2 * c[2], i = y * RW + x;
      if (z <= zbuf[i]) continue;
      const j = i * 3;
      if (alpha >= 1) { zbuf[i] = z; key[i] = k; rgb[j] = col[0]; rgb[j + 1] = col[1]; rgb[j + 2] = col[2]; }
      else { rgb[j] += (col[0] - rgb[j]) * alpha; rgb[j + 1] += (col[1] - rgb[j + 1]) * alpha; rgb[j + 2] += (col[2] - rgb[j + 2]) * alpha; }
    }
  }
}

function drawBox(el, s, warm) {
  const b = [s.min, s.max];
  FACES.forEach(([n, corners, shade], f) => {
    const pts = corners.map((c) => [b[c[0]][0], b[c[1]][1], b[c[2]][2]]);
    const p0 = pts[0];
    if (n[0] * (EYE[0] - p0[0]) + n[1] * (EYE[1] - p0[1]) + n[2] * (EYE[2] - p0[2]) <= 0) return; // back face
    const q = pts.map(project);
    if (q.some((v) => v[3] < 0.3)) return;
    let col;
    if (s.emissive) col = s.color;
    else if (el.id === 0 && f === 4 && Math.abs(s.max[2] - D) < 1e-6) col = POCHE; // section cut through the shell
    else col = [s.color[0] * shade * warm[0], s.color[1] * shade * warm[1], s.color[2] * shade * warm[2]];
    const k = el.id * 8 + f;
    tri(q[0], q[1], q[2], col, k, s.alpha); tri(q[0], q[2], q[3], col, k, s.alpha);
  });
}

function renderFrame(T) {
  for (let i = 0; i < RW * RH; i++) { rgb[i * 3] = BG[0]; rgb[i * 3 + 1] = BG[1]; rgb[i * 3 + 2] = BG[2]; }
  zbuf.fill(0); key.fill(-1);
  const on = Math.max(0, Math.min(1, (T - LIGHTS_ON) / 0.06)); // lights switched on: slightly warmer, brighter room
  const warm = [1 + 0.05 * on, 1 + 0.035 * on, 1];
  const live = [];
  for (const el of els) { const s = stateAt(el, T); if (s && s.alpha > 0.01) live.push([el, s]); }
  for (const [el, s] of live) if (s.alpha >= 1) drawBox(el, s, warm);
  // ink lines where object / face changes (drawn before translucent parts so cutaways stay clean)
  const out = new Uint8Array(RW * RH * 3);
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
    const i = y * RW + x, k = key[i];
    let e = 0;
    for (const n of [x + 1 < RW ? i + 1 : i, y + 1 < RH ? i + RW : i]) {
      const kn = key[n];
      if (kn === k) continue;
      const sameFace = (k & 7) === (kn & 7) && k >= 0 && kn >= 0 && Math.abs(1 / zbuf[i] - 1 / zbuf[n]) < 0.04;
      e = Math.max(e, sameFace ? 0.2 : 0.55);
    }
    if (e) { const j = i * 3; rgb[j] += (INK[0] - rgb[j]) * e; rgb[j + 1] += (INK[1] - rgb[j + 1]) * e; rgb[j + 2] += (INK[2] - rgb[j + 2]) * e; }
  }
  const depthOf = ([, s]) => { const c = project([(s.min[0] + s.max[0]) / 2, (s.min[1] + s.max[1]) / 2, (s.min[2] + s.max[2]) / 2]); return c[3]; };
  live.filter(([, s]) => s.alpha < 1).sort((a, b) => depthOf(b) - depthOf(a)).forEach(([el, s]) => drawBox(el, s, warm));
  for (let i = 0; i < out.length; i++) out[i] = Math.max(0, Math.min(255, rgb[i]));
  return out;
}

// ───────────────────────── output ─────────────────────────
const stages = Array.from({ length: STAGES }, (_, s) => ({ start: s * F, rest: s * F + Math.round(F * 0.9) }));
function writeManifest() {
  fs.writeFileSync(MANIFEST, JSON.stringify({
    temporary: true, // set false once production renders replace the previs frames
    frameCount: COUNT, basePath: "/workflow", widths: SIZES, pad: 4, ext: "webp", aspect: W / H, stages,
  }, null, 2) + "\n");
}

const label = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><text x="${W - 28}" y="${H - 24}" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="15" letter-spacing="2.5" fill="#8b8278">TEMPORARY PREVISUALISATION · NOT A FINAL RENDER</text></svg>`);

async function main() {
  const args = process.argv.slice(2);
  writeManifest();
  if (args[0] === "manifest") return;
  const from = Number(args[0] ?? 0), to = Number(args[1] ?? COUNT - 1);
  for (const w of SIZES) fs.mkdirSync(path.join(OUT, String(w)), { recursive: true });
  for (let i = from; i <= to; i++) {
    const raw = renderFrame(i / F);
    const full = await sharp(raw, { raw: { width: RW, height: RH, channels: 3 } }).resize(W, H, { kernel: "lanczos3" }).composite([{ input: label }]).png({ compressionLevel: 1 }).toBuffer();
    for (const w of SIZES) {
      await sharp(full).resize(w).webp({ quality: 74 }).toFile(path.join(OUT, String(w), `frame-${String(i + 1).padStart(4, "0")}.webp`));
    }
  }
  console.log(`frames ${from}–${to} done (${els.length} elements)`);
}
main();
