// The flat map of one tour: base maps, camera, numbered pins, and the curved legs drawn on a canvas over the map.
import { LEVELS, PLACES_FADE, PLACES_FROM, hasAerial, hasPlaces } from './imagery.js';
import { mercator } from './trip.js';

const calm = matchMedia('(prefers-reduced-motion:reduce)');
const FAINT = 0.25, NEAR = 5; // legs more than five stops back fade to a quarter
const HIDE = [11.5, 13];      // the route clears off the view on the way down to a ground
const NEW = -2;               // pins never laid out yet go straight to their places
const DRAWN = ['sea', 'coast-glow', 'land', 'coast'];

let map, canvas, ctx, holder, trip = null, pins = [], onPin;
let view = { head: null, at: 0 }, freeRect, roomy = 0, laidAt = -1, waiting = false, ringFrom = 0, paintedAt = 0;

/* ---------- Base maps ---------- */

export function addRoute(theMap, tapped) {
  map = theMap; onPin = tapped;
  const below = 'borders', paint = (id, type, p, layout = {}) => map.addLayer({ id, type, source: type === 'background' ? undefined : 'land', paint: p, layout: { visibility: 'none', ...layout } }, below);
  map.addSource('land', { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, attribution: 'Coasts and borders: Natural Earth' });
  paint('sea', 'background', { 'background-color': '#0a1a1f' });
  paint('coast-glow', 'line', { 'line-color': '#3f7f86', 'line-opacity': 0.4, 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 6, 8, 26], 'line-blur': ['interpolate', ['linear'], ['zoom'], 3, 5, 8, 22] }, { 'line-join': 'round' });
  paint('land', 'fill', { 'fill-color': '#234233' });
  paint('coast', 'line', { 'line-color': '#c9d2b8', 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.7, 8, 1.5] }, { 'line-join': 'round' });

  canvas = document.createElement('canvas'); canvas.className = 'route'; ctx = canvas.getContext('2d');
  holder = document.createElement('div'); holder.className = 'pins';
  map.getCanvasContainer().append(canvas, holder);
  holder.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { e.stopPropagation(); onPin(+(e.target.dataset.i ?? b.dataset.i), b); } });
  map.on('render', () => trip && paintAll());
  map.on('moveend', () => { laidAt = -1; repaint(); });
}

let landAsked = false;
export function setBase(base) {
  const drawn = base === 'drawn';
  if (drawn && !landAsked) { landAsked = true; map.getSource('land').setData(new URL('../data/land.geojson', import.meta.url).href); }
  for (const id of DRAWN) map.setLayoutProperty(id, 'visibility', drawn ? 'visible' : 'none');
}

// On the flat map the aerial view starts further out and is toned down, so the route stands clear of it.
function tone(flat) {
  const dim = (far, near) => flat ? ['interpolate', ['linear'], ['zoom'], 9, far, 12, near] : near;
  for (const id of ['earth', ...hasAerial ? LEVELS.map(l => 'aerial' + l) : []]) {
    map.setPaintProperty(id, 'raster-brightness-max', dim(0.74, 1));
    map.setPaintProperty(id, 'raster-saturation', dim(-0.25, 0));
    if (id !== 'earth') map.setLayerZoomRange(id, flat ? 2 : 6, 24);
  }
  if (hasPlaces) {
    map.setLayerZoomRange('places', flat ? 3 : PLACES_FROM, 24);
    map.setPaintProperty('places', 'raster-opacity', flat ? 1 : PLACES_FADE);
  }
  map.setPaintProperty('borders', 'line-opacity', flat ? 0.6 : 0.45);
  for (const h of [map.dragRotate, map.touchPitch, map.keyboard]) flat ? h.disable() : h.enable();
  flat ? map.touchZoomRotate.disableRotation() : map.touchZoomRotate.enableRotation();
}

/* ---------- Opening and closing ---------- */

