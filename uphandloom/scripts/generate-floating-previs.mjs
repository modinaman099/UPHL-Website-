// TEMPORARY PREVIS frame generator — floating architectural workflow (18 activities).
//
// Ray-traces a floating room model (structural slab, walls, ceiling slab) from one
// fixed camera while eighteen construction activities assemble inside it, and writes numbered
// WebP frames + a manifest. Studio lighting, shadows, procedural materials and
// reflections make it read as a physical model, but geometry is boxes and cylinders:
// this validates the visual direction; it is not a production render.
// The original 16-stage workflow (generate-workflow-previs.mjs, public/workflow/) is untouched.
//
// Usage:  node scripts/generate-floating-previs.mjs              (all frames)
//         node scripts/generate-floating-previs.mjs 0 432 3      (from, to, step)
//         SCALE=0.4 node scripts/generate-floating-previs.mjs 432 432   (quick low-res look -> preview/)
//
// shortcut: box/cylinder primitives and one-bounce light only;
// replace with production renders rather than extending this renderer.
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public/workflow-floating");
const MANIFEST = path.join(ROOT, "src/data/workflow-floating-sequence.json");

const SCALE = Number(process.env.SCALE ?? 1);
const FW = 1440, FH = 1080;
const W = Math.round(FW * SCALE), H = Math.round(FH * SCALE), NPIX = W * H;
const SIZES = [1440, 720];
const STAGES = 18;
const F = 24; // frames per stage
const COUNT = STAGES * F + 1; // frame 0 = bare structure
const BG = [231, 225, 216]; // page background (#e7e1d8): the model floats directly on the page

// ───────────────────────── materials (linear albedo) ─────────────────────────
const M = {
  slab: { c: [0.33, 0.32, 0.3], tex: 1 }, wall: { c: [0.44, 0.42, 0.39], tex: 9 }, ground: { c: [0.78, 0.74, 0.68], catcher: true },
  pvc: { c: [0.5, 0.52, 0.55] }, pvcFit: { c: [0.36, 0.38, 0.41] }, ppr: { c: [0.07, 0.25, 0.55] }, pprFit: { c: [0.04, 0.16, 0.4] }, brass: { c: [0.6, 0.45, 0.2] },
  rod: { c: [0.3, 0.3, 0.3] }, tray: { c: [0.55, 0.57, 0.59], tex: 3 }, conduit: { c: [0.62, 0.63, 0.64] }, jbox: { c: [0.36, 0.37, 0.38] }, plate: { c: [0.8, 0.8, 0.78] },
  duct: { c: [0.58, 0.6, 0.62], tex: 3 }, flange: { c: [0.38, 0.4, 0.42] }, unit: { c: [0.74, 0.75, 0.75] }, diffuser: { c: [0.82, 0.82, 0.8] },
  bed: { c: [0.22, 0.22, 0.21], tex: 2 }, tile: { c: [0.27, 0.255, 0.23], tex: 4, gloss: 0.45 },
  grid: { c: [0.84, 0.84, 0.82] }, panel: { c: [0.82, 0.81, 0.78], tex: 5 },
  block: { c: [0.47, 0.455, 0.43], tex: 1 }, cap: { c: [0.4, 0.385, 0.35], tex: 11 }, wtile: { c: [0.66, 0.64, 0.6], tex: 4, gloss: 0.3 },
  putty: { c: [0.6, 0.59, 0.56], tex: 6 }, paint: { c: [0.82, 0.8, 0.75] }, wallpaper: { c: [0.58, 0.53, 0.45], tex: 8 },
  // joinery: natural oak throughout, smoked oak ("walnut") for the doors and small accents; V = vertical grain
  oak: { c: [0.5, 0.37, 0.23], tex: 7 }, oakV: { c: [0.5, 0.37, 0.23], tex: 10 }, walnut: { c: [0.24, 0.165, 0.105], tex: 7 }, walnutV: { c: [0.24, 0.165, 0.105], tex: 10 },
  walnutPolish: { c: [0.2, 0.135, 0.085], tex: 10, gloss: 0.12 }, oakPolish: { c: [0.47, 0.345, 0.21], tex: 7, gloss: 0.3 },
  carcass: { c: [0.7, 0.66, 0.58] }, stone: { c: [0.09, 0.085, 0.08], gloss: 0.5 }, stoneL: { c: [0.31, 0.293, 0.258], tex: 11, gloss: 0.3 }, steel: { c: [0.09, 0.09, 0.09] },
  alu: { c: [0.07, 0.06, 0.05] }, glass: { c: [1, 1, 1], glass: 2 }, frost: { c: [0.78, 0.8, 0.79], frost: 0.4 }, bronze: { c: [0.085, 0.063, 0.043], gloss: 0.35 },
  lamp: { c: [0.75, 0.75, 0.72], lamp: [9, 8, 6.2] }, glow: { c: [0.8, 0.74, 0.62], lamp: [5.5, 4.4, 2.8], glow: true }, // glow: concealed strips, seen and bounced but not sampled as fixtures
  white: { c: [0.8, 0.8, 0.78] }, chrome: { c: [0.62, 0.64, 0.66], gloss: 0.4 }, mirror: { c: [0.3, 0.33, 0.34], gloss: 0.9 },
  charcoal: { c: [0.1, 0.098, 0.095], tex: 8 }, ivory: { c: [0.66, 0.62, 0.54], tex: 8 }, taupe: { c: [0.34, 0.31, 0.27], tex: 8 }, tan: { c: [0.13, 0.09, 0.06], tex: 8 }, screen: { c: [0.02, 0.02, 0.025], gloss: 0.7 },
  blind: { c: [0.74, 0.71, 0.65], tex: 8 }, curtain: { c: [0.68, 0.63, 0.55], tex: 8 }, rug: { c: [0.5, 0.46, 0.4], tex: 8 },
  leaf: { c: [0.045, 0.085, 0.045], tex: 8 }, leaf2: { c: [0.075, 0.12, 0.06], tex: 8 }, pot: { c: [0.5, 0.47, 0.42] }, soil: { c: [0.08, 0.065, 0.05] },
  clay: { c: [0.42, 0.25, 0.17], tex: 8 }, sage: { c: [0.3, 0.34, 0.27], tex: 8 }, canvas: { c: [0.62, 0.5, 0.36], tex: 6 },
};

// ───────────────────────── scene description ─────────────────────────
const els = [];
// opts: t [t0,t1] global time; path [offsets, start first] (ends at [0,0,0]); grow {axis, anchor};
//       ghost [[a,b]] cutaway windows (element turns translucent)
function box(min, max, mat, o = {}) { els.push({ k: 0, min, max, matName: mat, mat: M[mat], ...o }); }
function cyl(axis, a, b, c, r, mat, o = {}) { // c = centre in the two other axes (in x,y,z order)
  const min = [0, 0, 0], max = [0, 0, 0], oth = [0, 1, 2].filter((k) => k !== axis);
  min[axis] = Math.min(a, b); max[axis] = Math.max(a, b);
  oth.forEach((k, i) => { min[k] = c[i] - r; max[k] = c[i] + r; });
  els.push({ k: axis + 1, min, max, matName: mat, mat: M[mat], ...o });
}
// i-th of n items spread across [a,b] of a 1-based stage; each lasts k slots (overlap)
const st = (stage, a, b, n = 1, i = 0, k = 1) => {
  const slot = (b - a) / (n + k - 1);
  return [stage - 1 + a + i * slot, stage - 1 + a + i * slot + slot * k];
};
// Components never fade in: they start out of frame and are carried into the model through its open sides.
// carry: travel in along `axis` (0 = through the open right side, 2 = through the open front) held `lift`
// off the final level, set into place, then optionally slide `couple` to join the previous piece.
const START = [9.5, 0, 13.5];
const carry = (axis, lo, lift = 0, couple = [0, 0, 0]) => {
  const far = [...couple]; far[axis] += START[axis] - lo; far[1] += lift;
  const p = [far];
  if (lift) p.push([couple[0], couple[1] + lift, couple[2]]);
  if (couple.some(Boolean)) p.push(couple);
  return p;
};

const X0 = -3.5, X1 = 3.5, Z1 = 5, SOF = 3.3, CL = 2.7, WT = 0.22, FL = 0.03;
const WIN = [[0.3, 1.45], [2.0, 3.15]], WY = [0.9, 2.4], DOOR = [3.4, 4.3], DH = 2.1;
const PIER = [WIN[0][1], WIN[1][0]]; // solid back-wall pier between the windows: takes the fluted timber panelling
// Washroom: an enclosed room in the back-left corner. Its side wall (SW, x) and front wall (WZ, z) are masonry
// dwarf walls that later carry glazed screens to the ceiling; WD is the doorway in the front wall.
const SW = [-2.0, -1.9], WZ = [1.775, 1.875], WD = [-2.75, -2.05];
const P0 = SW[1] + 0.025, P1 = -0.42, T1 = 0.16; // pantry: worktop niche from P0 to P1, tall unit from P1 to T1
const RC = [1.5, 3.2, 3.55, 4.1]; // reception counter footprint: x0, x1, z0, z1
// Carried in through the washroom doorway (offset dx from the final position), then slid sideways into place.
const thru = (z, dx) => carry(2, z, 0, [dx, 0, 0]);

// ── floating structure: floor slab, back + left walls with openings, ceiling slab (front and right left open as a cutaway)
box([X0 - WT - 0.25, -0.32, -WT - 0.25], [X1 + 0.25, 0, Z1 + 0.25], "slab");
box([X0 - WT - 0.25, SOF, -WT - 0.25], [X1 + 0.25, SOF + 0.3, Z1 + 0.25], "slab");
box([X0 - WT, 0, -WT], [WIN[0][0], SOF, 0], "wall"); box([WIN[0][1], 0, -WT], [WIN[1][0], SOF, 0], "wall"); box([WIN[1][1], 0, -WT], [X1, SOF, 0], "wall");
WIN.forEach(([a, b]) => { box([a, 0, -WT], [b, WY[0], 0], "wall"); box([a, WY[1], -WT], [b, SOF, 0], "wall"); });
box([X0 - WT, 0, 0], [X0, SOF, DOOR[0]], "wall"); box([X0 - WT, DH, DOOR[0]], [X0, SOF, DOOR[1]], "wall"); box([X0 - WT, 0, DOOR[1]], [X0, SOF, Z1], "wall");
box([-300, -1.6, -300], [300, -1.05, 300], "ground"); // shadow catcher: makes the model read as floating

// ── 01 Civil work: masonry dwarf walls laid block by block and capped, setting out the washroom in the back-left corner
{
  const blocks = []; // [min, max]
  for (let course = 0; course < 5; course++) {
    const y0 = course * 0.2, y1 = y0 + 0.197, odd = course % 2;
    let z = 0; for (const l of (odd ? [0.3125, 0.625, 0.625, 0.3125] : [0.625, 0.625, 0.625])) { blocks.push([[SW[0], y0, z + 0.002], [SW[1], y1, z + l - 0.002]]); z += l; } // side wall
    let x = X0; for (const l of (odd ? [0.19, 0.37, 0.19] : [0.375, 0.375])) { blocks.push([[x + 0.002, y0, WZ[0]], [x + l - 0.002, y1, WZ[1]]]); x += l; } // front wall, up to the doorway
  }
  blocks.forEach(([min, max], i) => box(min, max, "block", { t: st(1, 0.05, 0.84, blocks.length, i, 6), path: carry(2, min[2], 0.25) }));
  box([SW[0] - 0.01, 1.0, 0], [SW[1] + 0.01, 1.1, WZ[1] + 0.01], "cap", { t: st(1, 0.8, 0.92), path: carry(2, 0, 0.25) }); // copings
  box([X0, 1.0, WZ[0] - 0.01], [WD[0], 1.1, WZ[1] + 0.01], "cap", { t: st(1, 0.84, 0.95), path: carry(2, WZ[0], 0.25) });
}

