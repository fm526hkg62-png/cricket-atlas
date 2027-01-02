// Draws the survey of one ground over the aerial picture: pitch, compass ring, edge of the field, shadows, sun, another ground's outline, relief, and the marks that stand on it.
// The lines are layers of the map itself, so they hold their place while it pans, zooms, turns and tilts.
import { LEVELS, aerialSource } from './imagery.js';
import { bearing, plane, reach, step } from './geo.js';
import { drawShade, throwers } from './shade.js';

const calm = matchMedia('(prefers-reduced-motion:reduce)');
const CHALK = '#f4efe2', DARK = '#07120e', GOLD = '#f0c869', LONG = 20.12, WIDE = 3.05, CREASE = 1.22, WIDE_VIEW = 220;
const EMPTY = { type: 'FeatureCollection', features: [] };
let map, holder, shade, now = null, marks = [], landing = 0, pins = false;

const shape = (type, coordinates, properties = {}) => ({ type: 'Feature', properties, geometry: { type, coordinates } });
const layers = [];
const layer = l => { layers.push(l.id); map.addLayer({ ...l, layout: { visibility: 'none', ...l.layout } }); };
const seen = (ids, on) => { for (const id of ids) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none'); };

export function addSurvey(theMap) {
  map = theMap;
  for (const id of ['parts', 'contour', 'sun', 'ghost']) map.addSource('sv-' + id, { type: 'geojson', data: EMPTY });
  for (const id of ['ring', 'edge']) map.addSource('sv-' + id, { type: 'geojson', data: EMPTY, lineMetrics: true, tolerance: 0.1, ...(id === 'edge' ? { attribution: 'Outlines traced from Esri World Imagery' } : {}) });
  shade = document.createElement('canvas'); shade.width = shade.height = 420; // coarse on purpose: the map smooths it, and shadows get a soft edge;
  map.addSource('sv-shade', { type: 'canvas', canvas: shade, animate: false, coordinates: [[-0.01, 0.01], [0.01, 0.01], [0.01, -0.01], [-0.01, -0.01]] });
  const still = { 'fill-opacity-transition': { duration: 0 } }, round = { 'line-cap': 'round', 'line-join': 'round' };
  const chalk = (id, source, width, more = {}, where) => {
    const f = where ? { filter: ['==', ['get', 'part'], where] } : {};
    layer({ id: id + '-under', type: 'line', source, ...f, layout: round, paint: { 'line-color': DARK, 'line-width': width + 2.6, 'line-opacity': 0.5, 'line-blur': 1.2 } });
    layer({ id, type: 'line', source, ...f, layout: more['line-dasharray'] ? { 'line-cap': 'butt' } : round, paint: { 'line-color': CHALK, 'line-width': width, ...more } });
  };
  layer({ id: 'sv-dim', type: 'background', paint: { 'background-color': '#0a1022', 'background-opacity': 0, 'background-opacity-transition': { duration: 0 } } });
  layer({ id: 'sv-warm', type: 'background', paint: { 'background-color': '#ff8f2e', 'background-opacity': 0, 'background-opacity-transition': { duration: 0 } } });
  layer({ id: 'sv-shade', type: 'raster', source: 'sv-shade', paint: { 'raster-opacity': 0.5, 'raster-fade-duration': 0 } });
  layer({ id: 'sv-contour', type: 'line', source: 'sv-contour', layout: round, paint: { 'line-color': '#fff3d0', 'line-width': ['case', ['get', 'strong'], 1.9, 1], 'line-opacity': ['case', ['get', 'strong'], 0.95, 0.6] } });
  layer({ id: 'sv-fan', type: 'fill', source: 'sv-parts', filter: ['==', ['get', 'part'], 'fan'], paint: { 'fill-color': CHALK, 'fill-opacity': 0.36, 'fill-outline-color': DARK, ...still } });
  chalk('sv-axis', 'sv-parts', 1.2, { 'line-dasharray': [5, 5], 'line-opacity': 0.75 }, 'axis');
  chalk('sv-ring', 'sv-ring', 1.6);
  chalk('sv-tick', 'sv-parts', 2, {}, 'tick');
  layer({ id: 'sv-sun-under', type: 'line', source: 'sv-sun', layout: round, paint: { 'line-color': '#5a3a06', 'line-width': 7, 'line-opacity': 0.45 } });
  layer({ id: 'sv-sun', type: 'line', source: 'sv-sun', layout: round, paint: { 'line-color': '#ffc94d', 'line-width': 4 } });
  chalk('sv-edge', 'sv-edge', 2.6);
  chalk('sv-ghost', 'sv-ghost', 2.6, { 'line-color': GOLD, 'line-dasharray': [2.2, 1.6] });
  chalk('sv-span', 'sv-parts', 1.6, { 'line-dasharray': [1.5, 2] }, 'span');
  layer({ id: 'sv-fall', type: 'fill', source: 'sv-parts', filter: ['==', ['get', 'part'], 'fall'], paint: { 'fill-color': GOLD, 'fill-opacity': 0.85, 'fill-outline-color': DARK } });
  layer({ id: 'sv-pitch-fill', type: 'fill', source: 'sv-parts', filter: ['==', ['get', 'part'], 'pitch'], paint: { 'fill-color': '#f1dfae', 'fill-opacity': 0.55, ...still } });
  chalk('sv-pitch', 'sv-parts', 1.6, {}, 'pitch');
  layer({ id: 'sv-crease', type: 'line', source: 'sv-parts', filter: ['==', ['get', 'part'], 'crease'], minzoom: 17, paint: { 'line-color': CHALK, 'line-width': 1.2 } });

  holder = document.createElement('div'); holder.className = 'marks'; holder.hidden = true;
  map.getCanvasContainer().append(holder);
  map.on('render', () => now && place());
}

/* ---------- Opening and closing ---------- */

// bare: with nothing drawn yet, for the flight down.
// level: the aerial level the survey was drawn on.
export function openSurvey(survey, bare, level) {
  closeSurvey();
  const mid = survey.pitch?.centre ?? survey.centre, flat = plane(mid), ring = survey.boundary?.ring.map(flat.to) ?? null;
  const far = ring ? Math.max(...ring.map(p => Math.hypot(...p))) : 0, radius = ring ? far + Math.max(6, far * 0.07) : WIDE_VIEW * 0.93;
  now = { survey, mid, flat, ring, far, radius, half: Math.max(260, radius * 2), things: throwers(survey.features, flat), relief: false, tilt: false };
  map.getSource('sv-ring').setData(shape('LineString', circle(radius)));
  map.getSource('sv-edge').setData(ring ? shape('LineString', survey.boundary.ring) : EMPTY);
  map.getSource('sv-shade').setCoordinates([[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => flat.from([x * now.half, y * now.half])));
  parts([]);
  seen(layers.filter(id => !['sv-contour', 'sv-hill'].includes(id)), true);
  pins = map.getLayer('pins') && map.getLayoutProperty('pins', 'visibility') !== 'none'; if (pins) seen(['pins', 'pins-touch'], false);
  holder.hidden = false;
  sharpen(level);
  if (bare) draw(0);
  return now;
}

// The levels of the aerial view can be different photographs, a few metres apart, and the survey was drawn on the deepest.
// Smaller tiles make every screen show that one, from a little further out than the landing.
let sharp = '';
// tilted: only round the field, with the ordinary picture under it to the horizon, or the far distance would ask for tiles without end.
let deep = 19;
function sharpen(level = deep, tilted = false) {
  deep = level;
  if (!now.ring) return; // no outline to lie true

  const under = LEVELS.map(l => 'aerial' + l).find(id => map.getLayer(id) && map.getLayoutProperty(id, 'visibility') !== 'none'), zoom = frame().zoom, more = Math.max(1, Math.ceil(level - zoom - 0.1)), from = zoom - 0.6;
  if (!under || more < 2 && under === 'aerial' + level) return;
  sharp = under;
  const box = [225, 45].flatMap(d => now.flat.from(step(d, now.radius * 1.9)));
  map.addSource('sv-aerial', { ...aerialSource(level), tileSize: 512 / 2 ** more, ...(tilted ? { bounds: box } : {}) });
  map.addLayer({ id: 'sv-aerial', type: 'raster', source: 'sv-aerial', minzoom: from }, 'borders');
  if (!tilted) map.setLayerZoomRange(under, 6, from);
}
function blunt() {
  if (!sharp) return;
  map.removeLayer('sv-aerial'); map.removeSource('sv-aerial'); map.setLayerZoomRange(sharp, 6, 24); sharp = '';
}

export function closeSurvey() {
  if (!now) return;
  cancelAnimationFrame(landing); landing = 0; finish = null;
  if (map.getTerrain()) map.setTerrain(null);
  blunt();
  now = null; marks = []; holder.replaceChildren(); holder.hidden = true;
  seen(layers, false); if (pins) seen(['pins', 'pins-touch'], true);
  for (const id of ['parts', 'contour', 'sun', 'ghost', 'ring', 'edge']) map.getSource('sv-' + id).setData(EMPTY);
  light(null);
}

const circle = r => Array.from({ length: 121 }, (_, i) => now.flat.from(step(i * 3, r)));

// Everything made of short lines and small shapes. more: what the open view adds.
export function parts(more) {
  const { survey: { pitch }, flat, radius: r } = now, out = [...more], at = p => flat.from(p);
  for (let d = 0; d < 360; d += 30) out.push(shape('LineString', [at(step(d, r)), at(step(d, r * (d ? d % 90 ? 1.025 : 1.045 : 1.07)))], { part: 'tick' }));
  if (pitch?.within > 10) {
    // The line is known only roughly: a fan as wide as the doubt, and no pitch.
    const w = pitch.within, edge = Math.min(r * 0.96, 160);
    for (const b of [pitch.bearing, pitch.bearing + 180]) out.push(shape('Polygon', [[at([0, 0]), ...Array.from({ length: 13 }, (_, i) => at(step(b - w + i * w / 6, edge))), at([0, 0])]], { part: 'fan' }), shape('LineString', [at([0, 0]), at(step(b, edge))], { part: 'axis' }));
  } else if (pitch) {
    const b = pitch.bearing, half = LONG / 2, side = WIDE / 2, on = (along, across) => at(step(b + 90, across, step(b, along)));
    out.push(shape('Polygon', [[on(half, -side), on(half, side), on(-half, side), on(-half, -side), on(half, -side)]], { part: 'pitch' }));
    for (const s of [1, -1]) {
      out.push(shape('LineString', [on(s * (half - CREASE), -side), on(s * (half - CREASE), side)], { part: 'crease' }));
      out.push(shape('LineString', [on(s * (half + 1), 0), on(s * r, 0)], { part: 'axis' }));
    }
  }
  map.getSource('sv-parts').setData({ type: 'FeatureCollection', features: out });
}

// A line from the pitch to the edge of the field, on the way to a straight or a square boundary.
export const span = deg => shape('LineString', [now.flat.from(step(deg, 13)), now.flat.from(step(deg, reach(now.ring, deg)))], { part: 'span' });

// An arrow down the slope.
export function fall(deg) {
  const l = now.far * 0.42, w = now.far * 0.03, on = (a, c) => now.flat.from(step(deg + 90, c, step(deg, a)));
  return shape('Polygon', [[on(-l, -w * 0.5), on(l * 0.72, -w * 0.5), on(l * 0.72, -w * 1.9), on(l, 0), on(l * 0.72, w * 1.9), on(l * 0.72, w * 0.5), on(-l, w * 0.5), on(-l, -w * 0.5)]], { part: 'fall' });
}

/* ---------- Camera ---------- */

// North up, with a circle of this many metres inside the clear part of the map.
export function frame(metres = now.radius) {
  const box = map.getContainer(), pad = box.clientWidth < 600 ? 33 : 46, [lon, lat] = now.mid, across = Math.min(box.clientWidth, box.clientHeight - 26) - pad * 2;
  return { center: [lon, lat], zoom: Math.min(19, Math.log2(40075016.686 * Math.cos(lat * Math.PI / 180) * across / (2 * metres * 512))), bearing: 0, pitch: 0, padding: { top: 0, right: 0, bottom: 0, left: 0 } };
}

// Safari's engine can leave the old picture standing after a single jump, so the map is drawn once more.
export function jump(camera) { map.jumpTo(camera); requestAnimationFrame(() => { map.triggerRepaint(); setTimeout(() => map.triggerRepaint(), 120); }); }

export function look(camera, duration = 900) {
  map.stop();
  if (calm.matches || !duration) jump(camera); else map.easeTo({ ...camera, duration, essential: true });
}

/* ---------- The landing ---------- */

const drawn = ['sv-ring', 'sv-ring-under', 'sv-edge', 'sv-edge-under'], late = { 'sv-fan': ['fill-opacity', 0.36], 'sv-pitch-fill': ['fill-opacity', 0.55], 'sv-pitch': ['line-opacity', 1], 'sv-pitch-under': ['line-opacity', 0.5], 'sv-axis': ['line-opacity', 0.75], 'sv-axis-under': ['line-opacity', 0.25], 'sv-tick': ['line-opacity', 1], 'sv-tick-under': ['line-opacity', 0.5] };
const share = (t, from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)));
let finish = null;