export function openRoute(aTrip, free) {
  trip = aTrip; freeRect = free;
  map.stop();
  map.setProjection({ type: 'mercator' });
  map.jumpTo({ pitch: 0, bearing: 0, padding: { top: 0, right: 0, bottom: 0, left: 0 } });
  tone(true);
  makePins();
  const lengths = trip.legs.filter(l => l.miles).map(l => Math.hypot(l.to[0] - l.from[0], l.to[1] - l.from[1])).sort((a, b) => a - b);
  roomy = lengths.length ? lengths[lengths.length >> 1] : 0;
}

export function closeRoute() {
  trip = null; pins = [];
  holder.replaceChildren();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  tone(false);
  map.setProjection({ type: 'globe' });
}

/* ---------- Camera ---------- */

const scaleOf = zoom => 512 * 2 ** zoom;

function boxOf(points) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

// The camera that puts a box of the map inside the part of the screen nothing covers.
function fit([x0, y0, x1, y1], most, least = 1.5) {
  const f = freeRect(), W = map.getContainer().clientWidth, H = map.getContainer().clientHeight;
  const s = Math.min(Math.max(40, f.right - f.left) / Math.max(1e-9, x1 - x0), Math.max(40, f.bottom - f.top) / Math.max(1e-9, y1 - y0));
  const zoom = Math.max(least, Math.min(most, Math.log2(s / 512))), k = scaleOf(zoom);
  const x = (x0 + x1) / 2 - ((f.left + f.right) / 2 - W / 2) / k, y = (y0 + y1) / 2 - ((f.top + f.bottom) / 2 - H / 2) / k;
  return { center: [x * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI], zoom };
}

const middle = l => [l.from[0] / 4 + l.bend[0] / 2 + l.to[0] / 4, l.from[1] / 4 + l.bend[1] / 2 + l.to[1] / 4];

export const wholeView = () => fit(boxOf([...trip.stops.map(s => mercator(s.ground)), ...trip.legs.map(middle)]), 8);

// During the film a crowded tour is seen from closer, around the leg just travelled.
export function stopView(i) {
  const whole = wholeView(), closer = roomy ? Math.max(0, Math.min(2, Math.log2(120 / (roomy * scaleOf(whole.zoom))))) : 0;
  if (closer < 0.25) return whole;
  return fit(boxOf(trip.stops.slice(Math.max(0, i - 1), i + 1).map(s => mercator(s.ground))), whole.zoom + closer, whole.zoom);
}

export function look(camera, duration) {
  camera = { ...camera, bearing: 0, pitch: 0, padding: { top: 0, right: 0, bottom: 0, left: 0 } };
  if (calm.matches || !duration) map.jumpTo(camera);
  else map.easeTo({ ...camera, duration, essential: true, easing: ease });
}

export const ease = t => t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;

/* ---------- Pins ---------- */

const pen = document.createElement('canvas').getContext('2d');
// A town goes by its first name, "Launceston" for "Launceston, Tasmania", unless that is only a part of the town.
const PARTS = new Set(['Queens Domain', 'Civil Lines', 'Salt Lake', 'Lucas Street']);
const short = town => { const [a, b] = town.replace(/ \(.*?\)/, '').split(', '); return PARTS.has(a) ? b : a; };
const width = text => { pen.font = '600 13px Archivo, system-ui, sans-serif'; return pen.measureText(text).width + 12; };