// ── 02 Plumbing: soil stack, high-level drain, supply lines and wall drops to the wet points
const SINK = -1.15; // pantry wet point on the back wall
{
  const sx = X0 + 0.1, sz = 0.1; // stack in the washroom corner, later enclosed by the tiled service wall
  [[0, 1.65], [1.65, SOF]].forEach(([a, b], i) => {
    const o = { t: st(2, 0.03, 0.3, 2, i, 1), path: thru(sz - 0.07, 0.95) };
    cyl(1, a, b, [sx, sz], 0.055, "pvc", o); cyl(1, a, a + 0.1, [sx, sz], 0.068, "pvcFit", o);
  });
  for (let i = 0; i < 3; i++) { // drain along the back wall, threaded in from the open side and coupled
    const a = sx + i * 1.7, o = { t: st(2, 0.2, 0.56, 3, i, 2), path: carry(0, a, 0, [0.14, 0, 0]) };
    cyl(0, a, a + 1.7, [2.95, sz], 0.055, "pvc", o); cyl(0, a - 0.02, a + 0.1, [2.95, sz], 0.068, "pvcFit", o);
    cyl(1, 2.95, SOF, [a + 0.85, sz], 0.006, "rod", { t: st(2, 0.12, 0.24, 3, i, 2), grow: { axis: 1, anchor: "max" } });
  }
  cyl(0, sx + 5.1, sx + 5.16, [2.95, sz], 0.068, "pvcFit", { t: st(2, 0.2, 0.56, 3, 2, 2), path: carry(0, sx + 3.4, 0, [0.14, 0, 0]) });
  const lx = X0 + 0.12, hy = 3.08;
  for (let i = 0; i < 2; i++) { // supply along the left wall
    const a = sz + i * 0.875, o = { t: st(2, 0.36, 0.62, 2, i, 1), path: carry(2, a, 0, [0, 0, 0.12]) };
    cyl(2, a, a + 0.875, [lx, hy], 0.022, "ppr", o); cyl(2, a - 0.02, a + 0.06, [lx, hy], 0.03, "pprFit", o);
  }
  [[0.65, 0.55], [1.39, 1.0]].forEach(([z, y], i) => { // drops to the basin and WC points on the washroom wet wall
    const o = { t: st(2, 0.5, 0.78, 2, i, 1), path: thru(z - 0.03, 0.9) };
    cyl(1, y, hy + 0.02, [lx, z], 0.022, "ppr", o); cyl(1, hy - 0.03, hy + 0.035, [lx, z], 0.03, "pprFit", o); cyl(0, lx, lx + 0.14, [y, z], 0.027, "brass", o);
  });
  { const o = { t: st(2, 0.62, 0.8), path: carry(0, sx, 0, [0.12, 0, 0]) };
    cyl(0, sx, SINK, [hy, 0.12], 0.022, "ppr", o); cyl(0, sx - 0.02, sx + 0.06, [hy, 0.12], 0.03, "pprFit", o); }
  { const o = { t: st(2, 0.7, 0.88), path: carry(0, SINK - 0.03, 0, [0, 0, 0.4]) }; // drop to the pantry point
    cyl(1, 1.05, hy + 0.02, [SINK, 0.12], 0.022, "ppr", o); cyl(1, hy - 0.03, hy + 0.035, [SINK, 0.12], 0.03, "pprFit", o); cyl(2, 0.12, 0.26, [SINK, 1.05], 0.027, "brass", o); }
  { const o = { t: st(2, 0.76, 0.93), path: carry(0, sx) }; // pantry waste threaded back to the stack through the dwarf wall
    cyl(0, sx, SINK, [0.45, 0.14], 0.04, "pvc", o); cyl(2, 0.14, 0.28, [SINK, 0.45], 0.04, "pvcFit", o); }
}

// ── 03 Electrical: cable tray, soffit conduits with junction boxes, drops to switch and socket points
{
  const ty = 3.0, tz = 4.4, cy = SOF - 0.03, RX = [-2.1, 1.72, 3.38];
  for (let i = 0; i < 5; i++) [-0.19, 0.19].forEach((dz) => cyl(1, ty, SOF, [-3.0 + i * 1.5, tz + dz], 0.006, "rod", { t: st(3, 0.02, 0.14, 5, i, 2), grow: { axis: 1, anchor: "max" } }));
  for (let i = 0; i < 4; i++) {
    const a = -3.4 + i * 1.7, o = { t: st(3, 0.08, 0.44, 4, i, 2), path: carry(0, a, 0, [0.14, 0, 0]) };
    box([a, ty, tz - 0.17], [a + 1.7, ty + 0.012, tz + 0.17], "tray", o); box([a, ty, tz - 0.17], [a + 1.7, ty + 0.07, tz - 0.158], "tray", o); box([a, ty, tz + 0.158], [a + 1.7, ty + 0.07, tz + 0.17], "tray", o);
    box([a - 0.01, ty - 0.006, tz - 0.18], [a + 0.03, ty + 0.076, tz + 0.18], "flange", o);
  }
  RX.forEach((x, r) => {
    for (let i = 0; i < 2; i++) { const a = 0.04 + i * 2.1; cyl(2, a, a + 2.1 + (i ? 0.1 : 0), [x, cy], 0.014, "conduit", { t: st(3, 0.3, 0.62, 6, r * 2 + i, 2), path: carry(2, a) }); }
    [1.3, 3.2].forEach((z, j) => box([x - 0.055, cy - 0.05, z - 0.055], [x + 0.055, SOF, z + 0.055], "jbox", { t: st(3, 0.48, 0.74, 6, r * 2 + j, 2), path: carry(2, z - 0.055, -0.45) }));
    cyl(1, ty + 0.012, cy, [x, tz - 0.1], 0.014, "conduit", { t: st(3, 0.56, 0.78, 3, r), path: carry(2, tz - 0.12, -0.3) });
  });
  [[RX[1], 1.25], [RX[2], 0.35]].forEach(([x, yEnd], i) => { // back-wall drops, stood against the wall
    const o = { t: st(3, 0.66, 0.88, 2, i), path: carry(0, x - 0.05, 0, [0, 0, 0.4]) };
    cyl(1, yEnd, cy, [x, 0.03], 0.014, "conduit", o); box([x - 0.045, yEnd - 0.06, 0], [x + 0.045, yEnd + 0.06, 0.045], "jbox", o);
  });
  { const o = { t: st(3, 0.74, 0.92), path: carry(2, 4.55, 0, [0.4, 0, 0]) };
    cyl(1, 1.25, ty, [X0 + 0.03, 4.6], 0.014, "conduit", o); box([X0, 1.19, 4.555], [X0 + 0.045, 1.31, 4.645], "jbox", o); }
}

// ── 04 HVAC & AC: main duct threaded in section by section, fan-coil unit, branches, diffusers
{
  const y0 = 2.84, y1 = 3.16, z0 = 1.9, z1 = 2.5;
  for (let i = 0; i < 4; i++) {
    const a = -2.9 + i * 1.365, o = { t: st(4, 0.05, 0.42, 4, i, 2), path: carry(0, a, 0, [0.16, 0, 0]) };
    box([a, y0, z0], [a + 1.365, y1, z1], "duct", o); box([a - 0.02, y0 - 0.025, z0 - 0.025], [a + 0.02, y1 + 0.025, z1 + 0.025], "flange", o);
    [z0 - 0.04, z1 + 0.04].forEach((z) => cyl(1, y0, SOF, [a + 0.68, z], 0.006, "rod", { t: st(4, 0.02, 0.12, 4, i, 2), grow: { axis: 1, anchor: "max" } }));
  }
  { const o = { t: st(4, 0.36, 0.58), path: carry(0, 2.56, 0, [0.18, 0, 0]) };
    box([2.56, 2.8, 1.75], [3.46, 3.2, 2.65], "unit", o); box([2.54, y0 - 0.025, z0 - 0.025], [2.58, y1 + 0.025, z1 + 0.025], "flange", o); box([3.46, 2.86, 1.85], [3.5, 3.14, 2.55], "flange", o); }
  [-1.6, 1.4].forEach((x, i) => { // branches toward the front
    const o = { t: st(4, 0.46, 0.72, 2, i), path: carry(2, z1, 0, [0, 0, 0.16]) };
    box([x - 0.2, 2.86, z1], [x + 0.2, 3.12, 3.9], "duct", o); box([x - 0.22, 2.84, z1 + 0.005], [x + 0.22, 3.14, z1 + 0.04], "flange", o); box([x - 0.22, 2.84, 3.88], [x + 0.22, 3.14, 3.92], "flange", o);
  });
  { const o = { t: st(4, 0.56, 0.8), path: carry(0, -0.3, -0.5, [0, 0, -0.16]) }; // rear branch, lifted in behind the main
    box([-0.3, 2.86, 0.7], [0.1, 3.12, z0], "duct", o); box([-0.32, 2.84, z0 - 0.04], [0.12, 3.14, z0 - 0.005], "flange", o); box([-0.32, 2.84, 0.68], [0.12, 3.14, 0.72], "flange", o); }
  [[-1.6, 3.55, 2], [1.4, 3.55, 2], [-0.1, 1.0, 0]].forEach(([x, z, ax], i) => { // diffusers lifted up into the branches
    const o = { t: st(4, 0.66, 0.92, 3, i, 2), path: carry(ax, (ax ? z : x) - 0.28, -0.5) };
    box([x - 0.2, 2.74, z - 0.2], [x + 0.2, 2.86, z + 0.2], "duct", o); box([x - 0.28, 2.688, z - 0.28], [x + 0.28, 2.74, z + 0.28], "diffuser", o); box([x - 0.2, 2.684, z - 0.2], [x + 0.2, 2.688, z + 0.2], "grid", o);
  });
}

// ── 05 Flooring & tiling: levelling bed spreads from the back wall, floor tiles are set down row by row, then the washroom wet wall is tiled
{
  box([X0, 0, 0], [X1, 0.014, Z1], "bed", { t: st(5, 0.03, 0.3), grow: { axis: 2, anchor: "min" } });
  const cols = 10, rows = 8, tw = 0.7, td = 0.625;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const inWR = c < 2 && r < 3; // inside the washroom: carried in through its doorway
    box([X0 + c * tw + 0.003, 0.014, r * td + 0.003], [X0 + (c + 1) * tw - 0.003, FL, (r + 1) * td - 0.003], "tile", { t: st(5, 0.14, 0.78, rows * cols, r * cols + c, 18), path: inWR ? carry(2, r * td, 0.05, [c ? 0.05 : 0.75, 0, 0]) : carry(0, X0 + c * tw, 0.22) });
  }
  const n = 4, bw = WZ[0] / n, bh = 2.69 / 6; // tiled service wall: encloses the stack and the supply drops
  for (let r = 0; r < 6; r++) for (let c = 0; c < n; c++)
    box([X0, r * bh + 0.003, c * bw + 0.003], [X0 + 0.2, (r + 1) * bh - 0.003, (c + 1) * bw - 0.003], "wtile", { t: st(5, 0.7, 0.95, 6 * n, r * n + c, 5), path: thru(c * bw, 0.9) });
}

