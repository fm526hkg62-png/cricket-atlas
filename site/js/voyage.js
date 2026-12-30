// The passage out and the passage home: the ship's path drawn on the globe, port by port.
import { sign, stroke } from './route.js';

const GOLD = '#f0c869', DAYLIGHT = '#fff7de';
let map, canvas, ctx, now = null;

export function addVoyage(theMap) {
  if (map) return;
  map = theMap;
  canvas = document.createElement('canvas'); canvas.className = 'route'; ctx = canvas.getContext('2d');
  map.getCanvasContainer().append(canvas);
  map.on('render', () => now && paint());
  map.on('resize', () => now && aim());
}

const rad = Math.PI / 180;
const miles = (a, b) => { const h = Math.sin((b[1] - a[1]) * rad / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin((b[0] - a[0]) * rad / 2) ** 2; return 7917.6 * Math.asin(Math.min(1, Math.sqrt(h))); };

// free: the padding that keeps the ship out from under the card.
export function openVoyage(v, free) {
  const pts = v.path, cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + miles(pts[i - 1], pts[i]));
  // Each port of call stands on the path at the point nearest to it.
  const near = at => cum[pts.reduce((m, p, i) => miles(p, at) < miles(pts[m], at) ? i : m, 0)] / cum.at(-1);
  const calls = (v.calls ?? []).filter(c => c.at?.length === 2).map(c => ({ name: c.port, at: c.at, t: near(c.at) }));
  // A passage can change ship, or cross a country by train: the way of travel from each point on.
  let first = 0; const legs = (v.parts ?? []).map(p => { const from = first; first += p.path.length - 1; return { mode: p.mode, from: cum[from], to: cum[Math.min(first, pts.length - 1)] }; });
  now = { pts, cum, legs, total: cum.at(-1), ports: [{ name: v.from, at: pts[0], t: 0 }, ...calls, { name: v.to, at: pts.at(-1), t: 1 }], t: 0, free };
  map.setProjection({ type: 'globe' });
  aim();
}
export function closeVoyage() { if (!now) return; now = null; ctx.clearRect(0, 0, canvas.width, canvas.height); }
export const voyageMiles = () => now?.total ?? 0;

// t: how much of the way is done, from 0 to 1.
export function voyageAt(t) { if (!now) return; now.t = t; aim(); map.triggerRepaint(); }

function spot(t) {
  const far = Math.max(0, Math.min(1, t)) * now.total; let i = now.cum.findIndex(c => c >= far); if (i < 1) i = 1;
  const a = now.pts[i - 1], b = now.pts[i], u = (far - now.cum[i - 1]) / (now.cum[i] - now.cum[i - 1] || 1);
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
}

// The Earth keeps one size and turns under the ship; the view follows the middle of the way around it, so that small bends do not shake it.
function aim() {
  let lon = 0, lat = 0; const n = 9;
  for (let i = 0; i < n; i++) { const p = spot(now.t + (i / (n - 1) - 0.45) * 0.2); lon += p[0] / n; lat += p[1] / n; }
  const pad = now.free(), box = map.getContainer(), wide = box.clientWidth - pad.left - pad.right, side = Math.max(160, wide * 0.78, Math.min(wide, box.clientHeight - pad.top - pad.bottom));
  const closer = Math.max(0, Math.min(1.3, Math.log2(9500 / now.total)));
  map.jumpTo({ center: [((lon + 540) % 360 + 360) % 360 - 180, Math.max(-70, Math.min(70, lat))], zoom: Math.log2(side * 1.02 * Math.PI / 512) + Math.log2(Math.cos(lat * rad)) + closer, bearing: 0, pitch: 0, padding: pad });
}