function makePins() {
  const places = new Map();
  for (const [i, s] of trip.stops.entries()) places.set(s.ground, [...(places.get(s.ground) ?? []), i]);
  const towns = [...places.keys()].map(g => g.town);
  pins = [...places].map(([g, list]) => {
    const b = document.createElement('button'), name = document.createElement('span');
    b.className = 'pin'; b.dataset.i = list[0];
    for (const i of list) {
      const s = trip.stops[i], chip = document.createElement('i');
      chip.className = `chip ${s.kind}`; chip.textContent = s.tag; chip.dataset.i = i;
      b.append(chip);
    }
    // Two grounds in one town go by their own names.
    name.className = 'town'; name.textContent = towns.filter(x => x === g.town).length > 1 ? g.name_current : short(g.town);
    b.append(name);
    b.setAttribute('aria-label', `${g.name_current}, ${g.town}: ${list.map(i => trip.stops[i].test ? `${trip.stops[i].item.no ? 'Test ' + trip.stops[i].item.no : 'Test'}` : `stop ${i + 1}`).join(', ')}`);
    return { b, name, list, chips: [...b.querySelectorAll('.chip')], at: mercator(g), wide: width(name.textContent), x: 0, y: 0, dx: 0, dy: 0, tests: list.some(i => trip.stops[i].test) };
  });
  holder.replaceChildren(...pins.map(p => p.b));
  for (const p of pins) { p.one = Math.max(...p.chips.map(c => c.offsetWidth)); p.tall = p.chips[0].offsetHeight; }
  laidAt = NEW;
}

// During the film a pin holds only the stops reached so far; a ground still to come is a small dot.
function sizePins() {
  const upTo = view.head === null ? Infinity : view.at;
  for (const p of pins) {
    const n = p.list.filter(i => i <= upTo).length, across = n > 3 ? Math.ceil(n / 2) : n;
    p.reached = n > 0;
    p.w = n ? across * (p.one + 1) + 3 : 10; p.h = n ? Math.ceil(n / across) * (p.tall + 1) + 3 : 10;
    p.b.style.width = `${p.w}px`; p.b.style.height = `${p.h}px`;
    p.b.style.gridTemplateColumns = `repeat(${across},${p.one}px)`;
    p.b.classList.toggle('ahead', !n);
    p.chips.forEach((chip, k) => { chip.hidden = p.list[k] > upTo; chip.classList.toggle('now', p.list[k] === upTo); });
  }
}

// Pushes crowded pins apart, then gives a name to every pin that has room for one.
function layOut(o, settle) {
  sizePins();
  const at = pins.map(p => [o.x + p.at[0] * o.s, o.y + p.at[1] * o.s]), n = pins.length, off = pins.map(() => [0, 0]), now = view.head === null ? -1 : pins.findIndex(p => p.list.includes(view.at));
  const f = freeRect(true), inside = at.map(([x, y]) => x > f.left && x < f.right && y > f.top && y < f.bottom);
  // Where pins stay jammed, they are pushed towards the sides of the map with more empty room.
  const across = at.map(p => p[0]), down = at.map(p => p[1]), spare = (a, room) => room - Math.max(...a) + Math.min(...a);
  const lean = spare(across, f.right - f.left) > spare(down, f.bottom - f.top) ? 0.3 : 3;
  for (let turn = 0; turn < 400; turn++) {
    // Pins stay clear of the cards and controls.
    for (const [i, p] of pins.entries()) if (inside[i]) {
      off[i][0] = Math.max(f.left + p.w / 2 - at[i][0], Math.min(f.right - p.w / 2 - at[i][0], off[i][0]));
      off[i][1] = Math.max(f.top + p.h / 2 - at[i][1], Math.min(f.bottom - p.h / 2 - at[i][1], off[i][1]));
    }
    let moved = false;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const x = at[j][0] + off[j][0] - at[i][0] - off[i][0], y = at[j][1] + off[j][1] - at[i][1] - off[i][1];
      const ox = (pins[i].w + pins[j].w) / 2 + 2 - Math.abs(x), oy = (pins[i].h + pins[j].h) / 2 + 2 - Math.abs(y);
      if (ox <= 0 || oy <= 0) continue;
      moved = true;
      // The stop being shown holds its place and the others give way.
      const a = i === now ? 0 : j === now ? 1 : 0.5, side = ox * (turn < 150 ? 1 : lean) < oy ? 0 : 1, d = side ? oy * (y < 0 ? -1 : 1) : ox * (x < 0 ? -1 : 1);
      off[i][side] -= d * a; off[j][side] += d * (1 - a);
    }
    if (!moved) break;
    if (turn < 120) for (const q of off) { q[0] *= 0.97; q[1] *= 0.97; }
  }
  const box = (i, x, y, w, h) => [at[i][0] + off[i][0] + x - w / 2, at[i][1] + off[i][1] + y - h / 2, at[i][0] + off[i][0] + x + w / 2, at[i][1] + off[i][1] + y + h / 2];
  const taken = pins.map((p, i) => box(i, 0, 0, p.w, p.h));
  const clash = b => b[0] < f.left || b[2] > f.right || b[1] < f.top || b[3] > f.bottom || taken.some(t => b[0] < t[2] + 2 && b[2] > t[0] - 2 && b[1] < t[3] && b[3] > t[1]);
  const film = view.head !== null, first = i => pins[i].list.includes(view.at) && film ? -2 : pins[i].tests ? -1 : 0;
  for (const i of pins.map((_, i) => i).sort((a, b) => first(a) - first(b) || pins[b].list.length - pins[a].list.length)) {
    const p = pins[i], side = !p.reached ? null
      : [['right', (p.w + p.wide) / 2 + 2, 0], ['left', -(p.w + p.wide) / 2 - 2, 0], ['under', 0, (p.h + 20) / 2 + 1], ['over', 0, -(p.h + 20) / 2 - 1]].find(([, x, y]) => !clash(box(i, x, y, p.wide, 20)));
    p.name.className = 'town ' + (side ? side[0] : 'none');
    if (side) taken.push(box(i, side[1], side[2], p.wide, 20));
    [p.x, p.y] = off[i];
    if (settle) [p.dx, p.dy] = off[i];
  }
}