// ── 06 False ceiling: hangers, perimeter angle, main runners, cross tees, then panels lifted into the grid
{
  for (let i = 1; i < 10; i += 2) for (const z of [0.9, 3.0, 4.05]) cyl(1, CL + 0.04, SOF, [X0 + i * 0.7, z], 0.005, "rod", { t: st(6, 0.02, 0.14, 5, i >> 1, 2), grow: { axis: 1, anchor: "max" } });
  box([X0, CL, 0], [X1, CL + 0.03, 0.03], "grid", { t: st(6, 0.05, 0.2), path: carry(0, X0) });
  box([X0, CL, 0], [X0 + 0.03, CL + 0.03, Z1], "grid", { t: st(6, 0.08, 0.23), path: carry(2, 0) });
  for (let i = 1; i < 10; i++) box([X0 + i * 0.7 - 0.012, CL, 0], [X0 + i * 0.7 + 0.012, CL + 0.04, Z1], "grid", { t: st(6, 0.12, 0.38, 9, i - 1, 3), path: carry(2, 0) });
  for (let j = 1; j < 8; j++) box([X0, CL, j * 0.625 - 0.012], [X1, CL + 0.035, j * 0.625 + 0.012], "grid", { t: st(6, 0.3, 0.5, 7, j - 1, 3), path: carry(0, X0, -0.14) });
  for (let r = 0; r < 8; r++) for (let c = 0; c < 10; c++)
    box([X0 + c * 0.7 + 0.014, CL + 0.004, r * 0.625 + 0.014], [X0 + (c + 1) * 0.7 - 0.014, CL + 0.024, (r + 1) * 0.625 - 0.014], "panel", { t: st(6, 0.42, 0.93, 80, r * 10 + c, 20), path: carry(2, r * 0.625, -0.26) });
}

// ── 07 Carpentry & woodwork: door sets, window linings, battens for the wall panelling, reception counter
{
  const fx = [X0 - WT, X0 + 0.03];
  box([fx[0], 0, DOOR[0]], [fx[1], DH, DOOR[0] + 0.06], "oak", { t: st(7, 0.03, 0.2), path: carry(2, DOOR[0]) });
  box([fx[0], 0, DOOR[1] - 0.06], [fx[1], DH, DOOR[1]], "oak", { t: st(7, 0.05, 0.22), path: carry(2, DOOR[1] - 0.06) });
  box([fx[0], DH - 0.06, DOOR[0]], [fx[1], DH, DOOR[1]], "oak", { t: st(7, 0.07, 0.24), path: carry(2, DOOR[0]) });
  box([X0 - 0.07, 0.02, DOOR[0] + 0.06], [X0 - 0.03, DH - 0.06, DOOR[1] - 0.06], "walnutV", { t: st(7, 0.16, 0.36), path: carry(2, DOOR[0] + 0.06, 0, [0.55, 0, 0]) });
  WIN.forEach(([a, b], w) => { // timber linings pushed into each opening
    const o = (i) => ({ t: st(7, 0.28, 0.54, 8, w * 4 + i, 2), path: carry(2, -WT) });
    box([a, WY[0], -WT], [b, WY[0] + 0.04, 0.03], "oak", o(0)); box([a, WY[1] - 0.04, -WT], [b, WY[1], 0.03], "oak", o(1));
    box([a, WY[0], -WT], [a + 0.04, WY[1], 0.03], "oak", o(2)); box([b - 0.04, WY[0], -WT], [b, WY[1], 0.03], "oak", o(3));
  });
  [0.4, 1.35, 2.3].forEach((y, i) => box([PIER[0] + 0.02, y, 0], [PIER[1] - 0.02, y + 0.06, 0.06], "oak", { t: st(7, 0.44, 0.62, 3, i, 2), path: carry(0, PIER[0], 0, [0, 0, 0.3]) }));
  { const o = (i) => ({ t: st(7, 0.52, 0.7, 3, i, 2), path: carry(2, WZ[0] - 0.01) }); // washroom door frame, then the leaf, left standing open against the side wall
    box([WD[0], 0, WZ[0] - 0.01], [WD[0] + 0.03, DH, WZ[1] + 0.03], "oak", o(0)); box([WD[1] - 0.03, 0, WZ[0] - 0.01], [SW[0], DH, WZ[1] + 0.03], "oak", o(1));
    box([WD[0], DH, WZ[0] - 0.01], [SW[0], DH + 0.04, WZ[1] + 0.03], "oak", o(2));
    box([SW[0] - 0.045, 0.02, WZ[0] - 0.71], [SW[0] - 0.005, DH - 0.01, WZ[0] - 0.01], "walnutV", { t: st(7, 0.62, 0.8), path: thru(WZ[0] - 0.71, -0.33) }); }
// TRIAL-NO-COUNTER   { const o = { t: st(7, 0.76, 0.95), path: carry(0, RC[0] - 0.03) }; // reception counter: stone-clad body, timber top and work surface
// TRIAL-NO-COUNTER     box([RC[0] + 0.06, FL, RC[2] + 0.05], [RC[1] - 0.06, 0.1, RC[3] - 0.07], "steel", o);
// TRIAL-NO-COUNTER     const xs = [RC[0], RC[0] + (RC[1] - RC[0]) / 3, RC[0] + (2 * (RC[1] - RC[0])) / 3, RC[1]];
// TRIAL-NO-COUNTER     for (let i = 0; i < 3; i++) box([xs[i] + 0.002, 0.1, RC[3] - 0.06], [xs[i + 1] - 0.002, 1.06, RC[3]], "stoneL", o);
// TRIAL-NO-COUNTER     box([RC[0], 0.1, RC[2]], [RC[0] + 0.06, 1.06, RC[3] - 0.064], "stoneL", o); box([RC[1] - 0.06, 0.1, RC[2]], [RC[1], 1.06, RC[3] - 0.064], "stoneL", o);
// TRIAL-NO-COUNTER     box([RC[0] + 0.06, 0.71, RC[2]], [RC[1] - 0.06, 0.74, RC[3] - 0.06], "oak", o);
// TRIAL-NO-COUNTER     box([RC[0] - 0.03, 1.06, RC[2] + 0.19], [RC[1] + 0.03, 1.11, RC[3] + 0.03], "oak", o); }
}

// ── 08 Wall finishing & putty / 09 Painting & polishing: trowel passes sweep up each wall face, roller passes sweep down.
// The 5 cm lining buries the surface conduits and their boxes.
{
  const faces = []; // [min, max] lining boxes, in sweep order
  const bx = [X0 + 0.2, -2.65, SW[0], -1.25, -0.5, WIN[0][0], 0.875, WIN[0][1], WIN[1][0], 2.575, WIN[1][1], X1];
  for (let i = 0; i < bx.length - 1; i++) {
    const inWin = WIN.some(([a, b]) => bx[i] >= a && bx[i + 1] <= b);
    if (inWin) faces.push([[bx[i], FL, 0], [bx[i + 1], WY[0], 0.05]], [[bx[i], WY[1], 0], [bx[i + 1], CL, 0.05]]);
    else faces.push([[bx[i], FL, 0], [bx[i + 1], CL, 0.05]]);
  }
  for (const [a, b] of [[WZ[1], 2.6], [2.6, DOOR[0]]]) faces.push([[X0, FL, a], [X0 + 0.05, CL, b]]);
  faces.push([[X0, DH, DOOR[0]], [X0 + 0.05, CL, DOOR[1]]], [[X0, FL, DOOR[1]], [X0 + 0.05, CL, 4.65]], [[X0, FL, 4.65], [X0 + 0.05, CL, Z1]]);
  faces.push([[SW[1], FL, 0.05], [SW[1] + 0.02, 1.0, WZ[1]]], [[X0 + 0.05, FL, WZ[1]], [WD[0], 1.0, WZ[1] + 0.02]], [[SW[0], FL, WZ[1]], [SW[1] + 0.02, 1.0, WZ[1] + 0.02]]); // dwarf walls, room side
  faces.forEach(([min, max], i) => {
    const pmax = max.map((v, k) => (k !== 1 && max[k] - min[k] < 0.06 ? v + 0.006 : v));
    box(min, max, "putty", { t: st(8, 0.04, 0.92, faces.length, i, 5), grow: { axis: 1, anchor: "min" } });
    box(min, pmax, "paint", { t: st(9, 0.04, 0.8, faces.length, i, 5), grow: { axis: 1, anchor: "max" } });
  });
  // polish coats on the timber door and counter top
  box([X0 - 0.03, 0.02, DOOR[0] + 0.06], [X0 - 0.026, DH - 0.06, DOOR[1] - 0.06], "walnutPolish", { t: st(9, 0.74, 0.9), grow: { axis: 1, anchor: "max" } });
// TRIAL-NO-COUNTER   box([RC[0] - 0.03, 1.11, RC[2] + 0.19], [RC[1] + 0.03, 1.113, RC[3] + 0.03], "oakPolish", { t: st(9, 0.8, 0.95), grow: { axis: 0, anchor: "max" } });
}

// ── 10 Wallpaper & wall panelling: wallpaper drops by the entrance, fluted timber panelling fixed to the battens between the windows
{
  const wx = [X0 + 0.056, X0 + 0.062];
  [[DOOR[1], 4.65], [4.65, Z1]].forEach(([a, b], i) => box([wx[0], FL, a], [wx[1], CL, b], "wallpaper", { t: st(10, 0.04, 0.34, 3, i, 1), grow: { axis: 1, anchor: "max" } }));
  box([wx[0], DH, DOOR[0]], [wx[1], CL, DOOR[1]], "wallpaper", { t: st(10, 0.24, 0.42), grow: { axis: 1, anchor: "max" } });
  box([PIER[0] + 0.004, FL, 0.06], [PIER[1] - 0.004, 2.68, 0.085], "oakV", { t: st(10, 0.4, 0.58), path: carry(0, PIER[0], 0, [0, 0, 0.3]) });
  const n = 13, pitch = (PIER[1] - PIER[0] - 0.05) / (n - 1);
  for (let i = 0; i < n; i++) { const x = PIER[0] + 0.025 + i * pitch; cyl(1, FL, 2.68, [x, 0.085], 0.017, "oakV", { t: st(10, 0.52, 0.95, n, i, 3), path: carry(0, x - 0.017, 0, [0, 0, 0.3]) }); }
}

// ── 11 Kitchen & wardrobe: pantry joinery (encloses the back-wall plumbing points) and full-height wardrobe units by the entrance
{
  const bw = (P1 - P0) / 3;
  box([P0, FL, 0.06], [T1, 0.1, 0.55], "steel", { t: st(11, 0.03, 0.16), path: carry(0, P0) });
  for (let i = 0; i < 3; i++) { // base units: handle-less fronts under a recessed finger groove
    const x0 = P0 + i * bw, o = { t: st(11, 0.08, 0.34, 3, i, 2), path: carry(0, x0) };
    box([x0, 0.1, 0.02], [x0 + bw - 0.002, 0.83, 0.6], "carcass", o); box([x0, 0.83, 0.02], [x0 + bw - 0.002, 0.87, 0.585], "charcoal", o);
    const ys = i === 0 ? [0.105, 0.345, 0.585, 0.825] : [0.105, 0.825];
    for (let d = 0; d < ys.length - 1; d++) box([x0 + 0.003, ys[d], 0.6], [x0 + bw - 0.005, ys[d + 1] - 0.005, 0.62], "oak", o);
  }
  box([P0 - 0.005, 0.87, 0.02], [P1, 0.9, 0.64], "stoneL", { t: st(11, 0.3, 0.44), path: carry(0, P0, 0.35) });
  box([P0, 0.9, 0.15], [P1, 1.5, 0.17], "stoneL", { t: st(11, 0.36, 0.5), path: carry(0, P0, 0, [0, 0, 0.3]) });
  for (let i = 0; i < 3; i++) { // wall units
    const x0 = P0 + i * bw, u = { t: st(11, 0.42, 0.64, 3, i, 2), path: carry(0, x0) };
    box([x0, 1.5, 0.17], [x0 + bw - 0.002, 2.3, 0.5], "carcass", u); box([x0 + 0.003, 1.505, 0.5], [x0 + bw - 0.005, 2.295, 0.52], "oak", u);
  }
  box([P0, 2.3, 0.17], [P1, CL - 0.01, 0.49], "paint", { t: st(11, 0.56, 0.68), path: carry(0, P0, 0, [0, 0, 0.3]) });
  { const o = { t: st(11, 0.52, 0.72), path: carry(0, P1) }; // tall unit closing the run
    box([P1 + 0.004, 0.1, 0.02], [T1, 2.68, 0.6], "carcass", o);
    box([P1 + 0.007, 0.105, 0.6], [T1 - 0.003, 1.36, 0.62], "oakV", o); box([P1 + 0.007, 1.365, 0.6], [T1 - 0.003, 2.675, 0.62], "oakV", o);
    cyl(1, 1.0, 1.3, [P1 + 0.06, 0.63], 0.008, "bronze", o); cyl(1, 1.43, 1.73, [P1 + 0.06, 0.63], 0.008, "bronze", o); }
  [2.25, 2.775].forEach((z, i) => { // wardrobe on the left wall, between the washroom and the entrance
    const o = { t: st(11, 0.68, 0.95, 2, i, 1), path: carry(0, X0 + 0.06) };
    box([X0 + 0.08, FL, z + 0.02], [-2.97, 0.09, z + 0.505], "steel", o);
    box([X0 + 0.06, 0.09, z], [-2.92, 2.68, z + 0.523], "carcass", o); box([-2.92, 0.095, z + 0.004], [-2.9, 2.675, z + 0.519], "oakV", o);
    cyl(1, 1.0, 1.4, [-2.888, z + (i ? 0.06 : 0.463)], 0.008, "bronze", o);
  });
}