function draw(t) {
  const part = { 'sv-ring': share(t, 500, 1500), 'sv-edge': share(t, 1200, 2300), 'sv-pitch': share(t, 0, 450), 'sv-axis': share(t, 1200, 1700), 'sv-tick': share(t, 1100, 1600) };
  for (const id of drawn) {
    const p = part[id.replace('-under', '')], c = id.endsWith('-under') ? DARK : CHALK;
    map.setPaintProperty(id, 'line-gradient', p >= 1 ? undefined : p <= 0 ? ['interpolate', ['linear'], ['line-progress'], 0, 'rgba(0,0,0,0)', 1, 'rgba(0,0,0,0)'] : ['step', ['line-progress'], c, p, 'rgba(0,0,0,0)']);
  }
  for (const [id, [key, full]] of Object.entries(late)) map.setPaintProperty(id, key, full * part[id === 'sv-fan' ? 'sv-pitch' : id.replace(/-(under|fill)$/, '')]);
  const spots = marks.filter(m => m.late), ends = part['sv-axis'];
  for (const m of marks) if (!m.late) m.el.style.opacity = ends;
  spots.forEach((m, i) => { const p = share(t, 2200 + i * Math.min(110, 700 / spots.length), 2400 + i * Math.min(110, 700 / spots.length)); m.el.style.opacity = p; m.grown = 0.5 + p / 2; });
}