/* ---------- Drawing ---------- */

// head: how far the film has come, in stops (3.5 is half way along the fourth leg); null shows the whole tour.
export function show(next, ring = false) {
  const fresh = next.at !== view.at || (next.head === null) !== (view.head === null);
  view = next;
  if (ring) ringFrom = performance.now();
  if (fresh) laidAt = -1;
  repaint();
}

export function repaint() {
  if (waiting || !trip) return;
  waiting = true;
  requestAnimationFrame(() => { waiting = false; if (trip) paintAll(); });
}

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const PALE = [255, 247, 222], GOLD = [240, 200, 105], DEEP = [222, 138, 24];
const legColour = t => `rgb(${t < 0.5 ? mix(PALE, GOLD, t * 2) : mix(GOLD, DEEP, t * 2 - 1)})`;

function paintAll() {
  const W = map.getContainer().clientWidth, H = map.getContainer().clientHeight, sharp = Math.min(3, devicePixelRatio || 1);
  if (canvas.width !== Math.round(W * sharp) || canvas.height !== Math.round(H * sharp)) {
    canvas.width = Math.round(W * sharp); canvas.height = Math.round(H * sharp);
    canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    laidAt = -1;
  }
  const zoom = map.getZoom(), s = scaleOf(zoom), c = map.getCenter(), m = mercator({ lat: c.lat, lon: c.lng }), p = map.project(c);
  const o = { s, x: p.x - m[0] * s, y: p.y - m[1] * s }, seen = Math.max(0, Math.min(1, (HIDE[1] - zoom) / (HIDE[1] - HIDE[0])));
  ctx.setTransform(sharp, 0, 0, sharp, 0, 0);
  ctx.clearRect(0, 0, W, H);
  holder.style.opacity = seen; holder.style.visibility = seen ? 'visible' : 'hidden';
  if (!seen) return;
  if (Math.abs(zoom - laidAt) > 0.08) { layOut(o, laidAt === NEW || calm.matches); laidAt = zoom; }

  const film = view.head !== null, head = view.head ?? trip.stops.length - 1, now = performance.now(), slide = 1 - Math.exp((paintedAt - now) / 60);
  let more = false;
  paintedAt = now;
  ctx.lineCap = 'round';
  trip.legs.forEach((leg, i) => {
    const part = Math.min(1, head - i);
    if (part <= 0 || !leg.miles) return;
    const back = head - (i + 1), strong = film ? Math.max(FAINT, Math.min(1, 1 - (back - NEAR) * (1 - FAINT))) : 1;
    drawLeg(leg, part, o, legColour(trip.legs.length > 1 ? i / (trip.legs.length - 1) : 0.5), strong * seen);
  });
  ctx.globalAlpha = seen;
  for (const [i, q] of pins.entries()) {
    const x = o.x + q.at[0] * s, y = o.y + q.at[1] * s, gx = q.x - q.dx, gy = q.y - q.dy;
    if (Math.abs(gx) + Math.abs(gy) > 0.4) { q.dx += gx * slide; q.dy += gy * slide; more = true; } else { q.dx = q.x; q.dy = q.y; }
    q.b.style.transform = `translate(${(x + q.dx - q.w / 2).toFixed(1)}px,${(y + q.dy - q.h / 2).toFixed(1)}px)`;
    const here = film && q.list.includes(view.at) && Math.abs(head - view.at) < 0.02;
    if (q.here !== here) { q.b.classList.toggle('here', here); q.here = here; }
    if (Math.hypot(q.dx, q.dy) > 9 && q.reached) {
      ctx.strokeStyle = '#f4efe2'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + q.dx, y + q.dy); ctx.stroke();
      ctx.fillStyle = '#f4efe2'; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
    }
  }
  if (film) {
    const spot = place(head, o), age = (now - ringFrom) / 700;
    if (age < 1 && !calm.matches) {
      more = true;
      ctx.globalAlpha = seen * (1 - age); ctx.strokeStyle = '#fff7de'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(spot[0], spot[1], 14 + 30 * ease(age), 0, 7); ctx.stroke();
      ctx.globalAlpha = seen;
    }
    ball(spot, head);
  }
  if (more) repaint();
}