// ── 12 Glass & aluminium: window frames and glazing, then frosted glazed screens on the washroom dwarf walls
{
  WIN.forEach(([a, b], w) => {
    const x0 = a + 0.04, x1 = b - 0.04, y0 = WY[0] + 0.04, y1 = WY[1] - 0.04, p = carry(2, -0.12, 0.3, [0, 0, 0.35]);
    const f = { t: st(12, 0.03, 0.34, 2, w, 1), path: p };
    box([x0, y0, -0.12], [x1, y0 + 0.05, -0.08], "alu", f); box([x0, y1 - 0.05, -0.12], [x1, y1, -0.08], "alu", f);
    box([x0, y0, -0.12], [x0 + 0.05, y1, -0.08], "alu", f); box([x1 - 0.05, y0, -0.12], [x1, y1, -0.08], "alu", f); box([(x0 + x1) / 2 - 0.02, y0, -0.12], [(x0 + x1) / 2 + 0.02, y1, -0.08], "alu", f);
    box([x0 + 0.05, y0 + 0.05, -0.105], [x1 - 0.05, y1 - 0.05, -0.095], "glass", { t: st(12, 0.26, 0.56, 2, w, 1), path: p });
  });
  { const o = { t: st(12, 0.48, 0.7), path: carry(2, WZ[0]) }, g = { t: st(12, 0.6, 0.8), path: carry(2, WZ[0]) }, zc = (WZ[0] + WZ[1]) / 2, xc = (SW[0] + SW[1]) / 2; // front screen and the transom over the doorway
    box([X0, 1.1, zc - 0.02], [WD[0], 1.13, zc + 0.02], "alu", o); box([X0, CL - 0.03, zc - 0.02], [xc - 0.02, CL, zc + 0.02], "alu", o);
    box([WD[0] - 0.035, 1.13, zc - 0.02], [WD[0] - 0.005, CL - 0.03, zc + 0.02], "alu", o); box([WD[0] - 0.005, DH + 0.04, zc - 0.02], [xc - 0.02, DH + 0.07, zc + 0.02], "alu", o);
    box([X0, 1.13, zc - 0.005], [WD[0] - 0.035, CL - 0.03, zc + 0.005], "frost", g); box([WD[0] - 0.005, DH + 0.07, zc - 0.005], [xc - 0.02, CL - 0.03, zc + 0.005], "frost", g); }
  { const o = { t: st(12, 0.68, 0.88), path: carry(2, 0.05) }, xc = (SW[0] + SW[1]) / 2; // side screen
    box([xc - 0.02, 1.1, 0.05], [xc + 0.02, 1.13, WZ[1]], "alu", o); box([xc - 0.02, CL - 0.03, 0.05], [xc + 0.02, CL, WZ[1]], "alu", o);
    box([xc - 0.02, 1.13, WZ[1] - 0.04], [xc + 0.02, CL - 0.03, WZ[1]], "alu", o); box([xc - 0.02, 1.13, 0.94], [xc + 0.02, CL - 0.03, 0.97], "alu", o);
    box([xc - 0.005, 1.13, 0.05], [xc + 0.005, CL - 0.03, WZ[1] - 0.04], "frost", { t: st(12, 0.78, 0.95), path: carry(2, 0.05) }); }
}

// ── 13 Metal fabrication: bronze fin screen behind the reception counter, door pull and counter foot rail
{
  const z0 = 2.66, z1 = 2.71, n = 12, pitch = (RC[1] - RC[0] - 0.025) / (n - 1);
  box([RC[0], FL, z0 - 0.005], [RC[1], FL + 0.03, z1 + 0.005], "bronze", { t: st(13, 0.03, 0.2), path: carry(0, RC[0]) });
  box([RC[0], CL - 0.04, z0 - 0.005], [RC[1], CL, z1 + 0.005], "bronze", { t: st(13, 0.08, 0.25), path: carry(0, RC[0]) });
  for (let i = 0; i < n; i++) box([RC[0] + i * pitch, FL + 0.03, z0], [RC[0] + i * pitch + 0.025, CL - 0.04, z1], "bronze", { t: st(13, 0.2, 0.8, n, i, 3), path: carry(0, RC[0] + i * pitch) });
  cyl(1, 0.9, 1.3, [X0 - 0.012, DOOR[1] - 0.18], 0.012, "bronze", { t: st(13, 0.76, 0.9), path: carry(2, DOOR[1] - 0.2, 0, [0.4, 0, 0]) });
// TRIAL-NO-COUNTER   { const o = { t: st(13, 0.8, 0.95), path: carry(0, RC[0] + 0.08, 0, [0, 0, 0.3]) };
// TRIAL-NO-COUNTER     cyl(0, RC[0] + 0.08, RC[1] - 0.08, [0.2, RC[3] + 0.04], 0.014, "bronze", o);
// TRIAL-NO-COUNTER     [RC[0] + 0.2, (RC[0] + RC[1]) / 2, RC[1] - 0.2].forEach((x) => box([x - 0.012, 0.192, RC[3]], [x + 0.012, 0.208, RC[3] + 0.04], "bronze", o)); }
}

// ── 14 Electrical & lighting: fixtures lifted into the ceiling, pendants lowered over the counter, switch and socket plates
const LIGHTS_ON = 13.82;
{
  const lin = [[-0.7, 2.3, 0], [-0.7, 3.45, 0], [1.02, 1.4, 0], [2.42, 1.4, 0], [-2.3, 2.95, 2], [2.35, 3.15, 0]];
  lin.forEach(([x, z, ax], i) => box([x - 0.6, CL - 0.008, z - 0.04], [x + 0.6, CL + 0.004, z + 0.04], "lamp", { t: st(14, 0.04, 0.46, lin.length, i, 3), path: carry(ax, ax ? z - 0.04 : x - 0.6, -0.26) }));
  const down = [[-1.5, 0.62], [-0.85, 0.62], [-2.9, 3.85], [-2.9, 4.65]];
  down.forEach(([x, z], i) => cyl(1, CL - 0.008, CL + 0.004, [x, z], 0.055, "lamp", { t: st(14, 0.2, 0.54, down.length, i, 2), path: carry(2, z - 0.055, -0.26) }));
  cyl(1, CL - 0.008, CL + 0.004, [-2.4, 0.95], 0.055, "lamp", { t: st(14, 0.34, 0.56), path: carry(2, 0.895, -1.0) }); // washroom: in through the doorway, then lifted
  [RC[0] + 0.4, (RC[0] + RC[1]) / 2, RC[1] - 0.4].forEach((x, i) => { // pendants lowered on their cables
    const o = { t: st(14, 0.4, 0.7, 3, i, 2), path: [[0, 1.0, 0]] }, z = RC[3] - 0.165;
    cyl(1, 2.02, CL + 0.3, [x, z], 0.004, "steel", o); cyl(1, 1.72, 2.02, [x, z], 0.045, "bronze", o); cyl(1, 1.714, 1.72, [x, z], 0.036, "lamp", o);
  });
  box([P0 + 0.02, 1.492, 0.4], [P1 - 0.02, 1.5, 0.44], "glow", { t: st(14, 0.52, 0.68), path: carry(0, P0 + 0.02, 0, [0, 0, 0.3]) }); // pantry under-cabinet strip
// TRIAL-NO-COUNTER   box([RC[0] + 0.08, 0.092, RC[3] - 0.055], [RC[1] - 0.08, 0.1, RC[3] - 0.015], "glow", { t: st(14, 0.56, 0.72), path: carry(0, RC[0] + 0.08, 0, [0, 0, 0.3]) }); // counter plinth strip
  box([X0 + 0.062, 1.19, 4.555], [X0 + 0.074, 1.31, 4.645], "white", { t: st(14, 0.6, 0.78), path: carry(2, 4.555, 0, [0.3, 0, 0]) });
  box([1.675, 1.19, 0.105], [1.765, 1.31, 0.117], "white", { t: st(14, 0.64, 0.82), path: carry(0, 1.675, 0, [0, 0, 0.25]) });
  box([3.335, 0.29, 0.056], [3.425, 0.41, 0.068], "white", { t: st(14, 0.68, 0.86), path: carry(0, 3.335, 0, [0, 0, 0.25]) });
}

// ── 15 Sanitaryware & bathroom fittings: WC, basin, tap and mirror on the washroom wet wall; sink and tap at the pantry
{
  const wx = X0 + 0.2; // face of the tiled service wall
  { const o = { t: st(15, 0.04, 0.3), path: thru(1.21, 0.62) }; // wall-hung WC with its flush plate
    box([wx, 0.2, 1.21], [wx + 0.36, 0.41, 1.57], "white", o); cyl(1, 0.2, 0.41, [wx + 0.36, 1.39], 0.18, "white", o);
    box([wx + 0.01, 0.41, 1.215], [wx + 0.36, 0.432, 1.565], "white", o); cyl(1, 0.41, 0.432, [wx + 0.36, 1.39], 0.175, "white", o);
    box([wx, 0.98, 1.3], [wx + 0.012, 1.1, 1.48], "chrome", o); }
  { const o = { t: st(15, 0.2, 0.46), path: thru(0.3, 0.6) }; // vanity: drawer unit, stone shelf and vessel basin
    box([wx, 0.52, 0.32], [wx + 0.42, 0.78, 0.98], "oak", o); box([wx, 0.78, 0.3], [wx + 0.45, 0.82, 1.0], "stoneL", o);
    cyl(1, 0.82, 0.94, [wx + 0.23, 0.65], 0.19, "white", o); cyl(1, 0.94, 0.944, [wx + 0.23, 0.65], 0.155, "plate", o); }
  { const o = { t: st(15, 0.38, 0.58), path: thru(0.62, 0.6) }; // wall-mounted tap
    cyl(0, wx, wx + 0.17, [1.09, 0.65], 0.012, "chrome", o); cyl(1, 1.05, 1.09, [wx + 0.158, 0.65], 0.012, "chrome", o); cyl(0, wx, wx + 0.05, [1.09, 0.8], 0.02, "chrome", o); }
  { const o = { t: st(15, 0.5, 0.7), path: thru(0.29, 0.6) }; // round mirror with a back-lit halo
    cyl(0, wx, wx + 0.006, [1.55, 0.65], 0.36, "glow", o); cyl(0, wx, wx + 0.014, [1.55, 0.65], 0.33, "mirror", o); }
  { const o = { t: st(15, 0.66, 0.84), path: carry(0, SINK - 0.24, 0.3) }; // pantry sink
    box([SINK - 0.24, 0.9, 0.2], [SINK + 0.24, 0.906, 0.56], "chrome", o); box([SINK - 0.2, 0.904, 0.24], [SINK + 0.2, 0.908, 0.52], "steel", o); }
  { const o = { t: st(15, 0.76, 0.94), path: carry(0, SINK - 0.02, 0.3) };
    cyl(1, 0.9, 1.22, [SINK, 0.2], 0.014, "chrome", o); cyl(2, 0.2, 0.37, [SINK, 1.21], 0.012, "chrome", o); cyl(1, 1.16, 1.21, [SINK, 0.36], 0.012, "chrome", o); }
}

