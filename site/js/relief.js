// The lie of the land: heights from the open terrain tiles, and contour lines drawn from them.
import { inside, plane } from './geo.js';

const TERRAIN = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', DEEPEST = 15;
const TERRAIN_CREDIT = 'Terrain: <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen terrain tiles and their sources</a>';
export const dem = () => ({ type: 'raster-dem', tiles: [TERRAIN], tileSize: 256, maxzoom: DEEPEST, encoding: 'terrarium', attribution: TERRAIN_CREDIT });
const rad = Math.PI / 180, HALF = 700, CELLS = 140; // metres each way from the middle, and squares across

// Reads a height tile byte by byte. A canvas would do it too, but Safari's private windows alter what a canvas gives back.
async function heights(x, y) {
  const r = await fetch(TERRAIN.replace('{z}', DEEPEST).replace('{x}', x).replace('{y}', y));
  if (!r.ok) throw new Error(`terrain ${r.status}`);
  const b = new Uint8Array(await r.arrayBuffer()), v = new DataView(b.buffer), parts = [];
  let w = 0, h = 0, size = 3;
  for (let i = 8; i < b.length;) {
    const long = v.getUint32(i), kind = String.fromCharCode(...b.subarray(i + 4, i + 8));
    if (kind === 'IHDR') { w = v.getUint32(i + 8); h = v.getUint32(i + 12); size = { 2: 3, 6: 4 }[b[i + 17]]; if (b[i + 16] !== 8 || !size || b[i + 20]) throw new Error('unexpected terrain tile'); }
    if (kind === 'IDAT') parts.push(b.subarray(i + 8, i + 8 + long));
    i += long + 12;
  }
  const d = new Uint8Array(await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  const row = w * size, out = new Float32Array(w * h);
  let was = new Uint8Array(row);
  for (let j = 0; j < h; j++) {
    const kind = d[j * (row + 1)], now = d.subarray(j * (row + 1) + 1, (j + 1) * (row + 1));
    for (let i = 0; i < row; i++) {
      const a = i >= size ? now[i - size] : 0, up = was[i], c = i >= size ? was[i - size] : 0;
      if (kind === 1) now[i] += a; else if (kind === 2) now[i] += up; else if (kind === 3) now[i] += a + up >> 1;
      else if (kind === 4) { const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c); now[i] += pa <= pb && pa <= pc ? a : pb <= pc ? up : c; }
    }
    for (let i = 0; i < w; i++) out[j * w + i] = now[i * size] * 256 + now[i * size + 1] + now[i * size + 2] / 256 - 32768;
    was = now;
  }
  return { w, h, out };
}

// Heights on an even grid round a point.
async function gridOf(centre) {
  const n = 2 ** DEEPEST, flat = plane(centre), tiles = new Map();
  const spot = ([lon, lat]) => [(lon + 180) / 360 * n, (1 - Math.asinh(Math.tan(lat * rad)) / Math.PI) / 2 * n];
  const at = [], step = 2 * HALF / CELLS;
  for (let j = 0; j <= CELLS; j++) for (let i = 0; i <= CELLS; i++) at.push(spot(flat.from([-HALF + i * step, -HALF + j * step])));
  for (const [x, y] of at) for (const [dx, dy] of [[-0.51, -0.51], [0.51, 0.51]]) tiles.set(`${Math.floor(x + dx / 256)},${Math.floor(y + dy / 256)}`, null);
  await Promise.all([...tiles.keys()].map(async key => tiles.set(key, await heights(...key.split(',')))));
  const pixel = (px, py) => { const x = Math.floor(px / 256), y = Math.floor(py / 256), t = tiles.get(`${x},${y}`); return t.out[(py - y * 256) * t.w + px - x * 256]; };
  let z = at.map(([x, y]) => { const px = x * 256 - 0.5, py = y * 256 - 0.5, i = Math.floor(px), j = Math.floor(py), u = px - i, v = py - j; return (pixel(i, j) * (1 - u) + pixel(i + 1, j) * u) * (1 - v) + (pixel(i, j + 1) * (1 - u) + pixel(i + 1, j + 1) * u) * v; });
  // Smoothed a little, so that lines follow the hills and not the grain of the survey.
  const w = CELLS + 1;
  for (let turn = 0; turn < 3; turn++) z = z.map((_, k) => { const i = k % w, j = Math.floor(k / w); let sum = 0, count = 0; for (let b = Math.max(0, j - 1); b <= Math.min(CELLS, j + 1); b++) for (let a = Math.max(0, i - 1); a <= Math.min(CELLS, i + 1); a++) { sum += z[b * w + a]; count++; } return sum / count; });
  return { z, w, step, flat };
}