// Beyond the horizon, for a camera straight above the middle of the view: it stands one and a half times the map's height off the ground.
let brow = 0, mid = [0, 0];
function horizon() { const c = map.getCenter(), r = 512 * 2 ** map.getZoom() / (2 * Math.PI) / Math.cos(c.lat * rad); mid = [c.lng, c.lat]; brow = Math.acos(r / (r + 0.5 * map.getContainer().clientHeight / Math.tan((map.getVerticalFieldOfView?.() ?? 36.87) * rad / 2))) * 3958.8; }
const hidden = at => miles(mid, at) > brow;
const seat = at => { const p = map.project(at); return [p.x, p.y]; };

const modeAt = far => now.legs.find(l => far >= l.from - 0.01 && far < l.to - 0.01)?.mode ?? now.legs.at(-1)?.mode ?? 'sea';

function paint() {
  const W = map.getContainer().clientWidth, H = map.getContainer().clientHeight, sharp = Math.min(3, devicePixelRatio || 1);
  if (canvas.width !== Math.round(W * sharp) || canvas.height !== Math.round(H * sharp)) { canvas.width = Math.round(W * sharp); canvas.height = Math.round(H * sharp); canvas.style.width = `${W}px`; canvas.style.height = `${H}px`; }
  ctx.setTransform(sharp, 0, 0, sharp, 0, 0); ctx.clearRect(0, 0, W, H);
  horizon();
  // Long stretches between two points of the path bend with the Earth.
  const runs = [{ mode: modeAt(0), line: [] }], far = now.t * now.total, add = (at, mode) => {
    const r = runs.at(-1), here = hidden(at) ? null : seat(at);
    if (here) r.line.push(here);
    if (!here || mode !== r.mode) runs.push({ mode, line: here ? [here] : [] });
  };
  for (let i = 0; i < now.pts.length && now.cum[i] <= far; i++) {
    add(now.pts[i], modeAt(now.cum[i]));
    if (i + 1 >= now.pts.length) break;
    const gap = Math.min(far, now.cum[i + 1]) - now.cum[i], steps = Math.max(1, Math.ceil(gap / 120));
    for (let k = 1; k < steps; k++) add(spot((now.cum[i] + gap * k / steps) / now.total), modeAt(now.cum[i]));
  }
  const ship = spot(now.t), mode = modeAt(Math.max(0, far - 1)); add(ship, mode);
  for (const r of runs) if (r.line.length > 1) stroke(ctx, r.line, r.mode, GOLD, 1);
  ctx.globalAlpha = 1; ctx.font = '650 14px Archivo, system-ui, sans-serif'; ctx.textBaseline = 'middle';
  const taken = [], s = seat(ship); taken.push([s[0] - 18, s[1] - 18, s[0] + 18, s[1] + 18]);
  for (const p of [...now.ports].reverse()) {
    if (p.t > now.t + 0.001 && p.t < 1 || hidden(p.at)) continue;
    const [x, y] = seat(p.at), w = ctx.measureText(p.name).width + 12;
    ctx.fillStyle = '#07120e'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); ctx.fillStyle = DAYLIGHT; ctx.beginPath(); ctx.arc(x, y, 3.8, 0, 7); ctx.fill();
    const box = [[x + 10, y - 11], [x - 10 - w, y - 11], [x - w / 2, y - 32], [x - w / 2, y + 10]].map(([l, t]) => [l, t, l + w, t + 22]).find(b => b[0] > 2 && b[2] < W - 2 && !taken.some(o => o[0] < b[2] && o[2] > b[0] && o[1] < b[3] && o[3] > b[1]));
    if (!box) continue;
    taken.push(box); ctx.fillStyle = '#0a1712e0'; ctx.beginPath(); ctx.roundRect?.(box[0], box[1], w, 22, 4); ctx.fill(); ctx.fillStyle = '#f4efe2'; ctx.fillText(p.name, box[0] + 6, box[1] + 11.5);
  }
  const a = seat(spot(now.t - 0.01)), b = seat(spot(now.t + 0.01));
  sign(ctx, s, mode, Math.atan2(b[1] - a[1], b[0] - a[0]), 15);
}