// ── 16 Furniture: workstations and task chairs by the windows, lounge seating, counter stools
{
  const chair = (x, z, back, o) => { // back: 1 = backrest on the +z side, -1 = on the -z side
    cyl(1, FL, FL + 0.025, [x, z], 0.26, "steel", o); cyl(1, FL + 0.025, 0.4, [x, z], 0.025, "steel", o);
    box([x - 0.23, 0.4, z - 0.23], [x + 0.23, 0.46, z + 0.23], "taupe", o);
    box([x - 0.025, 0.4, back > 0 ? z + 0.21 : z - 0.25], [x + 0.025, 0.62, back > 0 ? z + 0.25 : z - 0.21], "steel", o);
    box([x - 0.21, 0.56, back > 0 ? z + 0.225 : z - 0.26], [x + 0.21, 0.98, back > 0 ? z + 0.26 : z - 0.225], "taupe", o);
  };
  const desk = (x0, z0, o) => { // oak top on slim end frames, monitor, keyboard and a mobile pedestal
    box([x0, 0.72, z0], [x0 + 1.2, 0.745, z0 + 0.65], "oak", o);
    box([x0 + 0.04, FL, z0 + 0.05], [x0 + 0.065, 0.72, z0 + 0.6], "charcoal", o); box([x0 + 1.135, FL, z0 + 0.05], [x0 + 1.16, 0.72, z0 + 0.6], "charcoal", o);
    const mz = z0 + 0.17;
    box([x0 + 0.5, 0.745, mz - 0.08], [x0 + 0.7, 0.752, mz + 0.08], "steel", o); cyl(1, 0.752, 0.94, [x0 + 0.6, mz - 0.02], 0.014, "steel", o);
    box([x0 + 0.31, 0.85, mz], [x0 + 0.89, 1.2, mz + 0.014], "screen", o); box([x0 + 0.4, 0.745, z0 + 0.42], [x0 + 0.8, 0.757, z0 + 0.54], "plate", o);
    box([x0 + 0.76, FL + 0.04, z0 + 0.1], [x0 + 1.1, 0.6, z0 + 0.6], "carcass", o);
  };
  const DX = [0.42, 1.82];
  DX.forEach((x, i) => desk(x, 0.32, { t: st(16, 0.03, 0.26, 2, i, 1), path: carry(0, x) }));
  DX.forEach((x, i) => chair(x + 0.52, 1.36, 1, { t: st(16, 0.16, 0.38, 2, i, 1), path: carry(0, x + 0.26) }));
// TRIAL-NO-COUNTER chair((RC[0] + RC[1]) / 2, 3.12, -1, { t: st(16, 0.3, 0.46), path: carry(0, (RC[0] + RC[1]) / 2 - 0.26) }); // receptionist
  const WX = [0.9, 2.2]; // workstations where the reception counter stood, facing the room like the window pair
  WX.forEach((x, i) => desk(x, 3.6, { t: st(16, 0.3, 0.52, 2, i, 1), path: carry(0, x) }));
  WX.forEach((x, i) => chair(x + 0.52, 4.64, 1, { t: st(16, 0.44, 0.64, 2, i, 1), path: carry(0, x + 0.26) }));
  { const o = { t: st(16, 0.4, 0.6), path: carry(0, -1.5) }, a = -1.5, b = 0.1, z0 = 1.8, z1 = 2.6; // sofa, facing the room
    [[a + 0.07, z0 + 0.07], [b - 0.07, z0 + 0.07], [a + 0.07, z1 - 0.07], [b - 0.07, z1 - 0.07]].forEach(([x, z]) => cyl(1, FL, 0.13, [x, z], 0.018, "bronze", o));
    box([a, 0.13, z0], [b, 0.2, z1], "ivory", o); box([a, 0.2, z0], [a + 0.14, 0.6, z1], "ivory", o); box([b - 0.14, 0.2, z0], [b, 0.6, z1], "ivory", o);
    box([a + 0.14, 0.2, z0], [b - 0.14, 0.74, z0 + 0.18], "ivory", o);
    const m = (a + b) / 2;
    box([a + 0.145, 0.2, z0 + 0.18], [m - 0.005, 0.43, z1], "ivory", o); box([m + 0.005, 0.2, z0 + 0.18], [b - 0.145, 0.43, z1], "ivory", o);
    box([a + 0.15, 0.43, z0 + 0.18], [m - 0.01, 0.77, z0 + 0.31], "ivory", o); box([m + 0.01, 0.43, z0 + 0.18], [b - 0.15, 0.77, z0 + 0.31], "ivory", o); }
  { const o = { t: st(16, 0.54, 0.72), path: carry(2, 3.45) }, a = -2.0, b = -1.3, z0 = 3.45, z1 = 4.15; // lounge chair, facing the table
    [[a + 0.07, z0 + 0.07], [b - 0.07, z0 + 0.07], [a + 0.07, z1 - 0.07], [b - 0.07, z1 - 0.07]].forEach(([x, z]) => cyl(1, FL, 0.16, [x, z], 0.016, "bronze", o));
    box([a, 0.16, z0], [b, 0.22, z1], "ivory", o); box([a, 0.22, z0], [a + 0.14, 0.74, z1], "ivory", o);
    box([a + 0.14, 0.22, z0], [b, 0.56, z0 + 0.1], "ivory", o); box([a + 0.14, 0.22, z1 - 0.1], [b, 0.56, z1], "ivory", o);
    box([a + 0.145, 0.22, z0 + 0.105], [b, 0.42, z1 - 0.105], "ivory", o); }
  { const o = { t: st(16, 0.66, 0.82), path: carry(2, 3.0) }; // coffee table: stone top on a timber drum
    cyl(1, FL, 0.32, [-0.55, 3.4], 0.17, "walnutV", o); cyl(1, 0.32, 0.35, [-0.55, 3.4], 0.4, "stoneL", o); }
// TRIAL-NO-COUNTER [RC[0] + 0.45, RC[1] - 0.45].forEach((x, i) => { const o = { t: st(16, 0.76, 0.95, 2, i, 1), path: carry(2, 4.3) }, z = RC[3] + 0.42; // counter stools
// TRIAL-NO-COUNTER cyl(1, FL, FL + 0.02, [x, z], 0.17, "bronze", o); cyl(1, FL + 0.02, 0.66, [x, z], 0.02, "bronze", o); cyl(1, 0.3, 0.312, [x, z], 0.13, "bronze", o);
// TRIAL-NO-COUNTER cyl(1, 0.66, 0.69, [x, z], 0.17, "walnut", o); cyl(1, 0.69, 0.725, [x, z], 0.165, "tan", o); });
}

// ── 17 Curtains, blinds & carpets: roller blinds, curtain panels, entrance rug
{
  WIN.forEach(([a, b], w) => {
    box([a, 2.38, 0.11], [b, 2.46, 0.18], "white", { t: st(17, 0.03, 0.28, 2, 1 - w, 1), path: carry(0, a) });
    box([a + 0.03, 1.62, 0.14], [b - 0.03, 2.38, 0.148], "blind", { t: st(17, 0.26, 0.52, 2, 1 - w, 1), grow: { axis: 1, anchor: "max" } });
  });
  cyl(0, 0.18, 3.32, [2.57, 0.23], 0.011, "bronze", { t: st(17, 0.4, 0.54), path: carry(0, 0.18) });
  [[0.19, 0.47], [3.02, 3.3]].forEach(([a, b], i) => { // linen curtains gathered in soft folds at each end of the window wall
    for (let j = 0; j < 5; j++) cyl(1, FL + 0.02, 2.56, [a + 0.03 + j * 0.055, 0.23], 0.032, "curtain", { t: st(17, 0.5, 0.76, 2, i, 1), grow: { axis: 1, anchor: "max" } });
  });
  box([-2.15, FL, 1.65], [0.45, FL + 0.012, 4.3], "rug", { t: st(17, 0.7, 0.94), grow: { axis: 0, anchor: "max" } });
}

// ── 18 Decorative & furnishing: planters, artwork, cushions, counter pieces and a floor lamp
{
  const plant = (x, z, s, o, y0 = FL) => { // snake plant: upright blades of varied height in a cylindrical planter
    const ph = 0.46 * s, pr = 0.17 * s;
    cyl(1, y0, y0 + ph, [x, z], pr, "pot", o); cyl(1, y0 + ph, y0 + ph + 0.004, [x, z], pr - 0.02 * s, "soil", o);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, r = (0.025 + 0.075 * ((i * 7) % 5) / 4) * s, bx = x + Math.cos(a) * r, bz = z + Math.sin(a) * r, h = (0.42 + 0.48 * ((i * 5) % 7) / 6) * s, w = 0.032 * s, d = 0.007;
      if (i % 2) box([bx - w, y0 + ph, bz - d], [bx + w, y0 + ph + h, bz + d], i % 3 ? "leaf" : "leaf2", o); else box([bx - d, y0 + ph, bz - w], [bx + d, y0 + ph + h, bz + w], i % 3 ? "leaf" : "leaf2", o);
    }
  };
  plant(-3.1, 4.7, 1, { t: st(18, 0.03, 0.24), path: carry(2, 4.5) });
  plant(-1.78, 2.02, 1.05, { t: st(18, 0.1, 0.32), path: carry(2, 1.85) });
  { const o = { t: st(18, 0.24, 0.44), path: carry(2, 4.47, 0, [0.3, 0, 0]) }; // framed artwork on the entrance wall
    box([X0 + 0.062, 1.5, 4.47], [X0 + 0.086, 2.22, 4.95], "walnut", o); box([X0 + 0.086, 1.525, 4.495], [X0 + 0.09, 2.195, 4.925], "paint", o); box([X0 + 0.09, 1.61, 4.58], [X0 + 0.093, 2.11, 4.84], "canvas", o); }
  [[-0.5, -0.12, "sage"]].forEach(([a, b, mat], i) => box([a, 0.43, 2.11], [b, 0.75, 2.2], mat, { t: st(18, 0.36, 0.56, 2, i, 1), path: carry(0, a, 0.3) })); // cushions
  { const o = { t: st(18, 0.5, 0.66), path: carry(2, 3.2, 0.3) }; // books and a bowl on the coffee table
    box([-0.78, 0.35, 3.3], [-0.5, 0.372, 3.5], "ivory", o); box([-0.76, 0.372, 3.31], [-0.52, 0.39, 3.48], "clay", o); cyl(1, 0.35, 0.39, [-0.36, 3.52], 0.085, "bronze", o); }
