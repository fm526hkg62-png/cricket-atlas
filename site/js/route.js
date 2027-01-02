// The flat map of one tour: base maps, camera, numbered pins, and the curved legs drawn on a canvas over the map.
import { LEVELS, PLACES_FADE, PLACES_FROM, hasAerial, hasPlaces } from './imagery.js';
import { mercator, townOf } from './trip.js';
import { MODES } from './travel.js';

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
  setTrip(trip);
}

// The pins and legs of the trip. The journey of a tour can arrive while its map is already open.
export function setTrip(aTrip) {
  if (!trip) return;
  trip = aTrip;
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
function fit([x0, y0, x1, y1], most, least = 1.5, f = clear()) {
  const W = map.getContainer().clientWidth, H = map.getContainer().clientHeight;
  const s = Math.min(Math.max(40, f.right - f.left) / Math.max(1e-9, x1 - x0), Math.max(40, f.bottom - f.top) / Math.max(1e-9, y1 - y0));
  const zoom = Math.max(least, Math.min(most, Math.log2(s / 512))), k = scaleOf(zoom);
  const x = (x0 + x1) / 2 - ((f.left + f.right) / 2 - W / 2) / k, y = (y0 + y1) / 2 - ((f.top + f.bottom) / 2 - H / 2) / k;
  return { center: [x * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI], zoom };
}

// Where a point of the map stands on the screen under a camera.
function seat({ center: [lon, lat], zoom }, [x, y]) {
  const c = mercator({ lon, lat }), k = scaleOf(zoom);
  return [map.getContainer().clientWidth / 2 + (x - c[0]) * k, map.getContainer().clientHeight / 2 + (y - c[1]) * k];
}

// The free part of the map without the row the map switch stands in.
function clear() { const f = freeRect(); return f.lid ? { ...f, top: Math.max(f.top, f.lid[3] + f.top) } : f; }

const middle = l => [l.from[0] / 4 + l.bend[0] / 2 + l.to[0] / 4, l.from[1] / 4 + l.bend[1] / 2 + l.to[1] / 4];

const pointsOf = l => l.run ? l.run.flatMap(p => p.points) : [middle(l)];
export const wholeView = () => fit(boxOf([...trip.stops.map(s => mercator(s.ground)), ...trip.legs.flatMap(pointsOf)]), 8);

// During the film a crowded tour is seen from closer, around the leg just travelled.
export function stopView(i) {
  const whole = wholeView(), closer = roomy ? Math.max(0, Math.min(2, Math.log2(120 / (roomy * scaleOf(whole.zoom))))) : 0;
  if (closer < 0.25) return whole;
  const box = boxOf([...trip.stops.slice(Math.max(0, i - 1), i + 1).map(s => mercator(s.ground)), ...i && trip.legs[i - 1].run ? pointsOf(trip.legs[i - 1]) : []]);
  const f = freeRect(), most = whole.zoom + closer, near = fit(box, most, whole.zoom, f);
  return f.lid && trip.stops.slice(Math.max(0, i - 1), i + 1).some(s => { const [x, y] = seat(near, mercator(s.ground)); return across([x - 90, y - 30, x + 90, y + 30], f.lid); }) ? fit(box, most, whole.zoom) : near;
}

export function look(camera, duration) {
  camera = { ...camera, bearing: 0, pitch: 0, padding: { top: 0, right: 0, bottom: 0, left: 0 } };
  if (calm.matches || !duration) map.jumpTo(camera);
  else map.easeTo({ ...camera, duration, essential: true, easing: ease });
}

export const ease = t => t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;

/* ---------- Pins ---------- */

const pen = document.createElement('canvas').getContext('2d');
const LONGEST = 190; // a longer name is cut short, as in .town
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
    // Two grounds in one town go by their own names; a renamed one by its first name alone where both are too long.
    name.className = 'town'; name.textContent = towns.filter(x => x === g.town).length > 1 ? (width(g.name) <= LONGEST ? g.name : g.name_original || g.name) : townOf(g);
    b.append(name);
    b.setAttribute('aria-label', `${g.name}, ${g.town}: ${list.map(i => trip.stops[i].test ? `${trip.stops[i].item.no ? 'Test ' + trip.stops[i].item.no : 'Test'}` : `stop ${i + 1}`).join(', ')}`);
    return { b, name, list, chips: [...b.querySelectorAll('.chip')], at: mercator(g), wide: Math.min(LONGEST, width(name.textContent)), x: 0, y: 0, dx: 0, dy: 0, tests: list.some(i => trip.stops[i].test) };
  });
  // Unseen until the next frame has put them in their places.
  holder.style.visibility = 'hidden'; map.triggerRepaint();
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