// Outside the laser surveys the open heights come from space, on a grid of 30 metres, and count roofs and trees as ground, with wild errors over water.
// The middle value of each 200 metres round about drops those and keeps the hills.
function broad(z, w) {
  const mid = z => z.map((_, k) => { const i = k % w, j = Math.floor(k / w), near = []; for (let b = j - 10; b <= j + 10; b += 2) for (let a = i - 10; a <= i + 10; a += 2) if (a >= 0 && b >= 0 && a < w && b < w) near.push(z[b * w + a]); near.sort((p, q) => p - q); return near[near.length >> 1]; });
  z = mid(mid(z));
  for (let turn = 0; turn < 6; turn++) z = z.map((_, k) => { const i = k % w, j = Math.floor(k / w); let sum = 0, count = 0; for (let b = Math.max(0, j - 2); b <= Math.min(w - 1, j + 2); b++) for (let a = Math.max(0, i - 2); a <= Math.min(w - 1, i + 2); a++) { sum += z[b * w + a]; count++; } return sum / count; });
  return z;
}

// Contour lines round a ground. coarse: heights from space, of which only the broad lie of the land is kept. ring: the edge of a field whose own slope cannot be trusted, where no line is drawn.
export async function contours(centre, ring, coarse) {
  const grid = await gridOf(centre), { w, step, flat } = grid, z = coarse ? broad(grid.z, w) : grid.z, low = Math.min(...z), high = Math.max(...z), range = high - low;
  const every = (coarse ? [5, 10, 20, 50] : [1, 2, 5, 10, 20, 50]).find(s => range / s <= 22) ?? 100, levels = new Map();
  for (let j = 0; j < CELLS; j++) for (let i = 0; i < CELLS; i++) {
    const c = [z[j * w + i], z[j * w + i + 1], z[(j + 1) * w + i + 1], z[(j + 1) * w + i]], x = -HALF + i * step, y = -HALF + j * step;
    if (ring && inside(ring, [x + step / 2, y + step / 2])) continue;
    for (let h = Math.ceil(Math.min(...c) / every) * every; h <= Math.max(...c); h += every) {
      const cuts = [], cut = (a, b, p, q) => { if (c[a] < h !== c[b] < h) { const t = (h - c[a]) / (c[b] - c[a]); cuts.push([x + step * (p[0] + (q[0] - p[0]) * t), y + step * (p[1] + (q[1] - p[1]) * t)]); } };
      cut(0, 1, [0, 0], [1, 0]); cut(1, 2, [1, 0], [1, 1]); cut(2, 3, [1, 1], [0, 1]); cut(3, 0, [0, 1], [0, 0]);
      if (!levels.has(h)) levels.set(h, []);
      for (let k = 1; k < cuts.length; k += 2) levels.get(h).push([cuts[k - 1], cuts[k]]);
    }
  }
  return {
    every, low, high,
    lines: { type: 'FeatureCollection', features: [...levels].map(([height, list]) => ({ type: 'Feature', properties: { height, strong: Math.round(height / every) % 5 === 0 }, geometry: { type: 'MultiLineString', coordinates: joined(list).map(l => l.map(flat.from)) } })) },
  };
}

// Ties loose pieces end to end, so that a line is drawn in one go.
function joined(list) {
  const key = p => `${p[0].toFixed(2)},${p[1].toFixed(2)}`, ends = new Map(), out = [], used = new Set();
  list.forEach((s, i) => { for (const p of s) ends.set(key(p), [...(ends.get(key(p)) ?? []), i]); });
  list.forEach((s, i) => {
    if (used.has(i)) return;
    used.add(i);
    const l = [...s];
    for (const front of [false, true]) for (;;) {
      const tip = key(front ? l[0] : l.at(-1)), next = ends.get(tip).find(k => !used.has(k));
      if (next === undefined) break;
      used.add(next);
      const p = list[next].find(q => key(q) !== tip) ?? list[next][1];
      front ? l.unshift(p) : l.push(p);
    }
    out.push(l);
  });
  return out;
}