// TRIAL-NO-COUNTER   { const o = { t: st(18, 0.56, 0.74), path: carry(0, RC[0]) }, y = 1.113; // counter pieces
// TRIAL-NO-COUNTER     plant(RC[0] + 0.16, RC[3] - 0.1, 0.24, o, y); box([RC[1] - 0.6, y, RC[3] - 0.2], [RC[1] - 0.28, y + 0.012, RC[3]], "bronze", o); box([RC[1] - 0.56, y + 0.012, RC[3] - 0.17], [RC[1] - 0.42, y + 0.05, RC[3] - 0.07], "white", o); }
  { const o = { t: st(18, 0.62, 0.8), path: carry(0, P0) }; // pantry pieces: coffee machine and cups
    box([P1 - 0.4, 0.9, 0.22], [P1 - 0.14, 1.25, 0.52], "charcoal", o); box([P1 - 0.36, 0.9, 0.52], [P1 - 0.18, 0.93, 0.6], "chrome", o); cyl(1, 1.07, 1.12, [P1 - 0.27, 0.55], 0.03, "chrome", o);
    [[P0 + 0.14, 0.4], [P0 + 0.23, 0.46], [P0 + 0.2, 0.33]].forEach(([x, z]) => cyl(1, 0.9, 0.98, [x, z], 0.035, "white", o)); }
  { const o = { t: st(18, 0.72, 0.95), path: carry(0, 0.2) }, x = 0.36, z = 1.95; // floor lamp beside the sofa
    cyl(1, FL, FL + 0.02, [x, z], 0.15, "bronze", o); cyl(1, FL + 0.02, 1.48, [x, z], 0.011, "bronze", o); cyl(1, 1.48, 1.72, [x, z], 0.16, "ivory", o); cyl(1, 1.474, 1.48, [x, z], 0.13, "lamp", o); }
}

// ───────────────────────── animation ─────────────────────────
const easeIO = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const easeOut = (p) => 1 - Math.pow(1 - p, 3);

function stateAt(el, T) {
  let min = el.min, max = el.max, alpha = 1;
  if (el.t) {
    const p = (T - el.t[0]) / (el.t[1] - el.t[0]);
    if (p <= 0) return null;
    if (p < 1) {
      if (el.grow) {
        const k = el.grow.axis, s = easeIO(p);
        min = [...min]; max = [...max];
        if (el.grow.anchor === "min") max[k] = min[k] + (max[k] - min[k]) * s; else min[k] = max[k] - (max[k] - min[k]) * s;
      } else {
        // piecewise path: long carry-in first, then short placing / joining moves
        const pts = [...el.path, [0, 0, 0]], segs = pts.length - 1;
        const first = segs === 1 ? 1 : 0.62, rest = segs === 1 ? 0 : (1 - first) / (segs - 1);
        let s = 0, q = p;
        if (p >= first) { s = 1 + Math.min(segs - 2, Math.floor((p - first) / rest)); q = (p - first - (s - 1) * rest) / rest; } else q = p / first;
        const e = s === 0 ? easeOut(q) : easeIO(q), a = pts[s], b = pts[s + 1];
        const off = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
        min = min.map((v, k) => v + off[k]); max = max.map((v, k) => v + off[k]);
      }
    }
  }
  for (const [a, b] of el.ghost ?? []) if (T > a && T < b) alpha = 1 - 0.86 * easeIO(Math.min(1, (T - a) / 0.1, (b - T) / 0.1));
  return { min, max, alpha };
}

// ───────────────────────── ray tracer ─────────────────────────
const MAXP = els.length;
const PB = new Float64Array(MAXP * 6), PK = new Uint8Array(MAXP), PG = new Uint8Array(MAXP), PA = new Float32Array(MAXP), PM = new Array(MAXP);
let hitT = 0, hitPrim = -1, hnx = 0, hny = 0, hnz = 0, tnx = 0, tny = 0, tnz = 0;
let rox = 0, roy = 0, roz = 0, rdx = 0, rdy = 0, rdz = 0, rix = 0, riy = 0, riz = 0;

function isect(i, tmax) {
  const j = i * 6, k = PK[i];
  if (k === 0) {
    let tn = -Infinity, tf = Infinity, ax = 0, t0 = (PB[j] - rox) * rix, t1 = (PB[j + 3] - rox) * rix, tmp;
    if (t0 > t1) { tmp = t0; t0 = t1; t1 = tmp; } tn = t0; tf = t1;
    t0 = (PB[j + 1] - roy) * riy; t1 = (PB[j + 4] - roy) * riy; if (t0 > t1) { tmp = t0; t0 = t1; t1 = tmp; } if (t0 > tn) { tn = t0; ax = 1; } if (t1 < tf) tf = t1;
    t0 = (PB[j + 2] - roz) * riz; t1 = (PB[j + 5] - roz) * riz; if (t0 > t1) { tmp = t0; t0 = t1; t1 = tmp; } if (t0 > tn) { tn = t0; ax = 2; } if (t1 < tf) tf = t1;
    if (tn > tf || tn < 1e-4 || tn >= tmax) return -1;
    tnx = tny = tnz = 0;
    if (ax === 0) tnx = rdx > 0 ? -1 : 1; else if (ax === 1) tny = rdy > 0 ? -1 : 1; else tnz = rdz > 0 ? -1 : 1;
    return tn;
  }
  let oa, da, ou, du, ov, dv, a0, a1, cu, cv, r;
  if (k === 1) { oa = rox; da = rdx; ou = roy; du = rdy; ov = roz; dv = rdz; a0 = PB[j]; a1 = PB[j + 3]; cu = (PB[j + 1] + PB[j + 4]) / 2; cv = (PB[j + 2] + PB[j + 5]) / 2; r = (PB[j + 4] - PB[j + 1]) / 2; }
  else if (k === 2) { oa = roy; da = rdy; ou = rox; du = rdx; ov = roz; dv = rdz; a0 = PB[j + 1]; a1 = PB[j + 4]; cu = (PB[j] + PB[j + 3]) / 2; cv = (PB[j + 2] + PB[j + 5]) / 2; r = (PB[j + 3] - PB[j]) / 2; }
  else { oa = roz; da = rdz; ou = rox; du = rdx; ov = roy; dv = rdy; a0 = PB[j + 2]; a1 = PB[j + 5]; cu = (PB[j] + PB[j + 3]) / 2; cv = (PB[j + 1] + PB[j + 4]) / 2; r = (PB[j + 3] - PB[j]) / 2; }
  let best = -1, nu = 0, nv = 0, na = 0;
  const A = du * du + dv * dv, eu = ou - cu, ev = ov - cv;
  if (A > 1e-12) {
    const B = eu * du + ev * dv, Cc = eu * eu + ev * ev - r * r, disc = B * B - A * Cc;
    if (disc > 0) { const t = (-B - Math.sqrt(disc)) / A; if (t > 1e-4 && t < tmax) { const h = oa + t * da; if (h >= a0 && h <= a1) { best = t; nu = (eu + t * du) / r; nv = (ev + t * dv) / r; } } }
  }
  if (Math.abs(da) > 1e-9) for (let c = 0; c < 2; c++) {
    const t = ((c ? a1 : a0) - oa) / da;
    if (t > 1e-4 && t < tmax && (best < 0 || t < best)) { const pu = eu + t * du, pv = ev + t * dv; if (pu * pu + pv * pv <= r * r) { best = t; nu = nv = 0; na = da > 0 ? -1 : 1; } }
  }
  if (best < 0) return -1;
  if (k === 1) { tnx = na; tny = nu; tnz = nv; } else if (k === 2) { tny = na; tnx = nu; tnz = nv; } else { tnz = na; tnx = nu; tny = nv; }
  return best;
}

function buildBVH(ids) {
  const n = ids.length, nb = new Float64Array(Math.max(1, 2 * n) * 6), nl = new Int32Array(2 * n + 1), nr = new Int32Array(2 * n + 1), nc = new Int32Array(2 * n + 1), ns = new Int32Array(2 * n + 1);
  const order = Int32Array.from(ids); let count = 0;
  const rec = (s, e) => {
    const node = count++, o = node * 6; let cmin = [1e9, 1e9, 1e9], cmax = [-1e9, -1e9, -1e9];
    for (let k = 0; k < 3; k++) { nb[o + k] = 1e9; nb[o + 3 + k] = -1e9; }
    for (let q = s; q < e; q++) { const j = order[q] * 6; for (let k = 0; k < 3; k++) { if (PB[j + k] < nb[o + k]) nb[o + k] = PB[j + k]; if (PB[j + 3 + k] > nb[o + 3 + k]) nb[o + 3 + k] = PB[j + 3 + k]; const c = PB[j + k] + PB[j + 3 + k]; if (c < cmin[k]) cmin[k] = c; if (c > cmax[k]) cmax[k] = c; } }
    if (e - s <= 2) { ns[node] = s; nc[node] = e - s; return node; }
    let ax = 0; if (cmax[1] - cmin[1] > cmax[ax] - cmin[ax]) ax = 1; if (cmax[2] - cmin[2] > cmax[ax] - cmin[ax]) ax = 2;
    const sub = Array.from(order.subarray(s, e)).sort((a, b) => PB[a * 6 + ax] + PB[a * 6 + 3 + ax] - PB[b * 6 + ax] - PB[b * 6 + 3 + ax]);
    order.set(sub, s);
    const mid = (s + e) >> 1; nc[node] = 0; nl[node] = rec(s, mid); nr[node] = rec(mid, e); return node;
  };
  if (n) rec(0, n);
  return { n, nb, nl, nr, nc, ns, order };
}
const stack = new Int32Array(128);
function trace(b, ox, oy, oz, dx, dy, dz, tmax, any, skipGlass) {
  hitPrim = -1; hitT = tmax; if (!b.n) return false;
  rox = ox; roy = oy; roz = oz; rdx = dx; rdy = dy; rdz = dz; rix = 1 / (dx || 1e-12); riy = 1 / (dy || 1e-12); riz = 1 / (dz || 1e-12);
  const nb = b.nb; let sp = 0; stack[sp++] = 0;
  while (sp) {
    const node = stack[--sp], o = node * 6;
    let t0 = (nb[o] - ox) * rix, t1 = (nb[o + 3] - ox) * rix, tmp; if (t0 > t1) { tmp = t0; t0 = t1; t1 = tmp; } let tn = t0, tf = t1;
    t0 = (nb[o + 1] - oy) * riy; t1 = (nb[o + 4] - oy) * riy; if (t0 > t1) { tmp = t0; t0 = t1; t1 = tmp; } if (t0 > tn) tn = t0; if (t1 < tf) tf = t1;
    t0 = (nb[o + 2] - oz) * riz; t1 = (nb[o + 5] - oz) * riz; if (t0 > t1) { tmp = t0; t0 = t1; t1 = tmp; } if (t0 > tn) tn = t0; if (t1 < tf) tf = t1;
    if (tn > tf || tf < 0 || tn > hitT) continue;
    const c = b.nc[node];
    if (c) {
      for (let q = 0; q < c; q++) {
        const i = b.order[b.ns[node] + q]; if (skipGlass && PG[i]) continue;
        const t = isect(i, hitT);
        if (t > 0) { hitT = t; hitPrim = i; hnx = tnx; hny = tny; hnz = tnz; if (any) return true; }
      }
    } else { stack[sp++] = b.nl[node]; stack[sp++] = b.nr[node]; }
  }
  return hitPrim >= 0;
}