// The survey draws itself, pitch first. done() is called once, at the end or when a tap skips it.
export function land(done) {
  cancelAnimationFrame(landing);
  const start = performance.now(), mine = now, last = 3100;
  finish = () => { cancelAnimationFrame(landing); landing = 0; finish = null; draw(1e6); for (const m of marks) { m.el.style.opacity = ''; m.grown = 1; } map.triggerRepaint(); done(); };
  if (calm.matches) return finish();
  draw(0);
  const tick = time => {
    if (now !== mine) return;
    const t = time - start;
    if (t >= last) return finish();
    draw(t); landing = requestAnimationFrame(tick);
  };
  landing = requestAnimationFrame(tick);
}
export const skip = () => finish?.();
export const isLanding = () => Boolean(finish);

/* ---------- Light ---------- */

// sun: where it stands. path: its bearings through the day, in order.
export function light(sun, path) {
  if (!now) { for (const id of ['sv-dim', 'sv-warm']) map?.getLayer(id) && map.setPaintProperty(id, 'background-opacity', 0); return; }
  if (path !== undefined) map.getSource('sv-sun').setData(path ? shape('LineString', path.map(b => now.flat.from(step(b, now.radius)))) : EMPTY);
  const low = sun ? share(20 - Math.max(0, sun.lift), 0, 20) : 0;
  map.setPaintProperty('sv-warm', 'background-opacity', low * low * 0.2);
  map.setPaintProperty('sv-dim', 'background-opacity', low * low * 0.27);
  drawShade(shade, now.things, sun, now.half);
  // Hands the new picture to the map once, without redrawing it on every frame.
  const source = map.getSource('sv-shade'); source.play(); source.pause();
  map.triggerRepaint();
}

