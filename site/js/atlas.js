import * as maplibregl from '../vendor/maplibre-gl.mjs';
import { loadCSV } from './csv.js';
import { hasAerial, hasPlaces, LEVELS, aerialSource, aerialTiles, aerialCredit, placesSource } from './imagery.js';
import { creditFor, openViewer } from './photo.js';
import { addRouteLayer, clearRoute, dates, drawRoute, findTours, groundGames, link, plain, plural, stopsOf, tourGames, tourSummary } from './tours.js';

const $ = id => document.getElementById(id);
const phone = matchMedia('(max-width:760px)');
const calm = matchMedia('(prefers-reduced-motion:reduce)');

const state = { grounds: [], tours: [], view: 'grounds', type: 'all', query: '', year: 2026, current: null, tour: null };

/* ---------- Earth ---------- */

function startMap() {
  const map = new maplibregl.Map({
    container: 'map',
    style: {
      version: 8,
      projection: { type: 'globe' },
      sources: {
        earth: { type: 'raster', tiles: [new URL('../img/earth/', import.meta.url).href + '{z}/{x}/{y}.jpg'], tileSize: 512, maxzoom: 3, attribution: 'Earth: NASA Blue Marble. Borders: Natural Earth' },
        borders: { type: 'geojson', data: new URL('../data/borders.geojson', import.meta.url).href },
      },
      sky: { 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 0.9, 5, 0.6, 7, 0] },
      layers: [
        { id: 'earth', type: 'raster', source: 'earth' },
        { id: 'borders', type: 'line', source: 'borders', maxzoom: 9, paint: { 'line-color': '#f4efe2', 'line-opacity': 0.45, 'line-width': 0.8 } },
      ],
    },
    center: [70, 12],
    zoom: startZoom(),
    minZoom: 0.4,
    maxZoom: hasAerial ? 19 : 5.5,
    maxPitch: 60,
    attributionControl: { compact: true },
  });
  // The zoom buttons sit clear of the key, which moves when a phone is turned.
  const buttons = new maplibregl.NavigationControl({ visualizePitch: true });
  const seat = () => map.addControl(buttons, phone.matches ? 'top-right' : 'bottom-left');
  phone.addEventListener('change', () => { map.removeControl(buttons); seat(); });
  seat();
  keepFit(map);
  return map;
}

// A page can start hidden, at a size that is not its own yet. Fit the Earth again until the visitor touches anything.
function keepFit(map) {
  const fit = () => map.jumpTo({ zoom: startZoom() });
  map.on('resize', fit);
  for (const e of ['pointerdown', 'wheel', 'keydown']) addEventListener(e, () => map.off('resize', fit), { once: true, passive: true });
}

// Fit the whole Earth to the smaller side of the map.
function startZoom() {
  const w = phone.matches ? innerWidth : innerWidth - 360, h = phone.matches ? innerHeight - 132 : innerHeight;
  return Math.log2(Math.max(200, Math.min(w, h)) * 0.86 * Math.PI / 512);
}

function addLayers(map) {
  if (hasAerial) {
    for (const level of LEVELS) {
      map.addSource('aerial' + level, aerialSource(level));
      map.addLayer({ id: 'aerial' + level, type: 'raster', source: 'aerial' + level, minzoom: 6, layout: { visibility: level === 19 ? 'visible' : 'none' } }, 'borders');
    }
  }
  if (hasPlaces) {
    map.addSource('places', placesSource());
    map.addLayer({ id: 'places', type: 'raster', source: 'places', minzoom: PLACES_FROM, paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], PLACES_FROM, 0, PLACES_FROM + 0.7, 1] } });
    placesButton(map);
  }
  map.addSource('grounds', { type: 'geojson', data: features([]) });
  map.addLayer({
    id: 'pins', type: 'circle', source: 'grounds',
    paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 0, 3.5, 3, 5.5, 8, 9],
      'circle-color': ['match', ['get', 'type'], 'test', '#e0404c', '#f0c869'],
      'circle-stroke-color': ['match', ['get', 'type'], 'test', '#f4efe2', '#3a2c06'],
      'circle-stroke-width': 1.5,
      // Fade out close to the ground so the pin does not cover the pitch.
      'circle-opacity': ['interpolate', ['linear'], ['zoom'], 14, 1, 15.5, 0],
      'circle-stroke-opacity': ['interpolate', ['linear'], ['zoom'], 14, 1, 15.5, 0],
    },
  });
  addRouteLayer(map);
  // An invisible wider ring makes the pins easier to tap.
  map.addLayer({ id: 'pins-touch', type: 'circle', source: 'grounds', paint: { 'circle-radius': 16, 'circle-opacity': 0 } });
}