// ── noise + procedural albedo
const hash3 = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let fx = x - xi, fy = y - yi, fz = z - zi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), fx), l(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), fx), fy), l(l(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), fx), l(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), fx), fy), fz);
}
const fbm = (x, y, z) => 0.5 * noise(x, y, z) + 0.3 * noise(x * 2.1, y * 2.1, z * 2.1) + 0.2 * noise(x * 4.3, y * 4.3, z * 4.3);
const fr = (v) => v - Math.floor(v);
let ar = 0, ag = 0, ab = 0;
function albedo(m, x, y, z, ny, nx) {
  let v = 1;
  switch (m.tex) {
    case 1: { // cast concrete with formwork seams and staining
      v = 1 + 0.34 * (fbm(x * 0.6, y * 0.6, z * 0.6) - 0.5) + 0.12 * (noise(x * 7, y * 7, z * 7) - 0.5);
      const seam = Math.abs(ny) > 0.5 ? (fr(x / 1.22) < 0.005 || fr(z / 2.44) < 0.0025) : (fr(y / 1.2 + 0.02) < 0.005 || fr((x + z) / 2.44) < 0.0025);
      if (seam) v *= 0.8; break;
    }
    case 2: v = 1 + 0.4 * (fbm(x * 0.5, 0, z * 0.5) - 0.5) + 0.16 * (noise(x * 5, 3, z * 5) - 0.5); break;
    case 3: v = 1 + 0.1 * (noise(x * 30, y * 30, z * 30) - 0.5); break;
    case 4: v = 1 + 0.16 * (fbm(x * 1.2, 7, z * 1.2) - 0.5); break;
    case 5: v = 1 + 0.03 * (noise(x * 60, 1, z * 60) - 0.5); break;
    case 6: v = 1 + 0.3 * (fbm(x * 1.7, y * 1.7, z * 1.7) - 0.5) - (fbm(x * 0.8 + 9, y * 0.8, z * 0.8) > 0.56 ? 0.1 : 0); break;
    case 7: v = 1 + 0.34 * (noise(x * 1.6, y * 50, z * 38) - 0.5); break;
    case 8: v = 1 + 0.14 * (noise(x * 110, y * 110, z * 110) - 0.5); break;
    case 10: v = 1 + 0.3 * (noise(x * 38, y * 1.6, z * 38) - 0.5); break; // timber, grain running vertically
    case 11: v = 1 + 0.16 * (fbm(x * 1.1 + 3, y * 2.6, z * 1.1) - 0.5) + 0.07 * (noise(x * 3, y * 34, z * 3) - 0.5); break; // honed stone with faint bedding
    case 9: { // rendered blockwork: faint coursing under a patchy skim coat
      const u = Math.abs(nx) > 0.5 ? z : x, row = Math.floor(y / 0.2);
      v = 1 + 0.2 * (fbm(x * 0.9, y * 0.9, z * 0.9) - 0.5) + 0.08 * (noise(x * 9, y * 9, z * 9) - 0.5);
      if (Math.abs(ny) < 0.5 && (fr(y / 0.2) < 0.05 || fr((u + (row & 1) * 0.2) / 0.4) < 0.025)) v *= 0.9; break;
    }
  }
  ar = m.c[0] * v; ag = m.c[1] * v; ab = m.c[2] * v;
}

// ── camera, light: fixed camera, level view axis (verticals stay vertical), studio key + fill + dome
const EYE = [6.5, 1.35, 12.0];
const fwd = (() => { const d = [-0.4 - EYE[0], 0, 2.3 - EYE[2]], l = Math.hypot(d[0], d[2]); return [d[0] / l, 0, d[2] / l]; })();
const rgt = [-fwd[2], 0, fwd[0]];
const TANH = 0.47, TANV = (TANH * FH) / FW, VTOP = 0.345, UOFF = 0.03;
const unit = (s) => { const l = Math.hypot(...s); return s.map((v) => v / l); };
const SUN = unit([0.42, 0.6, 0.68]), SUNE = [4.4, 4.1, 3.6]; // key: crisp shadows across the floor
const FILL = unit([-0.5, 0.3, 0.82]), FILLE = [1.7, 1.7, 1.8]; // low soft fill reaching under the ceiling slab
const DOME = 1.0, AMB2 = 0.9, PI = Math.PI, EXP = 0.47;
const KEY0 = ((SUNE[0] + SUNE[1] + SUNE[2]) / 3) * SUN[1] + ((FILLE[0] + FILLE[1] + FILLE[2]) / 3) * FILL[1], E0 = PI * DOME; // open-ground irradiance
const BGLIN = BG.map((v) => Math.pow(v / 255, 2.2));
let sr = 0, sg = 0, sb = 0;
const sky = () => { sr = DOME; sg = DOME; sb = DOME * 1.04; };
let seed = 1;
const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; };

let lightBVH, lightsOn = 0, lamps = [];
// radiance arriving along a secondary ray (reflections, bounce light): one cheap bounce
let qr = 0, qg = 0, qb = 0;
function radiance(ox, oy, oz, dx, dy, dz, lampsVisible) {
  if (!trace(lightBVH, ox, oy, oz, dx, dy, dz, 1e9, false, true)) { sky(); qr = sr; qg = sg; qb = sb; return; }
  const m = PM[hitPrim];
  if (m.emit) { qr = m.emit[0]; qg = m.emit[1]; qb = m.emit[2]; return; }
  if (m.lamp) { const k = lampsVisible || m.glow ? lightsOn : 0; qr = m.lamp[0] * k; qg = m.lamp[1] * k; qb = m.lamp[2] * k; return; }
  const px = ox + dx * hitT, py = oy + dy * hitT, pz = oz + dz * hitT, nx = hnx, ny = hny, nz = hnz;
  let er = AMB2, eg = AMB2, eb = AMB2 * 1.05;
  if (py < CL) { const k = 0.45 * lightsOn; er += k; eg += k * 0.92; eb += k * 0.78; }
  const nds = nx * SUN[0] + ny * SUN[1] + nz * SUN[2];
  if (nds > 0 && !trace(lightBVH, px + nx * 1e-3, py + ny * 1e-3, pz + nz * 1e-3, SUN[0], SUN[1], SUN[2], 1e9, true, true)) { er += SUNE[0] * nds; eg += SUNE[1] * nds; eb += SUNE[2] * nds; }
  qr = (m.c[0] * er) / PI; qg = (m.c[1] * eg) / PI; qb = (m.c[2] * eb) / PI;
}