/* ---------- Another ground's outline ---------- */

// other: a ring in metres round its own pitch, with its pitch line up the page. Pitch is laid on pitch; north on north where either has none.
export function ghost(other) {
  if (!other) { now.ghost = null; map.getSource('sv-ghost').setData(EMPTY); return; }
  const mine = now.survey.pitch, turn = other.pitch && mine ? mine.bearing : other.bearing ?? 0;
  const ring = other.ring.map(([x, y]) => step(turn, y, step(turn + 90, x)));
  now.ghost = ring;
  const line = ring.map(now.flat.from);
  if (String(line[0]) !== String(line.at(-1))) line.push(line[0]);
  map.getSource('sv-ghost').setData(shape('LineString', line));
  return Math.max(...ring.map(p => Math.hypot(...p)));
}

/* ---------- Relief ---------- */

const broadly = file => ({ every: file?.interval ?? 0, level: file?.lines.length === 0, lines: { type: 'FeatureCollection', features: (file?.lines ?? []).map(l => ({ type: 'Feature', properties: { height: l.h, strong: Math.round(l.h / file.interval) % 5 === 0 }, geometry: { type: 'LineString', coordinates: l.coordinates } })) } });
const hills = () => import('./relief.js'); // comes with the first press

// trust: 'fine' where the heights are a laser survey; 'soft' for shading only, where they are filled in between the lines of a map;
// 'coarse' for the few broad lines of broad, a promise of the ground's own relief file.
export async function relief(on, trust, broad) {
  if (!now || now.relief === on) return now?.lines ?? {};
  const mine = now; now.relief = on;
  const { dem, contours } = on ? await hills() : {};
  if (now !== mine || mine.relief !== on) return {};
  if (on && trust !== 'coarse' && !map.getSource('sv-dem')) {
    map.addSource('sv-dem', dem());
    map.addLayer({ id: 'sv-hill', type: 'hillshade', source: 'sv-dem', layout: { visibility: 'none' }, paint: { 'hillshade-exaggeration': 0.55, 'hillshade-shadow-color': '#04100c', 'hillshade-highlight-color': '#fff3d0', 'hillshade-accent-color': '#04100c' } }, 'sv-shade');
    layers.push('sv-hill');
  }
  seen(['sv-hill'].filter(id => map.getLayer(id)), on && trust !== 'coarse'); seen(['sv-contour'], on);
  if (!on || trust === 'soft') return {};
  if (!now.lines) {
    const found = trust === 'coarse' ? broadly(await broad) : await contours(now.mid, now.survey.slope ? null : now.ring);
    mine.lines = found;
    if (now !== mine) return;
    map.getSource('sv-contour').setData(found.lines);
  }
  return mine.lines;
}