const NAME = 20;        // height of a name
const ARROW = 0.56;     // where an arrow sits on its leg, as a share of the way
const SMALL = 4.5;      // half the size of the smallest arrow, in pixels
const FAR = 90;          // pins should not be pushed further than this from their grounds
const TRIES = [50, 2];    // layouts tried for the names and arrows that found no room: at rest, and while the map moves

// Pushes crowded pins apart, puts an arrow on every leg and gives a name to every pin that has room for one.
function layOut(o, settle) {
  sizePins();
  const at = pins.map(p => [o.x + p.at[0] * o.s, o.y + p.at[1] * o.s]), f = freeRect(true), film = view.head !== null;
  const now = film ? pins.findIndex(p => p.list.includes(view.at)) : -1;
  const wanted = pins.map((_, i) => i).filter(i => i === now || !film && pins[i].tests);
  const missed = l => wanted.filter(i => l.inside[i] && !l.sides[i]);
  const score = l => l.jammed * 1000 + missed(l).length * 10 + l.bare.length + (l.far > FAR ? 5 : 0);
  let kept = new Map(), posts = [], best = attempt(o, at, f, now, kept, posts), tries = 0;
  const better = (names, holds, warm) => {
    const next = tries++ < TRIES[+map.isMoving()] && attempt(o, at, f, now, names, holds, Array.isArray(warm) ? warm : warm ? best.off : null);
    if (!next || score(next) >= score(best)) return false;
    best = next; kept = names; posts = holds;
    return true;
  };
  // Pins still jammed carry on from where they stopped.
  for (let k = 0; k < 3 && best.jammed; k++) better(kept, posts, true);
  // Pins that hold each other fast begin again, drawn apart from the middle: sideways, up and down, or both.
  const mid = [0, 1].map(k => at.reduce((sum, p) => sum + p[k], 0) / at.length);
  for (const [x, y] of [[0.5, 0], [0, 0.5], [0.5, 0.5], [1, 0.3], [0.3, 1]]) if (best.jammed) better(kept, posts, at.map(p => [(p[0] - mid[0]) * x, (p[1] - mid[1]) * y]));
  // A Test ground left without a name gets the room for one, and its neighbours move over.
  const names = warm => { for (const i of missed(best)) if (!best.sides[i]) (at[i][0] > (f.left + f.right) / 2 ? ['right', 'left', 'under', 'over'] : ['left', 'right', 'under', 'over']).some(side => better(new Map([...kept, [i, side]]), posts, warm)); };
  names();
  // Pins also move off a leg whose arrow they hide: all such legs together, then one at a time.
  const bare = best.bare;
  if (bare.length) better(kept, bare.map(i => post(i, o)));
  for (const warm of [true, false]) for (const t of SPOTS) for (const i of best.bare) if (best.bare.includes(i)) better(kept, [...posts.filter(p => p.leg !== i), post(i, o, t)], warm);
  names(true);
  for (const [i, p] of pins.entries()) {
    p.name.className = 'town ' + (best.sides[i] ?? 'none');
    [p.x, p.y] = best.off[i];
    if (settle) [p.dx, p.dy] = best.off[i];
  }
  for (const [i, leg] of trip.legs.entries()) { [leg.spot, leg.size] = best.spots[i] ?? [ARROW, SMALL]; if (settle || leg.arrow === undefined) leg.arrow = leg.spot; }
}

// The spot kept clear for an arrow.
const SPOTS = [0.5, 0.35, 0.65, 0.42, 0.58];
function post(i, o, t = ARROW) {
  const [x, y] = pointOn(trip.legs[i], t, o), r = SMALL + 1;
  return Object.assign([x - r, y - r, x + r, y + r], { leg: i });
}

const across = (a, b, gap = 0) => a[0] < b[2] + gap && a[2] > b[0] - gap && a[1] < b[3] + gap && a[3] > b[1] - gap;

// Where a name stands beside its pin: the middle of the name, measured from the middle of the pin.
const beside = (p, side) => ({ right: [(p.w + p.wide) / 2 + 2, 0], left: [-(p.w + p.wide) / 2 - 2, 0], under: [0, (p.h + NAME) / 2 + 1], over: [0, -(p.h + NAME) / 2 - 1] })[side];