const SSN = 4, SSO = [[0.375, 0.125], [0.875, 0.375], [0.125, 0.625], [0.625, 0.875]];
// Renders one layer: visibility against visBVH, lighting against lightBVH (set globally).
function renderLayer(visBVH, wantDepth) {
  const C = new Float32Array(NPIX * 3), A = new Float32Array(NPIX * 3), E = new Float32Array(NPIX * 3), GP = new Float32Array(NPIX * 3), GN = new Float32Array(NPIX * 3);
  const valid = new Uint8Array(NPIX); let has = new Uint8Array(NPIX); const depth = wantDepth ? new Float32Array(NPIX * SSN).fill(1e9) : null, cover = new Float32Array(NPIX);
  const bgw = new Float32Array(NPIX), cat = new Float32Array(NPIX), catLit = new Float32Array(NPIX);
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const i = py * W + px, i3 = i * 3;
    seed = (Math.imul(px + 1, 73856093) ^ Math.imul(py + 1, 19349663)) | 1; rnd(); rnd();
    for (let s = 0; s < SSN; s++) {
      const u = (2 * (px + SSO[s][0]) / W - 1) * TANH + UOFF, v = VTOP - ((py + SSO[s][1]) / H) * 2 * TANV;
      let dx = fwd[0] + rgt[0] * u, dy = v, dz = fwd[2] + rgt[2] * u; const dl = Math.hypot(dx, dy, dz); dx /= dl; dy /= dl; dz /= dl;
      let ox = EYE[0], oy = EYE[1], oz = EYE[2], wr = 1, wg = 1, wb = 1, travelled = 0, first = true;
      for (let layer = 0; layer < 8; layer++) {
        if (!trace(visBVH, ox, oy, oz, dx, dy, dz, 1e9, false, false)) { bgw[i] += 1 / SSN; break; }
        const prim = hitPrim, m = PM[prim], t = hitT, nx = hnx, ny = hny, nz = hnz, hx = ox + dx * t, hy = oy + dy * t, hz = oz + dz * t;
        if (first && depth) depth[i * SSN + s] = travelled + t;
        if (first) cover[i] += PA[prim] / SSN;
        first = false;
        if (m.glass) {
          const cos = Math.abs(dx * nx + dy * ny + dz * nz), fres = 0.04 + 0.96 * Math.pow(1 - cos, 5);
          if (m.glass === 2) { // interior glazing: visible reflections
            const k = 2 * (dx * nx + dy * ny + dz * nz);
            radiance(hx + nx * 1e-3, hy + ny * 1e-3, hz + nz * 1e-3, dx - k * nx, dy - k * ny, dz - k * nz, true);
            C[i3] += wr * fres * qr; C[i3 + 1] += wg * fres * qg; C[i3 + 2] += wb * fres * qb;
          }
          wr *= (1 - fres) * 0.93; wg *= (1 - fres) * 0.96; wb *= (1 - fres) * 0.95;
          travelled += t + 2e-3; ox = hx + dx * 2e-3; oy = hy + dy * 2e-3; oz = hz + dz * 2e-3; continue;
        }
        if (m.emit) { C[i3] += wr * m.emit[0]; C[i3 + 1] += wg * m.emit[1]; C[i3 + 2] += wb * m.emit[2]; break; }
        if (m.lamp && lightsOn > 0) { C[i3] += wr * (m.c[0] + m.lamp[0] * lightsOn); C[i3 + 1] += wg * (m.c[1] + m.lamp[1] * lightsOn); C[i3 + 2] += wb * (m.c[2] + m.lamp[2] * lightsOn); break; }
        if (m.catcher && travelled + t > 40) { bgw[i] += 1 / SSN; break; } // far ground is just page
        if (m.catcher) { // ground under the model: only its shadow is drawn, over the page colour
          cat[i] += 1 / SSN;
          const kx = SUN[0] + (rnd() - 0.5) * 0.05, ky = SUN[1] + (rnd() - 0.5) * 0.05, kz = SUN[2] + (rnd() - 0.5) * 0.05;
          if (!trace(lightBVH, hx, hy + 1e-3, hz, kx, ky, kz, 1e9, true, true)) catLit[i] += 1 / SSN;
          break;
        }
        albedo(m, hx, hy, hz, ny, nx);
        const op = m.frost ? 1 - m.frost : 1, cr = ar * op, cg = ag * op, cb = ab * op, sx = hx + nx * 1e-3, sy = hy + ny * 1e-3, sz = hz + nz * 1e-3;
        A[i3] += wr * cr; A[i3 + 1] += wg * cg; A[i3 + 2] += wb * cb;
        const jx = SUN[0] + (rnd() - 0.5) * 0.014, jy = SUN[1] + (rnd() - 0.5) * 0.014, jz = SUN[2] + (rnd() - 0.5) * 0.014, nds = nx * SUN[0] + ny * SUN[1] + nz * SUN[2];
        if (nds > 0 && !trace(lightBVH, sx, sy, sz, jx, jy, jz, 1e9, true, true)) { const k = nds / PI; C[i3] += wr * cr * SUNE[0] * k; C[i3 + 1] += wg * cg * SUNE[1] * k; C[i3 + 2] += wb * cb * SUNE[2] * k; }
        const fds = nx * FILL[0] + ny * FILL[1] + nz * FILL[2];
        if (fds > 0 && !trace(lightBVH, sx, sy, sz, FILL[0] + (rnd() - 0.5) * 0.012, FILL[1] + (rnd() - 0.5) * 0.012, FILL[2] + (rnd() - 0.5) * 0.012, 1e9, true, true)) { const k = fds / PI; C[i3] += wr * cr * FILLE[0] * k; C[i3 + 1] += wg * cg * FILLE[1] * k; C[i3 + 2] += wb * cb * FILLE[2] * k; }
        if (m.gloss) { // polished surface: fresnel-weighted mirror reflection
          const cos = Math.abs(dx * nx + dy * ny + dz * nz), fres = (0.04 + 0.96 * Math.pow(1 - cos, 5)) * m.gloss, k = 2 * (dx * nx + dy * ny + dz * nz);
          radiance(sx, sy, sz, dx - k * nx + (rnd() - 0.5) * 0.02, dy - k * ny, dz - k * nz + (rnd() - 0.5) * 0.02, true);
          C[i3] += wr * fres * Math.min(qr, 2.4); C[i3 + 1] += wg * fres * Math.min(qg, 2.4); C[i3 + 2] += wb * fres * Math.min(qb, 2.4);
        }
        if (m.frost) { wr *= m.frost; wg *= m.frost; wb *= m.frost; travelled += t + 2e-3; ox = hx + dx * 2e-3; oy = hy + dy * 2e-3; oz = hz + dz * 2e-3; continue; }
        break;
      }
    }
    // pixel-centre sample for the bounced-light estimate
    const u = (2 * (px + 0.5) / W - 1) * TANH + UOFF, v = VTOP - ((py + 0.5) / H) * 2 * TANV;
    let dx = fwd[0] + rgt[0] * u, dy = v, dz = fwd[2] + rgt[2] * u; const dl = Math.hypot(dx, dy, dz); dx /= dl; dy /= dl; dz /= dl;
    let ox = EYE[0], oy = EYE[1], oz = EYE[2], ok = false;
    for (let layer = 0; layer < 8; layer++) {
      if (!trace(visBVH, ox, oy, oz, dx, dy, dz, 1e9, false, false)) break;
      if (PM[hitPrim].glass) { ox += dx * (hitT + 2e-3); oy += dy * (hitT + 2e-3); oz += dz * (hitT + 2e-3); continue; }
      ok = !PM[hitPrim].emit && !PM[hitPrim].lamp; ox += dx * hitT; oy += dy * hitT; oz += dz * hitT; break;
    }
    if (!ok) continue;
    const nx = hnx, ny = hny, nz = hnz, sx = ox + nx * 1e-3, sy = oy + ny * 1e-3, sz = oz + nz * 1e-3;
    valid[i] = 1; GP[i3] = ox; GP[i3 + 1] = oy; GP[i3 + 2] = oz; GN[i3] = nx; GN[i3 + 1] = ny; GN[i3 + 2] = nz;
    if ((px + py) & 1) continue; // bounce light is sampled on a checkerboard; the filter below fills the gaps
    has[i] = 1;
    // tangent frame
    let tx, ty, tz; if (Math.abs(nx) > 0.9) { tx = 0; ty = 1; tz = 0; } else { tx = 1; ty = 0; tz = 0; }
    let bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx; const bl = Math.hypot(bx, by, bz); bx /= bl; by /= bl; bz /= bl;
    tx = by * nz - bz * ny; ty = bz * nx - bx * nz; tz = bx * ny - by * nx;
    let er = 0, eg = 0, eb = 0; const NS = 12;
    for (let k = 0; k < NS; k++) { // stratified cosine-weighted hemisphere
      const u1 = ((k % 4) + rnd()) / 4, u2 = (Math.floor(k / 4) + rnd()) / 3, r = Math.sqrt(u1), ph = 2 * PI * u2, lx = r * Math.cos(ph), ly = r * Math.sin(ph), lz = Math.sqrt(1 - u1);
      radiance(sx, sy, sz, tx * lx + bx * ly + nx * lz, ty * lx + by * ly + ny * lz, tz * lx + bz * ly + nz * lz, false);
      er += Math.min(qr, 7); eg += Math.min(qg, 7); eb += Math.min(qb, 7);
    }
    er *= PI / NS; eg *= PI / NS; eb *= PI / NS;
    if (lightsOn > 0 && lamps.length) for (let k = 0; k < 2; k++) { // direct light from the installed fixtures
      const L = lamps[Math.floor(rnd() * lamps.length)], qx = L.x0 + rnd() * L.dx, qz = L.z0 + rnd() * L.dz;
      let vx = qx - sx, vy = L.y - sy, vz = qz - sz; const d2 = vx * vx + vy * vy + vz * vz, d = Math.sqrt(d2); vx /= d; vy /= d; vz /= d;
      const cs = nx * vx + ny * vy + nz * vz;
      if (cs > 0 && vy > 0 && !trace(lightBVH, sx, sy, sz, vx, vy, vz, d - 0.02, true, true)) { const g = Math.min(4, (L.area * cs * vy) / d2) * (lamps.length / 2) * lightsOn; er += L.le[0] * g; eg += L.le[1] * g; eb += L.le[2] * g; }
    }
    E[i3] = er; E[i3 + 1] = eg; E[i3 + 2] = eb;
  }
  // edge-aware à-trous filter on the bounced light only (textures and sun shadows stay sharp)
  let src = E, dst = new Float32Array(NPIX * 3);
  const KW = [1 / 16, 1 / 4, 3 / 8, 1 / 4, 1 / 16];
  for (const step of [1, 2, 4, 8, 16].map((s) => Math.max(1, Math.round(s * SCALE)))) {
    const nextHas = new Uint8Array(NPIX);
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const i = py * W + px, i3 = i * 3; if (!valid[i]) continue;
      const nx = GN[i3], ny = GN[i3 + 1], nz = GN[i3 + 2], gx = GP[i3], gy = GP[i3 + 1], gz = GP[i3 + 2];
      let r = 0, g = 0, b = 0, ws = 0;
      for (let oy = -2; oy <= 2; oy++) { const y = py + oy * step; if (y < 0 || y >= H) continue;
        for (let ox = -2; ox <= 2; ox++) { const x = px + ox * step; if (x < 0 || x >= W) continue;
          const j = y * W + x, j3 = j * 3; if (!has[j]) continue;
          const nd = nx * GN[j3] + ny * GN[j3 + 1] + nz * GN[j3 + 2]; if (nd < 0.9) continue;
          const pd = Math.abs(nx * (GP[j3] - gx) + ny * (GP[j3 + 1] - gy) + nz * (GP[j3 + 2] - gz));
          const w = KW[ox + 2] * KW[oy + 2] * Math.exp(-pd / 0.02);
          r += src[j3] * w; g += src[j3 + 1] * w; b += src[j3 + 2] * w; ws += w;
        } }
      if (ws > 0) { dst[i3] = r / ws; dst[i3 + 1] = g / ws; dst[i3 + 2] = b / ws; nextHas[i] = 1; }
    }
    has = nextHas;
    const tmp = src; src = dst; dst = tmp === E ? new Float32Array(NPIX * 3) : tmp;
  }
  // tone-map the model, then composite it over the page colour with the catcher's shadow
  const out = new Float32Array(NPIX * 3);
  for (let i = 0; i < NPIX; i++) {
    const i3 = i * 3;
    if (valid[i] && !has[i]) src[i3] = src[i3 + 1] = src[i3 + 2] = 1.2; // isolated slivers the filter never reached
    const obj = Math.max(0, 1 - bgw[i] - cat[i]);
    let shade = 0;
    if (cat[i] > 0) {
      const e = (src[i3] + src[i3 + 1] + src[i3 + 2]) / 3, r = Math.min(1, ((KEY0 * catLit[i]) / cat[i] + e) / (KEY0 + E0) / 0.9);
      // the shadow dissolves to exactly the page colour before it reaches the image borders, so no frame edge shows
      const px = (i % W) / W, py = Math.floor(i / W) / H, sm = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
      const fade = Math.min(sm(px / 0.12), sm((1 - px) / 0.12), sm((1 - py) / 0.14));
      shade = cat[i] * (1 - 0.7 * (1 - r) * fade);
    }
    for (let k = 0; k < 3; k++) {
      let tm = 0;
      if (obj > 0) { const x = ((C[i3 + k] + (A[i3 + k] * src[i3 + k]) / PI) / SSN / obj) * EXP; tm = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14); }
      out[i3 + k] = tm * obj + BGLIN[k] * (bgw[i] + shade);
    }
  }
  return { color: out, depth, cover };
}

function renderFrame(T) {
  let n = 0; const solid = [];
  for (const el of els) {
    const s = stateAt(el, T); if (!s) continue;
    const j = n * 6; PB[j] = s.min[0]; PB[j + 1] = s.min[1]; PB[j + 2] = s.min[2]; PB[j + 3] = s.max[0]; PB[j + 4] = s.max[1]; PB[j + 5] = s.max[2];
    if (PB[j + 3] - PB[j] < 1e-5 || PB[j + 4] - PB[j + 1] < 1e-5 || PB[j + 5] - PB[j + 2] < 1e-5) continue;
    PK[n] = el.k; PM[n] = el.mat; PG[n] = el.mat.glass || el.mat.frost ? 1 : 0; PA[n] = 1; solid.push(n); n++;
  }
  lightsOn = Math.max(0, Math.min(1, (T - LIGHTS_ON) / 0.08)); // fixtures are energised at the end of activity 14
  lamps = [];
  for (let i = 0; i < n; i++) if (PM[i].lamp && !PM[i].glow) { const j = i * 6, dx = PB[j + 3] - PB[j], dz = PB[j + 5] - PB[j + 2]; lamps.push({ x0: PB[j], z0: PB[j + 2], dx, dz, y: PB[j + 1] - 0.004, area: dx * dz * (PK[i] ? 0.785 : 1), le: PM[i].lamp }); }
  lightBVH = buildBVH(solid);
  const lin = renderLayer(lightBVH, false).color; // display-linear, already composited over the page colour
  const out = new Uint8Array(NPIX * 3);
  for (let i = 0; i < NPIX * 3; i++) out[i] = Math.round(255 * Math.pow(Math.min(1, Math.max(0, lin[i])), 1 / 2.2));
  return out;
}

// ───────────────────────── output ─────────────────────────
const stages = Array.from({ length: STAGES }, (_, s) => ({ start: s * F, rest: s * F + Math.round(F * 0.95) }));
function writeManifest() {
  fs.writeFileSync(MANIFEST, JSON.stringify({
    temporary: true, // set false once production renders replace the previs frames
    frameCount: COUNT, basePath: "/workflow-floating", widths: SIZES, pad: 4, ext: "webp", aspect: FW / FH, stages,
  }, null, 2) + "\n");
}

async function main() {
  const args = process.argv.slice(2);
  if (process.env.EXPORT_SCENE) { // scene dump for the Blender renderer (blender-floating-previs.py)
    fs.writeFileSync(process.env.EXPORT_SCENE, JSON.stringify({ F, COUNT, LIGHTS_ON, els: els.map(({ k, min, max, matName, t, path, grow, ghost }) => ({ k, min, max, mat: matName, t, path, grow, ghost })) }));
    console.log(`scene exported: ${els.length} elements`); return;
  }
  if (SCALE === 1) writeManifest();
  if (args[0] === "manifest") return;
  const from = Number(args[0] ?? 0), to = Number(args[1] ?? COUNT - 1), stepBy = Number(args[2] ?? 1);
  const dirs = SCALE === 1 ? SIZES.map((w) => [w, path.join(OUT, String(w))]) : [[W, path.join(OUT, "preview")]];
  for (const [, d] of dirs) fs.mkdirSync(d, { recursive: true });
  for (let i = from; i <= to; i += stepBy) {
    const raw = renderFrame(i / F);
    for (const [w, d] of dirs) await sharp(raw, { raw: { width: W, height: H, channels: 3 } }).resize(w).webp({ quality: 72 }).toFile(path.join(d, `frame-${String(i + 1).padStart(4, "0")}.webp`));
  }
  console.log(`frames ${from}–${to} step ${stepBy} done (${els.length} elements)`);
}
main();
