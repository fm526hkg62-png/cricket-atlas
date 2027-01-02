// Small sums on the ground: metres round a point, bearings, and the words for them.
const rad = Math.PI / 180, E2 = 0.00669437999014, YARD = 0.9144;

export const wrap = d => (d % 360 + 360) % 360;
// How far apart two bearings are, 0 to 180.
export const apart = (a, b) => Math.abs((wrap(a - b) + 180) % 360 - 180);
// The same for two lines, which have no front or back: 0 to 90.
export const slant = (a, b) => { const d = apart(a, b); return Math.min(d, 180 - d); };

// A flat plane in metres round one point: x to the east, y to the north.
export function plane([lon, lat]) {
  const s = Math.sin(lat * rad), k = 1 - E2 * s * s, a = rad * 6378137, kx = a * Math.cos(lat * rad) / Math.sqrt(k), ky = a * (1 - E2) / k ** 1.5;
  return { to: ([x, y]) => [(x - lon) * kx, (y - lat) * ky], from: ([x, y]) => [lon + x / kx, lat + y / ky] };
}

export const bearing = ([x, y]) => wrap(Math.atan2(x, y) / rad);
export const step = (deg, metres, [x, y] = [0, 0]) => [x + Math.sin(deg * rad) * metres, y + Math.cos(deg * rad) * metres];

// From the middle out to the edge of a closed ring, along a bearing. Where the ring folds back, the last crossing counts.
export function reach(ring, deg) {
  const [dx, dy] = step(deg, 1);
  let far = 0;
  for (let i = 1; i < ring.length; i++) {
    const [x, y] = ring[i - 1], ex = ring[i][0] - x, ey = ring[i][1] - y, d = dx * ey - dy * ex;
    if (Math.abs(d) < 1e-9) continue;
    const t = (x * ey - y * ex) / d, u = (x * dy - y * dx) / d;
    if (t > far && u >= 0 && u <= 1) far = t;
  }
  return far;
}

export function inside(ring, [x, y]) {
  let yes = false;
  for (let i = 1; i < ring.length; i++) {
    const [ax, ay] = ring[i - 1], [bx, by] = ring[i];
    if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) yes = !yes;
  }
  return yes;
}

export function toSegment([x, y], [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0;
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

export function toRing(ring, p) {
  let near = Infinity;
  for (let i = 1; i < ring.length; i++) near = Math.min(near, toSegment(p, ring[i - 1], ring[i]));
  return near;
}

/* ---------- Words ---------- */

const EIGHT = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
export const eight = deg => EIGHT[Math.round(wrap(deg) / 45) % 8];
export const eightern = deg => eight(deg) + 'ern';
export const four = deg => EIGHT[Math.round(wrap(deg) / 90) % 4 * 2];

export const yards = m => Math.round(m / YARD);
export const both = m => `${yards(m)} yards (${Math.round(m)} m)`;

// "12° west of north"
export function line(deg) {
  const b = Math.round(deg) % 180;
  if (!b) return 'due north and south';
  if (b === 90) return 'due east and west';
  if (b === 45) return 'north-east to south-west';
  if (b === 135) return 'north-west to south-east';
  return b < 45 ? `${b}° east of north` : b < 90 ? `${90 - b}° north of east` : b < 135 ? `${b - 90}° south of east` : `${180 - b}° west of north`;
}

// Yards up to half a mile, then miles.
export function off(m) {
  const y = m / YARD;
  if (y <= 880) return `${y < 20 ? Math.max(1, Math.round(y)) : Math.round(y / 5) * 5} yards`.replace(/^1 yards/, '1 yard');
  const miles = y / 1760;
  return miles < 9.95 ? `${miles.toFixed(1).replace('.0', '')} mile${miles.toFixed(1) === '1.0' ? '' : 's'}` : `${Math.round(miles)} miles`;
}