// One layout. kept: the pins that hold room for their name, and on which side. posts: spots no pin or name may cover. from: places to start from.
function attempt(o, at, f, now, kept, posts, from) {
  const n = pins.length, inside = at.map(([x, y]) => x > f.left && x < f.right && y > f.top && y < f.bottom);
  // The room each pin holds, left, top, right and bottom of its middle.
  const hold = pins.map((p, i) => {
    const r = [-p.w / 2, -p.h / 2, p.w / 2, p.h / 2];
    if (!kept.has(i)) return r;
    const [x, y] = beside(p, kept.get(i));
    return [Math.min(r[0], x - p.wide / 2), Math.min(r[1], y - NAME / 2), Math.max(r[2], x + p.wide / 2), Math.max(r[3], y + NAME / 2)];
  });
  const [L, T, R, B] = [0, 1, 2, 3].map(k => hold.map((h, i) => at[i][k % 2] + h[k]));
  const push = (i, x, y) => { L[i] += x; R[i] += x; T[i] += y; B[i] += y; };
  from?.forEach(([x, y], i) => push(i, x, y));
  // Out of a box by the shortest way that stays on the map: never up where nothing but the edge lies above.
  const leave = (i, b, gap) => {
    if (L[i] >= b[2] || R[i] <= b[0] || T[i] >= b[3] || B[i] <= b[1]) return;
    const x = L[i] + R[i] < b[0] + b[2] ? b[0] - R[i] - gap : b[2] - L[i] + gap, up = b[1] - B[i] - gap, y = T[i] + B[i] < b[1] + b[3] && T[i] + up >= f.top ? up : b[3] - T[i] + gap;
    if (Math.abs(x) < Math.abs(y) && L[i] + x >= f.left && R[i] + x <= f.right) push(i, x, 0); else push(i, 0, y);
  };
  // Where pins stay jammed, they are pushed towards the sides of the map with more empty room.
  const spare = (k, size) => size - Math.max(...at.map(p => p[k])) + Math.min(...at.map(p => p[k]));
  const lean = spare(0, f.right - f.left) > spare(1, f.bottom - f.top) ? 0.3 : 3;
  let jammed = true;
  for (let turn = 0; turn < 400 && jammed; turn++) {
    // Pins stay clear of the cards and controls.
    for (let i = 0; i < n; i++) if (inside[i]) {
      if (i !== now) for (const p of posts) leave(i, p, 1);
      if (f.lid) leave(i, f.lid, 1);
      push(i, Math.max(0, f.left - L[i]) - Math.max(0, R[i] - f.right), Math.max(0, f.top - T[i]) - Math.max(0, B[i] - f.bottom));
    }
    jammed = false;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const ox = Math.min(R[i] - L[j], R[j] - L[i]) + 2, oy = Math.min(B[i] - T[j], B[j] - T[i]) + 2;
      if (ox <= 0.01 || oy <= 0.01) continue;
      jammed = true;
      // The stop being shown holds its place and the others give way.
      const give = i === now ? 0 : j === now ? 1 : 0.5;
      if (ox * (turn < 150 ? 1 : lean) < oy) { const d = L[j] + R[j] < L[i] + R[i] ? -ox : ox; push(i, -d * give, 0); push(j, d * (1 - give), 0); }
      else { const d = T[j] + B[j] < T[i] + B[i] ? -oy : oy; push(i, 0, -d * give); push(j, 0, d * (1 - give)); }
    }
    if (!from && turn < 120) for (let i = 0; i < n; i++) push(i, (at[i][0] + hold[i][0] - L[i]) * 0.03, (at[i][1] + hold[i][1] - T[i]) * 0.03);
  }
  const off = hold.map((h, i) => [L[i] - at[i][0] - h[0], T[i] - at[i][1] - h[1]]);

  const box = (i, [x, y], w, h) => { const cx = at[i][0] + off[i][0] + x, cy = at[i][1] + off[i][1] + y; return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]; };
  const taken = pins.map((p, i) => box(i, [0, 0], p.w, p.h)), sides = {}, spots = [], bare = [];
  if (f.lid) taken.push(f.lid);
  const named = i => {
    const p = pins[i];
    if (!p.reached) return;
    for (const side of new Set([kept.get(i) ?? 'right', 'right', 'left', 'under', 'over'])) {
      const b = box(i, beside(p, side), p.wide, NAME);
      if (b[0] < f.left || b[2] > f.right || b[1] < f.top || b[3] > f.bottom || taken.some(t => across(b, t, 1)) || posts.some(t => across(b, t))) continue;
      sides[i] = side; taken.push(b);
      return;
    }
  };
  // The names of the stop shown and of the Test grounds come first, then the arrows, then the other names.
  const order = pins.map((_, i) => i).sort((a, b) => (b === now) - (a === now) || pins[b].tests - pins[a].tests || pins[b].list.length - pins[a].list.length);
  const firsts = order.filter(i => i === now || pins[i].tests);
  firsts.forEach(named);
  const reached = now < 0 ? trip.legs.length : view.at + 1, arrows = [];
  trip.legs.forEach((leg, i) => {
    if (!leg.miles || i >= reached) return;
    // The clear point nearest the usual one, for a small arrow where a full one has no room.
    for (const size of [arrowSize(leg, o), SMALL]) for (let k = 0; k <= 48; k++) for (const t of k ? [ARROW + k / 100, ARROW - k / 100] : [ARROW]) {
      if (t < 0.05 || t > 0.95) continue;
      const [x, y] = pointOn(leg, t, o), b = [x - size, y - size, x + size, y + size];
      if (b[0] < f.left - 4 || b[2] > f.right + 4 || b[1] < f.top - 4 || b[3] > f.bottom + 4 || taken.some(r => across(b, r))) continue;
      spots[i] = [t, size]; arrows.push(b);
      return;
    }
    if (now < 0 || i > view.at - NEAR) bare.push(i);
  });
  taken.push(...arrows);
  order.filter(i => !firsts.includes(i)).forEach(named);
  return { off, sides, spots, bare, inside, jammed, far: Math.max(...off.map(q => Math.hypot(...q))) };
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
    const gap = leg.spot - leg.arrow;
    if (Math.abs(gap) > 0.004) { leg.arrow += gap * slide; more = true; } else leg.arrow = leg.spot;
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
    const leg = trip.legs[Math.floor(head)], t = head % 1;
    if (leg?.run && t > 0.001 && t < 0.999) sign(ctx, spot, spotOn(leg, t).p.mode, heading(leg, t, o)); else ball(spot, head);
  }
  if (more) repaint();
}