const along = (a, b, c, t) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c;

function place(head, o) {
  const i = Math.min(Math.floor(head), trip.legs.length - 1);
  if (i < 0) { const m = mercator(trip.stops[0].ground); return [o.x + m[0] * o.s, o.y + m[1] * o.s]; }
  const { from, bend, to } = trip.legs[i], t = head - i;
  return [o.x + along(from[0], bend[0], to[0], t) * o.s, o.y + along(from[1], bend[1], to[1], t) * o.s];
}

function drawLeg({ from, bend, to }, part, o, colour, alpha) {
  const at = p => [o.x + p[0] * o.s, o.y + p[1] * o.s], a = at(from), b = at(bend), c = at(to);
  // The first part of a quadratic curve is itself a quadratic curve.
  const mid = [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part], end = [along(a[0], b[0], c[0], part), along(a[1], b[1], c[1], part)];
  const line = () => { ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...mid, ...end); ctx.stroke(); };
  ctx.globalAlpha = alpha * 0.8; ctx.strokeStyle = '#07120e'; ctx.lineWidth = 6; line();
  ctx.globalAlpha = alpha; ctx.strokeStyle = colour; ctx.lineWidth = 2.8; line();
  const long = Math.hypot(c[0] - a[0], c[1] - a[1]), size = Math.min(8, long * 0.22), t = 0.56;
  if (part < t || size < 3) return;
  const x = along(a[0], b[0], c[0], t), y = along(a[1], b[1], c[1], t), turn = Math.atan2(c[1] - a[1], c[0] - a[0]);
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn);
  ctx.beginPath(); ctx.moveTo(size, 0); ctx.lineTo(-size * 0.7, size * 0.8); ctx.lineTo(-size * 0.3, 0); ctx.lineTo(-size * 0.7, -size * 0.8); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#07120e'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = colour; ctx.fill();
  ctx.restore();
}

// The dot that travels the route is a cricket ball.
function ball([x, y], head) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(head * 9);
  ctx.fillStyle = '#07120e'; ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#d2303d'; ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff4e0'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(-9, 0, 9.5, -0.68, 0.68); ctx.stroke();
  ctx.beginPath(); ctx.arc(9, 0, 9.5, Math.PI - 0.68, Math.PI + 0.68); ctx.stroke();
  ctx.restore();
}
