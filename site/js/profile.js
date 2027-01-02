// The strip of heights: one column for each stop, as tall as the ground stands above the sea, in the colour of its first day's heat.
import { climateReady, heatColour, heatOf, heightNote, heightOf, lastGames } from './climate.js';
import { dates } from './tours.js';

const box = document.getElementById('profile'), canvas = box.querySelector('canvas'), out = document.getElementById('profileSays');
const BASE = 7, TOP = 13, LEAST = 300; // pixels under the sea line, pixels kept for the flags, and the height in metres that fills the strip on a low tour
let trip = null, cols = [], head = null, tap = () => {};

export function addProfile(pressed) {
  tap = pressed;
  let held = false;
  const at = e => { const r = box.getBoundingClientRect(); return Math.max(0, Math.min(cols.length - 1, Math.floor((e.clientX - r.left) / r.width * cols.length))); };
  const to = e => { const i = at(e); say(i, true); tap(i); };
  box.addEventListener('pointerdown', e => { if (e.button || !cols.length) return; held = true; box.setPointerCapture(e.pointerId); to(e); });
  box.addEventListener('pointermove', e => { if (held) to(e); else if (cols.length && e.pointerType === 'mouse') say(at(e), true); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) box.addEventListener(t, () => { held = false; out.hidden = true; });
  new ResizeObserver(() => trip && draw()).observe(box);
}

export async function openProfile(aTrip) {
  trip = aTrip; cols = []; draw();
  try { await climateReady(); } catch (e) { console.error(e); }
  if (trip !== aTrip) return;
  const last = lastGames(trip.tour);
  cols = trip.stops.map(s => ({ height: heightOf(s.ground), heat: heatOf(trip.tour, s), flag: !s.test && last.has(s.item.id), test: s.test, s }));
  draw();
}
export const closeProfile = () => { trip = null; };

// The marker runs along with the film. null: the whole tour.
export function profileHead(at) { if (at === head) return; head = at; if (trip) draw(); }

const words = ({ height, heat, s }) => [`${s.ground.town.split(',')[0]}: ${height === null ? heightNote(s.ground) ? 'height not known today' : 'no height on file' : `${Math.round(height).toLocaleString('en-GB')} m`}`, heat ? `${Math.round(heat.t)}°${heat.usual ? ' usual for the month' : ''}` : 'no temperature on file'].join(', ');

function say(i, show) {
  const c = cols[i]; if (!c) return;
  if (show) { const r = box.getBoundingClientRect(); out.textContent = words(c); out.hidden = false; const half = out.offsetWidth / 2; out.style.left = `${Math.max(half, Math.min(r.width - half, (i + 0.5) / cols.length * r.width))}px`; }
}

let stripes = null;
function draw() {
  const w = box.clientWidth, h = box.clientHeight, sharp = Math.min(3, devicePixelRatio || 1), g = canvas.getContext('2d');
  if (!w || !h) return;
  if (canvas.width !== Math.round(w * sharp) || canvas.height !== Math.round(h * sharp)) { canvas.width = Math.round(w * sharp); canvas.height = Math.round(h * sharp); }
  g.setTransform(sharp, 0, 0, sharp, 0, 0); g.clearRect(0, 0, w, h);
  const n = cols.length, sea = h - BASE;
  box.setAttribute('aria-valuemin', 1); box.setAttribute('aria-valuemax', Math.max(1, n)); box.setAttribute('aria-valuenow', head === null ? 1 : Math.round(head) + 1);
  if (!n) { box.setAttribute('aria-valuetext', 'Whole tour'); return; }
  box.setAttribute('aria-valuetext', head === null ? 'Whole tour' : words(cols[Math.round(head)]));
  const top = Math.max(LEAST, ...cols.map(c => c.height ?? 0)), one = w / n, gap = Math.min(4, one * 0.18), wide = Math.min(one - gap, 46);
  cols.forEach((c, i) => {
    const x = (i + 0.5) * one - wide / 2, up = Math.max(0, (c.height ?? 0) / top * (sea - TOP)), past = head === null || i <= head + 0.5;
    g.globalAlpha = past ? 1 : 0.42;
    g.fillStyle = c.heat ? heatColour(c.heat.t) : '#77867c';
    if (c.height === null) g.fillRect(x, sea + 2, wide, BASE - 2); else g.fillRect(x, sea - up, wide, up + BASE);
    if (c.heat?.usual) { // hatched: not the day's own figure
      g.save(); g.beginPath(); g.rect(x, sea - up, wide, up + BASE); g.clip(); g.strokeStyle = '#0d1b16'; g.lineWidth = 1.3; g.beginPath();
      for (let k = x - h; k < x + wide; k += 4.5) { g.moveTo(k, h); g.lineTo(k + h, 0); }
      g.stroke(); g.restore();
    }
    if (c.height === null) { g.strokeStyle = '#b9c7bb'; g.lineWidth = 1; g.setLineDash([2, 2]); g.strokeRect(x + 0.5, TOP + 2, wide - 1, sea - TOP - 2); g.setLineDash([]); }
    if (c.flag) { g.fillStyle = '#f0c869'; const y = Math.max(0, sea - up - 11), mid = x + wide / 2 - 2; g.fillRect(mid, y, 1.6, 10); g.beginPath(); g.moveTo(mid + 1.600, y); g.lineTo(mid + 8, y + 3); g.lineTo(mid + 1.600, y + 6); g.fill(); }
    if (c.test) { g.fillStyle = '#e0404c'; g.fillRect(x, h - 2.5, wide, 2.5); }
  });
  g.globalAlpha = 0.75; g.fillStyle = '#b9c7bb'; g.fillRect(0, sea, w, 1); g.globalAlpha = 1;
  // The height of the highest stop, written above its column, clear of the flags.
  const high = cols.reduce((m, c, i) => (c.height ?? -1) > (cols[m].height ?? -1) ? i : m, 0), text = cols[high].height === null ? '' : `${Math.round(cols[high].height).toLocaleString('en-GB')} m`;
  if (text && w > 200) {
    g.font = '600 11px Archivo, system-ui, sans-serif'; g.textBaseline = 'middle';
    const long = g.measureText(text).width, tall = c => sea - (c.height ?? top) / top * (sea - TOP), clear = x => x >= 0 && x + long <= w && cols.every((c, i) => { const m = (i + 0.5) * one; return m + wide / 2 < x || m - wide / 2 > x + long || tall(c) - (c.flag ? 11 : 0) >= 11; }), mid = (high + 0.5) * one - long / 2;
    for (let d = 0; d < w; d += 4) { const x = [mid - d, mid + d].find(clear); if (x !== undefined) { g.fillStyle = '#f4efe2'; g.fillText(text, x, 5.5); break; } }
  }
  if (head !== null) { const x = (head + 0.5) * one; g.strokeStyle = '#f4efe2'; g.lineWidth = 2; g.strokeRect(x - wide / 2 - 2, TOP - 3, wide + 4, h - TOP + 2); }
}