// Roads and names come in as the visitor zooms, with a button to clear them off the view.
const PLACES_FROM = 5.5;

function placesButton(map) {
  const button = $('places');
  const near = () => { button.hidden = map.getZoom() < PLACES_FROM; };
  button.addEventListener('click', () => {
    const on = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(on));
    map.setLayoutProperty('places', 'visibility', on ? 'visible' : 'none');
  });
  map.on('zoom', near);
  near();
}

function features(list) {
  return {
    type: 'FeatureCollection',
    features: list.filter(g => g.lat !== '' && g.lon !== '').map(g => ({
      type: 'Feature',
      properties: { id: g.id, type: g.type },
      geometry: { type: 'Point', coordinates: [+g.lon, +g.lat] },
    })),
  };
}

// A slow turn until the visitor touches anything.
function idleSpin(map) {
  if (calm.matches) return;
  let on = true, last = performance.now();
  const stop = () => { on = false; };
  for (const e of ['pointerdown', 'wheel', 'keydown']) addEventListener(e, stop, { once: true, passive: true });
  const step = now => {
    if (!on) return;
    const c = map.getCenter();
    c.lng -= Math.min(now - last, 100) * 0.003;
    last = now;
    map.jumpTo({ center: c });
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Names ---------- */

function visible() {
  const words = plain(state.query).split(/\s+/).filter(Boolean);
  return state.grounds.filter(g => (state.type === 'all' || g.type === state.type) && +g.first_year <= state.year && words.every(w => g.search.includes(w)));
}

const group = (list, key) => list.reduce((m, x) => m.set(key(x), [...(m.get(key(x)) ?? []), x]), new Map());

function heading(text, count) {
  const h = document.createElement('h2'), n = document.createElement('span');
  h.textContent = text; n.textContent = count; h.append(n);
  return h;
}

function entry(name, detail, id) {
  const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('small');
  b.textContent = name; s.textContent = detail; b.append(s); b.dataset.id = id;
  li.append(b);
  return li;
}

function remark(text) {
  const p = document.createElement('p'); p.className = 'none'; p.textContent = text;
  return p;
}

function drawTours(list) {
  const byYear = group(list, t => t.year), out = document.createDocumentFragment();
  for (const year of [...byYear.keys()].sort((a, b) => b - a)) {
    const ul = document.createElement('ul');
    for (const t of byYear.get(year).sort((a, b) => b.first_test_date.localeCompare(a.first_test_date))) ul.append(entry(t.name, t.games.length ? plural(t.games.length, 'warm-up game') : 'No warm-up games found', t.id));
    out.append(heading(year, byYear.get(year).length), ul);
  }
  const first = Math.min(...state.tours.map(t => t.year));
  if (!list.length) out.append(remark(state.query ? 'No tour matches that search.' : 'No tours that early yet.'));
  if (first > 1877) out.append(remark(`Tours before ${first} are still being added.`));
  $('list').replaceChildren(out);
  mark();
}

function drawList(list) {
  const byArea = group(list, g => g.team_area);
  const out = document.createDocumentFragment();
  for (const area of [...byArea.keys()].sort((a, b) => a.localeCompare(b))) {
    const items = byArea.get(area).sort((a, b) => a.name_current.localeCompare(b.name_current));
    const ul = document.createElement('ul');
    for (const g of items) ul.append(entry(g.name_current, place(g), g.id));
    out.append(heading(area, items.length), ul);
  }
  if (!list.length) out.append(remark(state.query ? 'No ground matches that search.' : 'No ground on record that early yet.'));
  $('list').replaceChildren(out);
  mark();
}

// Everything that carries the "unverified" flag, with what is in doubt. A game opens the tour it belongs to.
function doubts() {
  const words = plain(state.query).split(/\s+/).filter(Boolean), open = x => x.verified !== 'true';
  const has = (...texts) => { const all = plain(texts.join(' ')); return words.every(w => all.includes(w)); };
  return {
    Grounds: state.grounds.filter(g => open(g) && +g.first_year <= state.year && has(g.search, g.doubt)).sort((a, b) => a.town.localeCompare(b.town)).map(g => [g.name_current.includes(g.town) ? g.name_current : `${g.name_current}, ${g.town}`, g.doubt, g.id, 'ground']),
    Tours: state.tours.filter(t => open(t) && t.year <= state.year && has(t.search, t.doubt)).sort((a, b) => b.year - a.year).map(t => [t.name, t.doubt, t.id, 'tour']),
    'Warm-up games': state.tours.flatMap(t => t.games).filter(m => open(m) && m.tour.year <= state.year && has(m.team_a, m.team_b, m.tour.search, m.ground.search, m.doubt)).sort((a, b) => b.start_date.localeCompare(a.start_date))
      .map(m => [m.team_b ? `${m.team_a} v ${m.team_b}` : m.team_a, `${dates(m.start_date, m.end_date)}, ${m.ground.town}. ${m.doubt}`, m.tour.id, 'tour']),
  };
}

function drawDoubts(all) {
  const out = document.createDocumentFragment();
  for (const [name, list] of Object.entries(all)) {
    if (!list.length) continue;
    const ul = document.createElement('ul');
    for (const [title, detail, id, kind] of list) { const li = entry(title, detail, id); li.firstChild.dataset.kind = kind; ul.append(li); }
    out.append(heading(name, list.length), ul);
  }
  if (!out.childNodes.length) out.append(remark(state.query ? 'No open question matches that search.' : 'No open questions that early.'));
  $('list').replaceChildren(out);
}

const place = g => g.team_area === g.country ? g.town : `${g.town}, ${g.country}`;

function mark() {
  for (const b of $('list').querySelectorAll('button')) b.setAttribute('aria-current', String(b.dataset.id === (state.view === 'tours' ? state.tour : state.current ?? state.tour)?.id));
}

/* ---------- One ground ---------- */

function open(map, g) {
  state.current = g;
  $('cardName').textContent = g.name_current;
  $('cardWhere').textContent = [g.town, g.country].join(', ');
  const placed = g.lat !== '', photo = g.photo_file !== '';
  $('fly').hidden = !placed || !hasAerial;
  $('cardPhoto').hidden = !photo;
  if (photo) {
    const img = $('cardPhoto').firstElementChild;
    img.src = `img/photos/${g.photo_file.replace('.jpg', '-small.jpg')}`;
    img.alt = g.photo_caption || g.name_current;
    $('cardPhoto').setAttribute('aria-label', `Enlarge the photo of ${g.name_current}`);
    $('cardCredit').replaceChildren(creditFor(g));
  }
  const aerial = !photo && placed && hasAerial;
  $('cardAerial').hidden = !aerial;
  $('cardCredit').hidden = !photo && !aerial;
  if (aerial) $('cardCredit').innerHTML = `Imagery: ${aerialCredit}`;
  $('cardNote').textContent = [!placed && 'The position of this ground is still being researched.', !photo && (aerial ? 'No free photo found yet, so this is the view from above.' : 'No free photo found yet.'), g.status && g.status + '.', g.verified !== 'true' && `Unverified: ${g.doubt}`].filter(Boolean).join(' ');
  // A Test ground shows its photo only; a warm-up ground also lists its games.
  $('cardGames').replaceChildren(...(g.type === 'warmup' ? groundGames(g) : []));
  $('cardBack').hidden = !state.tour;
  if (state.tour) $('cardBack').textContent = `Back to ${state.tour.name}`;
  show();
  // Measured only now: a hidden card, or one behind the open list on a phone, has no width.
  $('cardAerial').replaceChildren(...(aerial ? aerialTiles(+g.lat, +g.lon, 17, $('card').clientWidth, $('cardAerial').clientHeight) : []));
  mark();
  if (placed) move(map, { center: [+g.lon, +g.lat], zoom: Math.max(3.2, Math.min(map.getZoom(), 5)), padding: clear(0.8) });
}

function show() {
  low(false);
  $('card').classList.remove('tour');
  $('card').hidden = false;
  $('cardBody').scrollTop = 0;
  panel(false);
}

/* ---------- One tour ---------- */

function openTour(map, t) {
  state.tour = t; state.current = null;
  $('cardName').textContent = t.name;
  $('cardWhere').textContent = tourSummary(t);
  $('cardNote').textContent = t.verified === 'true' ? '' : `Unverified: ${t.doubt}`;
  for (const id of ['cardPhoto', 'cardAerial', 'cardCredit', 'cardBack', 'fly']) $(id).hidden = true;
  $('cardGames').replaceChildren(...tourGames(t));
  show();
  $('card').classList.add('tour');
  mark();
  if (!map.getSource) return;
  onlyStops(map, t);
  const stops = drawRoute(map, t, g => open(map, g)), { clientWidth: wide, clientHeight: high } = map.getContainer();
  // The map credit can grow to 100 pixels once the camera arrives, and lifts the card with it.
  // Long labels such as "1–3, T1" need more room at the left edge and beside the zoom buttons.
  const half = Math.max(0, ...[...document.querySelectorAll('.stop.pin')].map(b => b.offsetWidth)) / 2;
  const free = phone.matches ? { left: Math.max(40, half + 8), right: wide - Math.max(104, half + 62), top: 40, bottom: Math.max(110, high - $('card').offsetHeight - 130) } : { left: 90, right: wide - 400, top: 90, bottom: high - 90 };
  move(map, frame(map, stops, free), 1800);
}

// Finds the camera that puts every stop inside the free part of the map.
// MapLibre's own fit is up to 30 pixels out on a globe, too much for a phone, so this tries a camera, measures and corrects.
function frame(map, stops, free) {
  map.stop();
  const start = { center: map.getCenter(), zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing(), padding: map.getPadding() };
  const flat = { pitch: 0, bearing: 0, padding: { top: 0, left: 0, right: 0, bottom: 0 } };
  const middle = stops.reduce((box, p) => box.extend(p), new maplibregl.LngLatBounds(stops[0], stops[0])).getCenter();
  const { clientWidth, clientHeight } = map.getContainer();
  let view = { ...flat, center: middle, zoom: 3 };
  for (let i = 0; i < 9; i++) {
    map.jumpTo(view);
    const at = stops.map(p => map.project(p)), xs = at.map(p => p.x), ys = at.map(p => p.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const room = Math.min((free.right - free.left) / Math.max(1, x1 - x0), (free.bottom - free.top) / Math.max(1, y1 - y0));
    // Zooming in small steps keeps the aim on the globe when the free part is small.
    const zoom = Math.min(6, map.getZoom() + Math.max(-0.7, Math.min(1.5, Math.log2(room)))), grow = 2 ** (zoom - map.getZoom());
    const aim = [(x0 + x1) / 2 - ((free.left + free.right) / 2 - clientWidth / 2) / grow, (y0 + y1) / 2 - ((free.top + free.bottom) / 2 - clientHeight / 2) / grow];
    view = { ...flat, center: map.unproject(aim), zoom };
  }
  map.jumpTo(start);
  return view;
}

// While a route is drawn, the other pins step aside.
function onlyStops(map, t) {
  const ids = t && stopsOf(t).map(x => x.ground.id);
  for (const layer of ['pins', 'pins-touch']) if (map.getLayer(layer)) map.setFilter(layer, t ? ['in', ['get', 'id'], ['literal', ids]] : null);
}

function closeCard(map) {
  $('card').hidden = true;
  state.current = state.tour = null;
  if (map) { clearRoute(map); onlyStops(map, null); }
  mark();
}

function fly(map, g) {
  const level = Math.min(19, Math.max(17, +g.imagery_max_zoom || 19));
  if (hasAerial) for (const l of LEVELS) map.setLayoutProperty('aerial' + l, 'visibility', l === level ? 'visible' : 'none');
  low(true);
  move(map, { center: [+g.lon, +g.lat], zoom: 16.4, pitch: 0, bearing: 0, padding: clear() }, 5200);
}

// Down at the ground the card shrinks, so the field stays in view.
function low(isLow) {
  $('card').classList.toggle('low', isLow);
  $('fly').textContent = isLow ? 'Back to the globe' : 'Fly down to the ground';
}

// On a phone the card and the sheet cover the bottom of the map, so aim for the middle of what is left.
// The curved globe exaggerates the shift, so it needs a little less.
function clear(share = 1) {
  const covered = phone.matches ? $('map').getBoundingClientRect().bottom - $('card').getBoundingClientRect().top : 0;
  return { top: 0, left: 0, right: 0, bottom: Math.max(0, covered * share) };
}

// The map credit grows to several lines up close; the card on a phone sits just above it.
function roomForCredit() {
  const credit = document.querySelector('.maplibregl-ctrl-attrib');
  if (credit) new ResizeObserver(() => document.documentElement.style.setProperty('--credit', `${credit.offsetHeight}px`)).observe(credit);
}

function move(map, to, duration = 1600) {
  map.stop();
  if (calm.matches) map.jumpTo(to); else map.flyTo({ ...to, duration });
}

function panel(isOpen) {
  $('panel').classList.toggle('open', isOpen);
  $('panelToggle').setAttribute('aria-expanded', String(isOpen || !phone.matches));
}

/* ---------- Start ---------- */

function fail(text) { $('fail').textContent = text; $('fail').hidden = false; }

async function main() {
  let map;
  try { map = startMap(); } catch (e) { console.error(e); fail('This browser cannot draw the 3D Earth. The list of grounds still works.'); }
  try {
    const [grounds, tours, matches, tests] = await Promise.all(['grounds', 'tours', 'matches', 'tests'].map(name => loadCSV(new URL(`../data/${name}.csv`, import.meta.url))));
    state.grounds = grounds.map(g => ({ ...g, search: plain([g.name_current, g.names_historic, g.town, g.country, g.team_area].join(' ')) }));
    state.tours = tours;
    link(tours, matches, state.grounds, tests);
  } catch (e) { console.error(e); $('count').textContent = 'The list of grounds did not load. Reload the page to try again.'; return; }

  const refresh = () => {
    if (state.view === 'tours') {
      const list = findTours(state.tours, state.query, state.year);
      $('count').textContent = plural(list.length, 'tour');
      drawTours(list);
      map?.getSource('grounds')?.setData(features(state.grounds.filter(g => +g.first_year <= state.year || state.tour)));
      return;
    }
    if (state.view === 'questions') {
      const all = doubts();
      $('count').textContent = plural(Object.values(all).flat().length, 'open question');
      drawDoubts(all);
      map?.getSource('grounds')?.setData(features(state.grounds.filter(g => +g.first_year <= state.year || state.tour)));
      return;
    }
    const list = visible();
    $('count').textContent = plural(list.length, 'ground');
    drawList(list);
    map?.getSource('grounds')?.setData(features(list));
  };
  refresh();

  document.querySelector('.views').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.dataset.view === state.view) return;
    state.view = b.dataset.view; state.query = $('q').value = '';
    const words = { grounds: ['Find a ground, town or country', 'Grounds used by'], tours: ['Find a tour, such as India in England 2018', 'Tours up to'], questions: ['Find an open question by ground, town or tour', 'Questions up to'] }[state.view];
    for (const x of b.parentNode.children) x.setAttribute('aria-pressed', String(x === b));
    document.querySelector('.filter').hidden = state.view !== 'grounds';
    $('qLabel').textContent = words[0];
    $('yearLabel').textContent = words[1];
    closeCard(map);
    $('list').scrollTop = 0;
    refresh();
  });
  $('q').addEventListener('input', e => { state.query = e.target.value; refresh(); });
  document.querySelector('.filter').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    state.type = b.dataset.type;
    for (const x of b.parentNode.children) x.setAttribute('aria-pressed', String(x === b));
    refresh();
  });
  $('panelToggle').addEventListener('click', () => phone.matches && panel(!$('panel').classList.contains('open')));
  $('cardClose').addEventListener('click', () => closeCard(map));
  const find = id => state.grounds.find(g => g.id === id), tour = id => state.tours.find(t => t.id === id);
  $('list').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (state.view === 'tours' || b.dataset.kind === 'tour') openTour(map ?? stub, tour(b.dataset.id)); else open(map ?? stub, find(b.dataset.id));
  });
  $('cardGames').addEventListener('click', e => {
    const { ground, tour: id } = e.target.closest('button')?.dataset ?? {};
    if (ground) open(map ?? stub, find(ground));
    if (id) openTour(map ?? stub, tour(id));
  });
  $('cardBack').addEventListener('click', () => state.tour && openTour(map ?? stub, state.tour));
  $('cardAerial').addEventListener('click', () => state.current && map && fly(map, state.current));
  $('cardPhoto').addEventListener('click', () => state.current && openViewer(state.current));
  $('year').addEventListener('input', e => { state.year = +e.target.value; $('yearOut').textContent = e.target.value; refresh(); });
  $('fly').addEventListener('click', () => {
    if (!state.current || !map) return;
    if (!$('card').classList.contains('low')) return fly(map, state.current);
    low(false);
    move(map, { center: [+state.current.lon, +state.current.lat], zoom: 3.2, pitch: 0, bearing: 0, padding: clear(0.8) }, 3200);
  });

  if (!map) return;
  const ready = () => {
    addLayers(map); refresh(); idleSpin(map); roomForCredit();
    map.on('click', 'pins-touch', e => open(map, find(e.features[0].properties.id)));
    map.on('mouseenter', 'pins-touch', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'pins-touch', () => { map.getCanvas().style.cursor = ''; });
  };
  if (map.isStyleLoaded()) ready(); else map.once('load', ready);
  if (new URLSearchParams(location.search).has('test')) window.atlasMap = map;
}

// Stands in for the map when WebGL is missing, so the names still open their cards.
const stub = { getZoom: () => 3, stop() {}, jumpTo() {}, flyTo() {} };

main();