// flat: leans the picture and leaves the ground level, where the heights are too coarse to build hills from.
export async function tilt(on, flat) {
  if (!now || now.tilt === on) return;
  const mine = now; now.tilt = on;
  const { dem } = on && !flat ? await hills() : {};
  if (now !== mine || mine.tilt !== on) return;
  blunt(); sharpen(deep, on);
  if (on) {
    if (!flat) { if (!map.getSource('sv-dem3d')) map.addSource('sv-dem3d', dem()); map.setTerrain({ source: 'sv-dem3d', exaggeration: 1 }); }
    look({ center: now.mid, zoom: frame(now.radius * 1.5).zoom, pitch: 60, bearing: 0 }, 1600);
  } else { if (map.getTerrain()) map.setTerrain(null); look(frame(), 900); }
}

/* ---------- Marks: names and buttons that stand on the map ---------- */

// Each: { el, at: [lon, lat], rim: true to wait at the rim when its place is out of sight, late: true to come in last }
export function setMarks(list) {
  marks = list;
  for (const m of marks) { m.grown ??= 1; m.w = m.h = 0; }
  holder.replaceChildren(...marks.map(m => m.el));
  for (const m of marks) { m.w = m.el.offsetWidth; m.h = m.el.offsetHeight; }
  if (now) place();
}

export const metresOf = at => now.flat.to(at);
export const at = (deg, metres) => now.flat.from(step(deg, metres));