const along = (a, b, c, t) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c;

function place(head, o) {
  const i = Math.min(Math.floor(head), trip.legs.length - 1);
  if (i < 0) { const m = mercator(trip.stops[0].ground); return [o.x + m[0] * o.s, o.y + m[1] * o.s]; }
  return pointOn(trip.legs[i], head - i, o);
}

const pointOn = (leg, t, o) => leg.run ? onPath(leg, t, o) : onCurve(leg, t, o);
const onCurve = ({ from, bend, to }, t, o) => [o.x + along(from[0], bend[0], to[0], t) * o.s, o.y + along(from[1], bend[1], to[1], t) * o.s];
const arrowSize = ({ from, to }, o) => Math.max(SMALL, Math.min(8, Math.hypot(to[0] - from[0], to[1] - from[1]) * o.s * 0.22));

function drawLeg(leg, part, o, colour, alpha) {
  if (leg.run) return drawPath(leg, part, o, colour, alpha);
  const { from, bend, to } = leg;
  const at = p => [o.x + p[0] * o.s, o.y + p[1] * o.s], a = at(from), b = at(bend), c = at(to);
  // The first part of a quadratic curve is itself a quadratic curve.
  const mid = [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part], end = [along(a[0], b[0], c[0], part), along(a[1], b[1], c[1], part)];
  const line = () => { ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...mid, ...end); ctx.stroke(); };
  ctx.globalAlpha = alpha * 0.8; ctx.strokeStyle = '#07120e'; ctx.lineWidth = 6; line();
  ctx.globalAlpha = alpha; ctx.strokeStyle = colour; ctx.lineWidth = 2.8; line();
  const { size, arrow: t } = leg;
  if (part < t) return;
  // The arrow points the way the curve runs where it stands.
  const slope = k => (1 - t) * (b[k] - a[k]) + t * (c[k] - b[k]);
  arrow(pointOn(leg, t, o), Math.atan2(slope(1), slope(0)), size, colour);
}

function arrow([x, y], turn, size, colour) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn);
  ctx.beginPath(); ctx.moveTo(size, 0); ctx.lineTo(-size * 0.7, size * 0.8); ctx.lineTo(-size * 0.3, 0); ctx.lineTo(-size * 0.7, -size * 0.8); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#07120e'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = colour; ctx.fill();
  ctx.restore();
}

/* ---------- Legs of a journey: along the railway, the road or the sea lane ---------- */

const ASIDE = 2.6; // pixels to the left of the path, so that there and back are two lines

