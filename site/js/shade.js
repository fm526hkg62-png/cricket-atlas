// The shadows round a field, worked out from the exact sun and the height of each thing the survey marks.
import { inside, step, toSegment } from './geo.js';
const rad = Math.PI / 180, LONGEST = 12; // a shadow is drawn to twelve times the height at most

// How wide a thing marked by a single point or a line stands, in metres.
const WIDE = { trees: 8, floodlight: 2, sightscreen: 6, scoreboard: 8 };

// Each thing that throws a shadow, as lines and outlines in metres.
export function throwers(features, plane) {
  const out = [];
  for (const f of features ?? []) {
    if (!f.height || !f.shape) continue;
    const { type, coordinates: c } = f.shape, wide = WIDE[f.kind] ?? 4;
    if (type === 'Point') { const [x, y] = plane.to(c), r = wide / 2; out.push({ height: f.height, closed: true, line: [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r], [x - r, y - r]] }); }
    if (type === 'LineString') out.push({ height: f.height, line: c.map(plane.to), wide: f.kind === 'trees' ? wide : 1 });
    if (type === 'Polygon') out.push({ height: f.height, closed: true, line: c[0].map(plane.to) });
    if (type === 'MultiLineString') for (const l of c) out.push({ height: f.height, line: l.map(plane.to), wide: f.kind === 'trees' ? wide : 1 });
    if (type === 'MultiPolygon') for (const l of c) out.push({ height: f.height, closed: true, line: l[0].map(plane.to) });
  }
  return out;
}

const fall = (height, sun) => step(sun.bearing + 180, height * Math.min(LONGEST, 1 / Math.tan(Math.max(sun.lift, 0.1) * rad)));

// Draws them all in one flat tone on a canvas that covers `half` metres each way from the middle.
export function drawShade(canvas, things, sun, half) {
  const g = canvas.getContext('2d'), n = canvas.width, k = n / 2 / half;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, n, n);
  if (!sun || sun.lift <= 0) return;
  g.setTransform(k, 0, 0, -k, n / 2, n / 2);
  g.fillStyle = g.strokeStyle = '#04100c'; g.lineJoin = g.lineCap = 'round';
  const trace = (pts, [x, y] = [0, 0]) => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] + x, p[1] + y)); };
  for (const t of things) {
    const v = fall(t.height, sun);
    for (let i = 1; i < t.line.length; i++) { const [a, b] = [t.line[i - 1], t.line[i]]; g.lineWidth = Math.max(1 / k, t.wide ?? 0); trace([a, b, [b[0] + v[0], b[1] + v[1]], [a[0] + v[0], a[1] + v[1]]]); g.closePath(); g.fill(); g.stroke(); }
    if (t.closed) { trace(t.line, v); g.fill(); }
  }
  // Roofs stand in the light.
  g.globalCompositeOperation = 'destination-out';
  for (const t of things) if (t.closed) { trace(t.line); g.fill(); }
  g.globalCompositeOperation = 'source-over';
}

// Whether any shadow touches a circle round the middle.
export function shaded(things, sun, radius) {
  if (sun.lift <= 0) return true;
  return things.some(t => {
    const [vx, vy] = fall(t.height, sun), near = radius + (t.wide ?? 0) / 2;
    if (t.closed && inside(t.line.map(([x, y]) => [x + vx, y + vy]), [0, 0])) return true;
    for (let i = 1; i < t.line.length; i++) {
      const a = t.line[i - 1], b = t.line[i], c = [b[0] + vx, b[1] + vy], d = [a[0] + vx, a[1] + vy], quad = [a, b, c, d, a];
      if (inside(quad, [0, 0])) return true;
      for (let j = 1; j < 5; j++) if (toSegment([0, 0], quad[j - 1], quad[j]) <= near) return true;
    }
    return false;
  });
}
