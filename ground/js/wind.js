// The wind over the field: streaks that run the way it blows, or still arrows for visitors who prefer less motion.
import { step } from './geo.js';

const calm = matchMedia('(prefers-reduced-motion:reduce)');
let map, canvas, ctx, on = null, frame = 0, last = 0, streaks = [], square = null;

export function addWind(theMap) {
  map = theMap;
  canvas = document.createElement('canvas'); canvas.className = 'wind'; ctx = canvas.getContext('2d');
  const names = map.getCanvasContainer().querySelector('.marks'); // the wind passes under the names
  if (names) names.before(canvas); else map.getCanvasContainer().append(canvas);
  map.on('render', () => { if (on) { square = null; if (calm.matches) draw(0); } });
  document.addEventListener('visibilitychange', () => { if (on && !document.hidden) run(); });
}

// flat: the plane of the ground. radius: how far the streaks reach. from: where the wind comes from. speed: miles an hour. steady: 0 to 1.
export function blow(wind) {
  const fresh = !on || on.flat !== wind?.flat;
  on = wind?.speed >= 0 ? wind : null;
  if (!on) { cancelAnimationFrame(frame); frame = 0; ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
  if (fresh) { square = null; streaks = Array.from({ length: map.getContainer().clientWidth < 600 ? 46 : 80 }, () => born(Math.random())); }
  run();
}

function run() { if (calm.matches) { square = null; draw(0); } else if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } }

const born = (age = 0) => { const r = Math.sqrt(Math.random()), a = Math.random() * 360; return { at: step(a, r), age, life: 1.6 + Math.random() * 1.6, bend: Math.random() - 0.5 }; };

// A flat piece of ground seen in perspective: four corners on the screen settle where every other point falls.
function corners() {
  const { flat, radius: r } = on, [a, b, c, d] = [[-r, -r], [r, -r], [r, r], [-r, r]].map(p => map.project(flat.from(p)));
  const dx1 = b.x - c.x, dx2 = d.x - c.x, sx = a.x - b.x + c.x - d.x, dy1 = b.y - c.y, dy2 = d.y - c.y, sy = a.y - b.y + c.y - d.y, den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den, A = b.x - a.x + g * b.x, B = d.x - a.x + h * d.x, D = b.y - a.y + g * b.y, E = d.y - a.y + h * d.y;
  return ([x, y]) => { const u = (x + 1) / 2, v = (y + 1) / 2, w = g * u + h * v + 1; return [(A * u + B * v + a.x) / w, (D * u + E * v + a.y) / w]; };
}

function tick(now) {
  frame = 0;
  if (!on || document.hidden) return;
  draw(Math.min(60, now - last) / 1000); last = now;
  frame = requestAnimationFrame(tick);
}

// Positions are kept in shares of the radius.
function draw(dt) {
  const box = map.getContainer(), W = box.clientWidth, H = box.clientHeight, sharp = Math.min(2, devicePixelRatio || 1);
  if (canvas.width !== Math.round(W * sharp) || canvas.height !== Math.round(H * sharp)) { canvas.width = Math.round(W * sharp); canvas.height = Math.round(H * sharp); canvas.style.width = `${W}px`; canvas.style.height = `${H}px`; }
  square ??= corners();
  ctx.setTransform(sharp, 0, 0, sharp, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round';
  const { from, speed, steady = 1 } = on, to = from + 180;
  if (speed < 0.5) return; // still air
  if (calm.matches) return arrows(to, speed);
  const pace = 0.05 + speed * 0.016, long = Math.min(0.42, 0.05 + speed * 0.011), sway = (1 - steady) * 26;
  for (const [i, s] of streaks.entries()) {
    const way = to + s.bend * sway;
    s.age += dt / s.life; s.at = step(way, pace * dt, s.at);
    if (s.age >= 1) { streaks[i] = born(); continue; }
    const away = Math.hypot(...s.at), a = Math.sin(Math.PI * s.age) * Math.min(1, Math.max(0, (1.06 - away) * 6)) * 0.85;
    if (a < 0.03) continue;
    const p = square(s.at), q = square(step(way + 180, long, s.at));
    for (const [w, c, k] of [[3.6, '#07120e', 0.35], [1.7, '#ffffff', 1]]) { ctx.globalAlpha = a * k; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...q); ctx.lineTo(...p); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
}

function arrows(to, speed) {
  const long = 0.1 + Math.min(0.24, speed * 0.008);
  for (const x of [-0.6, 0, 0.6]) for (const y of [-0.6, 0, 0.6]) {
    if (!x && !y) continue; // the pitch stays clear
    const tail = square(step(to + 180, long / 2, [x, y])), tip = square(step(to, long / 2, [x, y])), a = Math.atan2(tip[1] - tail[1], tip[0] - tail[0]);
    for (const [w, c] of [[5, '#07120e'], [2.2, '#ffffff']]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.globalAlpha = c === '#ffffff' ? 1 : 0.5; ctx.beginPath(); ctx.moveTo(...tail); ctx.lineTo(...tip);
      for (const s of [2.6, -2.6]) { ctx.moveTo(...tip); ctx.lineTo(tip[0] + Math.cos(a + s) * 9, tip[1] + Math.sin(a + s) * 9); }
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}