// The part of the leg being travelled at t, and the point and direction there.
function spotOn(leg, t) {
  const p = leg.run.find(x => t <= x.end) ?? leg.run.at(-1), far = Math.max(0, Math.min(1, (t - p.start) / (p.end - p.start || 1))) * p.cum.at(-1);
  let i = p.cum.findIndex(x => x >= far); if (i < 1) i = 1;
  const a = p.points[i - 1], b = p.points[i], u = (far - p.cum[i - 1]) / (p.cum[i] - p.cum[i - 1] || 1);
  return { p, i, at: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u] };
}

// The way the path runs over some pixels either side of a point, so that one bend in the line does not turn the arrow.
function heading(leg, t, o, reach = 9) {
  const long = leg.run.reduce((n, p) => n + p.cum.at(-1), 0) * o.s, d = Math.min(0.2, reach / Math.max(1, long)), a = spotOn(leg, Math.max(0, t - d)).at, b = spotOn(leg, Math.min(1, t + d)).at;
  return Math.atan2(b[1] - a[1], b[0] - a[0]);
}

function onPath(leg, t, o) {
  const { at } = spotOn(leg, t), turn = heading(leg, t, o), off = ASIDE * Math.min(1, t * 20, (1 - t) * 20);
  return [o.x + at[0] * o.s + Math.sin(turn) * off, o.y + at[1] * o.s - Math.cos(turn) * off];
}

// One part of a leg as points on the screen, up to a share of its length, drawn a little to the left of the path.
function trace(p, share, o) {
  const far = p.cum.at(-1) * share, pts = [];
  for (let i = 0; i < p.points.length; i++) {
    let q = p.points[i]; const over = p.cum[i] > far;
    if (over) { const a = p.points[i - 1], u = (far - p.cum[i - 1]) / (p.cum[i] - p.cum[i - 1]); q = [a[0] + (q[0] - a[0]) * u, a[1] + (q[1] - a[1]) * u]; }
    const s = [o.x + q[0] * o.s, o.y + q[1] * o.s], last = pts.at(-1);
    if (!last || over || i === p.points.length - 1 || Math.hypot(s[0] - last[0], s[1] - last[1]) > 2.5) pts.push(s);
    if (over) break;
  }
  const n = pts.length; if (n < 2) return pts;
  return pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, off = i && (i < n - 1 || share < 1) ? ASIDE : 0; return [q[0] + (b[1] - a[1]) / l * off, q[1] - (b[0] - a[0]) / l * off]; });
}

// [width, dash, share of the colour's strength] of each stroke over the dark casing: a railway with its sleepers, a ship's long dashes, a road's dots, a flight's thin line.
export const STROKES = { rail: { dark: [6.4], light: [[1.8], [7, [1.7, 6.3]]] }, sea: { dark: [6], light: [[3, [12, 7]]] }, road: { dark: [6.6, [0.1, 7.4]], light: [[3.7, [0.1, 7.4]]] }, air: { dark: [4.6], light: [[1.7]] } };

export function stroke(c, pts, mode, colour, alpha) {
  const line = ([width, dash = []]) => { c.lineWidth = width; c.lineCap = dash[0] === 0.1 ? 'round' : 'butt'; c.setLineDash(dash); c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); };
  const { dark, light } = STROKES[mode] ?? STROKES.road;
  c.lineJoin = 'round'; c.globalAlpha = alpha * 0.8; c.strokeStyle = '#07120e'; line(dark);
  c.globalAlpha = alpha; c.strokeStyle = colour; light.forEach(line);
  c.setLineDash([]); c.lineCap = 'round';
}

function drawPath(leg, part, o, colour, alpha) {
  for (const p of leg.run) {
    const share = Math.min(1, (part - p.start) / (p.end - p.start || 1));
    if (share > 0) stroke(ctx, trace(p, share, o), p.mode, colour, alpha);
  }
  ctx.globalAlpha = alpha;
  if (part >= leg.arrow) arrow(pointOn(leg, leg.arrow, o), heading(leg, leg.arrow, o), leg.size, colour);
}

// The sign of a way of travel on a dark disc. A ship, a train and a coach face the way they go; an aeroplane turns with its course.
const signs = {};
export function sign(c, [x, y], mode, turn, size = 13) {
  signs[mode] ??= new Path2D(MODES[mode].sign);
  c.save(); c.translate(x, y);
  c.fillStyle = '#07120e'; c.beginPath(); c.arc(0, 0, size + 1.5, 0, 7); c.fill();
  c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(0, 0, size, 0, 7); c.fill();
  if (mode === 'air') c.rotate(turn); else if (Math.cos(turn) < 0) c.scale(-1, 1);
  const k = size / 16; c.scale(k, k); c.translate(-12, -12);
  c.fillStyle = '#07120e'; c.fill(signs[mode], 'evenodd'); c.restore();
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
