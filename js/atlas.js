import * as maplibregl from '../vendor/maplibre-gl.mjs';
import { loadCSV } from './csv.js';
import { hasAerial, hasPlaces, LEVELS, aerialSource, aerialTiles, aerialCredit, placesSource } from './imagery.js';
import { creditFor, openViewer } from './photo.js';

const $ = id => document.getElementById(id);
const phone = matchMedia('(max-width:760px)');
const calm = matchMedia('(prefers-reduced-motion:reduce)');

const state = { grounds: [], type: 'all', query: '', year: 2026, current: null };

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
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), phone.matches ? 'top-right' : 'bottom-left');
  return map;
}

// Fit the whole Earth to the smaller side of the map.
function startZoom() {
  const w = phone.matches ? innerWidth : innerWidth - 360, h = phone.matches ? innerHeight - 132 : innerHeight;
  return Math.log2(Math.min(w, h) * 0.86 * Math.PI / 512);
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

const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function visible() {
  const words = plain(state.query).split(/\s+/).filter(Boolean);
  return state.grounds.filter(g => (state.type === 'all' || g.type === state.type) && +g.first_year <= state.year && words.every(w => g.search.includes(w)));
}

function drawList(list) {
  const byArea = Map.groupBy ? Map.groupBy(list, g => g.team_area) : list.reduce((m, g) => m.set(g.team_area, [...(m.get(g.team_area) ?? []), g]), new Map());
  const out = document.createDocumentFragment();
  for (const area of [...byArea.keys()].sort((a, b) => a.localeCompare(b))) {
    const items = byArea.get(area).sort((a, b) => a.name_current.localeCompare(b.name_current));
    const h = document.createElement('h2'), n = document.createElement('span'), ul = document.createElement('ul');
    h.textContent = area; n.textContent = items.length; h.append(n);
    for (const g of items) {
      const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('small');
      b.textContent = g.name_current; s.textContent = place(g); b.append(s);
      b.dataset.id = g.id;
      li.append(b); ul.append(li);
    }
    out.append(h, ul);
  }
  if (!list.length) {
    const p = document.createElement('p'); p.className = 'none';
    p.textContent = state.type === 'warmup' && !state.query ? 'Warm-up grounds arrive with the first tours.' : 'No ground matches that search.';
    out.append(p);
  }
  $('list').replaceChildren(out);
  mark();
}

const place = g => g.team_area === g.country ? g.town : `${g.town}, ${g.country}`;

function mark() {
  for (const b of $('list').querySelectorAll('button')) b.setAttribute('aria-current', String(b.dataset.id === state.current?.id));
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
  low(false);
  $('card').hidden = false;
  panel(false);
  // Measured only now: a hidden card, or one behind the open list on a phone, has no width.
  $('cardAerial').replaceChildren(...(aerial ? aerialTiles(+g.lat, +g.lon, 17, $('card').clientWidth, $('cardAerial').clientHeight) : []));
  mark();
  if (placed) move(map, { center: [+g.lon, +g.lat], zoom: Math.max(3.2, Math.min(map.getZoom(), 5)), padding: clear(0.8) });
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
  const covered = phone.matches ? innerHeight - $('card').getBoundingClientRect().top : 0;
  return { top: 0, left: 0, right: 0, bottom: Math.max(0, covered * share) };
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
    state.grounds = (await loadCSV(new URL('../data/grounds.csv', import.meta.url))).map(g => ({ ...g, search: plain([g.name_current, g.names_historic, g.town, g.country, g.team_area].join(' ')) }));
  } catch (e) { console.error(e); $('count').textContent = 'The list of grounds did not load. Reload the page to try again.'; return; }

  const refresh = () => {
    const list = visible();
    $('count').textContent = `${list.length} ${list.length === 1 ? 'ground' : 'grounds'}`;
    drawList(list);
    map?.getSource('grounds')?.setData(features(list));
  };
  refresh();

  $('q').addEventListener('input', e => { state.query = e.target.value; refresh(); });
  document.querySelector('.filter').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    state.type = b.dataset.type;
    for (const x of b.parentNode.children) x.setAttribute('aria-pressed', String(x === b));
    refresh();
  });
  $('panelToggle').addEventListener('click', () => phone.matches && panel(!$('panel').classList.contains('open')));
  $('cardClose').addEventListener('click', () => { $('card').hidden = true; state.current = null; mark(); });
  const find = id => state.grounds.find(g => g.id === id);
  $('list').addEventListener('click', e => { const b = e.target.closest('button'); if (b) open(map ?? stub, find(b.dataset.id)); });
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
    addLayers(map); refresh(); idleSpin(map);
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