function place() {
  const box = map.getContainer(), W = box.clientWidth, H = box.clientHeight, c = map.project(now.mid), edge = { l: 30, r: W - 30, t: 30, b: H - 44 }, rim = [];
  const e = map.project(now.flat.from([now.radius, 0])), wide = Math.hypot(e.x - c.x, e.y - c.y), small = wide < 60 ? 2 : wide < 95 ? 1 : 0;
  if (small !== now.small) { holder.classList.toggle('small', small > 0); holder.classList.toggle('far', small > 1); now.small = small; }
  for (const m of marks) {
    let { x, y } = map.project(m.at);
    m.out = Boolean(m.rim) && (x < edge.l || x > edge.r || y < edge.t || y > edge.b || !Number.isFinite(x + y));
    if (m.out) {
      // Out along the line from the pitch until it meets the rim.
      const far = plane(now.mid).to(m.at), b = (bearing(far) - map.getBearing()) * Math.PI / 180, dx = Math.sin(b), dy = -Math.cos(b);
      const cx = Math.max(edge.l, Math.min(edge.r, c.x)), cy = Math.max(edge.t, Math.min(edge.b, c.y));
      const t = Math.min(dx > 0 ? (edge.r - cx) / dx : dx < 0 ? (edge.l - cx) / dx : Infinity, dy > 0 ? (edge.b - cy) / dy : dy < 0 ? (edge.t - cy) / dy : Infinity);
      x = cx + dx * t; y = cy + dy * t; m.el.style.setProperty('--way', `${b * 180 / Math.PI}deg`); rim.push(m);
    }
    if (m.out !== m.wasOut) { m.el.classList.toggle('out', m.out); m.wasOut = m.out; }
    m.x = x; m.y = y;
  }
  // Discs that would lie on each other step apart.
  const discs = marks.filter(m => m.rim);
  for (let turn = 0; turn < 12; turn++) for (let i = 0; i < discs.length; i++) for (let j = i + 1; j < discs.length; j++) {
    const a = discs[i], b = discs[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), need = a.out || b.out ? 40 : 27;
    // Two at the rim carry their distances with them, and need room for the words.
    if (a.out && b.out) {
      const flat = [a, b].every(m => m.y <= edge.t + 1 || m.y >= edge.b - 1), room = flat ? 66 : 70, gap = flat ? dx : dy;
      if (Math.abs(flat ? dy : dx) < (flat ? 40 : 66) && Math.abs(gap) < room) { const by = (room - Math.abs(gap)) / 2 + 0.1, way = gap < 0 ? -1 : 1; if (flat) { a.x -= way * by; b.x += way * by; } else { a.y -= way * by; b.y += way * by; } for (const m of [a, b]) { m.x = Math.max(edge.l, Math.min(edge.r, m.x)); m.y = Math.max(edge.t, Math.min(edge.b, m.y)); } }
      if (Math.hypot(b.x - a.x, b.y - a.y) >= need) continue;
    }
    if (d >= need) continue;
    const push = (need - d) / 2 + 0.1, ux = d ? dx / d : 1, uy = d ? dy / d : 0;
    a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push;
    for (const m of [a, b]) if (m.out) { m.x = Math.max(edge.l, Math.min(edge.r, m.x)); m.y = Math.max(edge.t, Math.min(edge.b, m.y)); }
  }
  // A distance standing over a disc at the foot of the map needs its place clear.
  for (const a of rim) if (a.y > H - 66) for (const b of discs) if (!b.out && Math.abs(a.x - b.x) < 42 && a.y - b.y < 52) b.y = a.y - 52;
  // Names step aside for the numbered discs and the letters of the compass, and each for those before it: the ends, the lengths, then the times of sunrise and sunset and the name of the other ground.
  const solid = marks.filter(m => !m.rim && !m.dodge && m.w && m.el.offsetParent !== null).map(m => { const [w, h] = m.el.classList.contains('spot') ? [14, 14] : [m.w / 2, m.h / 2]; return [m.x - w, m.y - h, m.x + w, m.y + h]; });
  for (const m of discs) solid.push([m.x - 14, m.y - 14, m.x + 14, m.y + 14], ...m.out ? [m.y > H - 66 ? [m.x - 30, m.y - 36, m.x + 30, m.y - 14] : [m.x - 30, m.y + 14, m.x + 30, m.y + 36]] : []);
  for (const m of marks) if (m.dodge && m.w) {
    const at = (dx, dy) => [m.x + dx - m.w / 2, m.y + dy - m.h / 2, m.x + dx + m.w / 2, m.y + dy + m.h / 2], hit = b => solid.some(s => s[0] < b[2] + 2 && s[2] > b[0] - 2 && s[1] < b[3] + 1 && s[3] > b[1] - 1);
    let put = [0, 0];
    search: for (let far = 0; far <= 60; far += 6) for (const [ux, uy] of far ? [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]] : [[0, 0]]) { const b = at(ux * far, uy * far); if (b[0] < 2 || b[2] > W - 2 || b[1] < 2 || b[3] > H - 2 || hit(b)) continue; put = [ux * far, uy * far]; break search; }
    m.x += put[0]; m.y += put[1]; solid.push(at(0, 0));
  }
  for (const m of rim) m.el.classList.toggle('up', m.y > H - 66);
  for (const m of rim) m.el.style.setProperty('--nudge', `${Math.max(38, Math.min(W - 38, m.x)) - m.x}px`);
  for (const m of marks) m.el.style.transform = `translate(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px) translate(-50%,-50%)${m.grown < 1 ? ` scale(${m.grown.toFixed(2)})` : ''}`;
}

