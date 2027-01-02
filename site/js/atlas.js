import * as maplibregl from '../vendor/maplibre-gl.mjs';
import { loadCSV } from './csv.js';
import { hasAerial, hasPlaces, LEVELS, PLACES_FADE, PLACES_FROM, aerialSource, aerialTiles, aerialCredit, placesSource } from './imagery.js';
import { creditFor, openViewer } from './photo.js';
import { findTours, groundGames, link, plain, plural, tourGames, tourSummary } from './tours.js';
import { addRoute } from './route.js';
import { addFilm, aerialOnly, backToStop, cardGrew, closeFilm, folded, go, hideStop, inTour, openFilm, openStop, pause, touring } from './film.js';
import { loadBriefs } from './brief.js';
import { climateReady, flagList } from './climate.js';
import { drawJourneys } from './journeys.js';
import { addStats, drawStats, layout } from './stats.js';
import { addMenus, clearPicks, fillGrounds, fillTours, pickGrounds, pickTours, picked } from './menus.js';
import { addGround, down, enter, follow as followDown, hasSpots, hasSurvey, leave as leaveGround, prepare, where as whereDown } from './down.js';
import { fingerprint, outline } from './marks.js';
import { addWall, closeWall, drawWall, wall } from './wall.js';
import { amend, opened, record, share } from './address.js';

const $ = id => document.getElementById(id);
const phone = matchMedia('(max-width:760px)');
const stacked = matchMedia('(max-width:900px),(max-height:500px)');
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

let unfit = () => {};
// A page can start hidden, at a size that is not its own yet. Fit the Earth again until the visitor touches anything.
function keepFit(map) {
  const fit = () => map.jumpTo({ zoom: startZoom() });
  map.on('resize', fit);
  unfit = () => map.off('resize', fit);
  for (const e of ['pointerdown', 'wheel', 'keydown']) addEventListener(e, unfit, { once: true, passive: true });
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
    map.addLayer({ id: 'places', type: 'raster', source: 'places', minzoom: PLACES_FROM, paint: { 'raster-opacity': PLACES_FADE } });
    placesButton(map);
  }
  map.addSource('grounds', { type: 'geojson', data: features([]) });
  map.addLayer({
    id: 'pins', type: 'circle', source: 'grounds',
    paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 0, 3.5, 3, 5.5, 8, 9],
      'circle-color': ['match', ['get', 'type'], 'test', '#e0404c', 'international', '#58a6ee', '#f0c869'],
      'circle-stroke-color': ['match', ['get', 'type'], 'test', '#f4efe2', 'international', '#07120e', '#3a2c06'],
      'circle-stroke-width': 1.5,
      // Fade out close to the ground so the pin does not cover the pitch.
      'circle-opacity': ['interpolate', ['linear'], ['zoom'], 14, 1, 15.5, 0],
      'circle-stroke-opacity': ['interpolate', ['linear'], ['zoom'], 14, 1, 15.5, 0],
    },
  });
  // An invisible wider ring makes the pins easier to tap.
  map.addLayer({ id: 'pins-touch', type: 'circle', source: 'grounds', paint: { 'circle-radius': 16, 'circle-opacity': 0 } });
}

// A button clears the roads and names off the view. On a route they start hidden, as the stops carry their own names.
const roads = { globe: true, tour: false };

function placesButton(map) {
  const button = $('places');
  const near = () => { button.hidden = !touring() && map.getZoom() < PLACES_FROM; };
  showRoads = on => {
    button.setAttribute('aria-pressed', String(on));
    map.setLayoutProperty('places', 'visibility', on ? 'visible' : 'none');
    near();
  };
  button.addEventListener('click', () => { const at = touring() ? 'tour' : 'globe'; showRoads(roads[at] = !roads[at]); });
  map.on('zoom', near);
  near();
}

let showRoads = () => {};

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
    if (!on || state.tour || state.current || state.view === 'stats') return;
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

// Why a list is empty, with a way out where the menus had a part in it.
function nothing(kind, early) {
  if (!picked(state.view)) return [remark(state.query ? `No ${kind} matches that search.` : early)];
  const b = document.createElement('button'); b.id = 'unpick'; b.textContent = 'Clear the menus';
  return [remark(`No ${kind} matches all of these choices.`), b];
}

function drawTours(list) {
  const byYear = group(list, t => t.year), out = document.createDocumentFragment();
  for (const year of [...byYear.keys()].sort((a, b) => b - a)) {
    const ul = document.createElement('ul');
    for (const t of byYear.get(year).sort((a, b) => b.first_test_date.localeCompare(a.first_test_date))) ul.append(entry(t.name, t.games.length ? plural(t.games.length, 'warm-up game') : 'No warm-up games found', t.id));
    out.append(heading(year, byYear.get(year).length), ul);
  }
  if (!list.length) out.append(...nothing('tour', 'No tours that early yet.'));
  $('list').replaceChildren(out);
  mark();
}

function drawList(list) {
  const byArea = group(list, g => g.team_area);
  const out = document.createDocumentFragment();
  for (const area of [...byArea.keys()].sort((a, b) => a.localeCompare(b))) {
    const items = byArea.get(area).sort((a, b) => a.name.localeCompare(b.name));
    const ul = document.createElement('ul');
    for (const g of items) ul.append(entry(g.name, place(g), g.id));
    out.append(heading(area, items.length), ul);
  }
  if (!list.length) out.append(...nothing('ground', 'No ground on record that early yet.'));
  $('list').replaceChildren(out);
  mark();
}

const place = g => g.team_area === g.country ? g.town : `${g.town}, ${g.country}`;

// The grid stands in front of the globe until a tour or a ground is opened from it.
let scrolled = [0, 0];
function grid() {
  const on = state.view === 'stats' && !state.tour && !state.current, box = $('stats'), was = document.body.classList.contains('stats');
  if (on === was) return;
  if (was) scrolled = [box.scrollLeft, box.scrollTop];
  document.body.classList.toggle('stats', on);
  if (on) box.scrollTo(...scrolled);
}

function mark() {
  grid();
  document.title = [state.current?.name ?? state.tour?.name, 'Cricket Atlas'].filter(Boolean).join(' – ');
  for (const b of $('list').querySelectorAll('button')) b.setAttribute('aria-current', String(b.dataset.id === (state.view !== 'grounds' ? state.tour : state.current ?? state.tour)?.id));
}

/* ---------- One ground ---------- */

function open(map, g) {
  unfit(); leaveGround(); closeWall();
  if (touring() && !inTour(g)) { leaveTour(map); state.tour = null; }
  state.current = g;
  if (touring()) { pause(); hideStop(); }
  note();
  const today = document.createElement('span'); today.textContent = `(${g.name_today})`;
  $('cardName').replaceChildren(...g.name_original ? [`${g.name_original} `, today] : [g.name]);
  $('cardWhere').textContent = [g.town, g.country].join(', ');
  const placed = g.lat !== '', photo = g.photo_file !== '';
  $('fly').hidden = !placed || !hasAerial;
  $('cardPhoto').hidden = !photo;
  if (photo) {
    const img = $('cardPhoto').firstElementChild;
    img.src = `img/photos/${g.photo_file.replace('.jpg', '-small.jpg')}`;
    img.alt = g.photo_caption || g.name;
    $('cardPhoto').setAttribute('aria-label', `Enlarge the photo of ${g.name}`);
    $('cardCredit').replaceChildren(creditFor(g));
  }
  const aerial = !photo && placed && hasAerial;
  $('cardAerial').hidden = !aerial;
  $('cardCredit').hidden = !photo && !aerial;
  if (aerial) $('cardCredit').innerHTML = `Imagery: ${aerialCredit}`;
  $('cardNote').textContent = [!placed && 'The position of this ground is still being researched.', !photo && (aerial ? 'No free photo found yet, so this is the view from above.' : 'No free photo found yet.'), g.status && g.status + '.', g.note].filter(Boolean).join(' ');
  $('cardPictures').hidden = photo || hasSpots(g.id);
  print(g);
  $('cardPictures').href = picturesUrl(g);
  describe(g);
  // A Test ground shows its photo only; the others also list their games.
  $('cardGames').replaceChildren(...(g.type === 'test' ? [] : groundGames(g)));
  if (hasSurvey(g.id)) climateReady().then(() => state.current === g && flagList($('cardGames'), g), console.error);
  $('cardBack').hidden = !state.tour;
  if (state.tour) $('cardBack').textContent = 'Back to the tour';
  show();
  // Measured only now: a hidden card, or one behind the open list on a phone, has no width.
  $('cardAerial').replaceChildren(...(aerial ? aerialTiles(+g.lat, +g.lon, 17, $('card').clientWidth, $('cardAerial').clientHeight) : []));
  mark();
  if (placed && !touring()) move(map, { center: [+g.lon, +g.lat], zoom: Math.max(3.2, Math.min(map.getZoom(), 5)), padding: clear(0.8) });
}

// The small outline beside the name, and the files of the survey, fetched ahead of the flight down.
function print(g) {
  $('cardPrint').hidden = true;
  if (!hasSurvey(g.id)) return;
  prepare(g.id).then(([survey]) => { const own = outline(survey); if (state.current !== g || !own) return; $('cardPrint').replaceChildren(fingerprint(own)); $('cardPrint').hidden = false; }).catch(console.error);
}

// The setting of a ground, in a few sentences: one small file for each ground, fetched when its card opens. Pale lines hold the place until it comes.
const settings = new Map();
function describe(g) {
  const p = $('cardText'), put = text => { p.textContent = text; p.classList.remove('coming'); p.removeAttribute('aria-busy'); p.hidden = !text; };
  if (typeof settings.get(g.id) === 'string') put(settings.get(g.id));
  else {
    p.textContent = ''; p.hidden = false; p.classList.add('coming'); p.setAttribute('aria-busy', 'true');
    if (!settings.has(g.id)) settings.set(g.id, fetch(new URL(`../data/descriptions/${g.id}.txt`, import.meta.url)).then(r => { if (!r.ok) throw Error(`${r.status} for the text of ${g.id}`); return r.text(); }).then(text => (settings.set(g.id, text), text)));
    settings.get(g.id).catch(e => { console.error(e); settings.delete(g.id); return ''; }).then(text => { if (state.current === g) put(text); });
  }
  // Where there is a survey to see, the way down to it stands above the description.
  if (hasSurvey(g.id)) $('cardText').before($('fly')); else $('cardNote').after($('fly'));
}

// Where the atlas has no photo it may use: a search for pictures of the ground. Names in brackets are left out.
function picturesUrl(g) {
  const words = [g.name_today || g.name_current, g.town, g.country, 'cricket'].join(' ').replace(/\s*\(.*?\)/g, '');
  return `https://www.google.com/search?udm=2&q=${encodeURIComponent(words)}`;
}

function show() {
  low(false);
  $('card').classList.remove('tour');
  $('card').hidden = false;
  $('cardBody').scrollTop = 0;
  panel(false);
}

/* ---------- One tour ---------- */

function openTour(map, t, stop = 0) {
  unfit(); leaveGround(); closeWall();
  state.tour = t; state.current = null;
  note(stop);
  panel(false);
  if (!map.getSource) { listGames(t); mark(); return; }
  pinsAway(map, true);
  openFilm(t, stop);
  showRoads(roads.tour);
  mark();
}

// Every match of the tour with its details: always beside the whole route on a wide screen, on request on a small one.
function listGames(t) {
  state.current = null;
  $('cardName').textContent = 'Every match';
  $('cardWhere').textContent = tourSummary(t);
  $('cardNote').textContent = '';
  $('cardPictures').hidden = true;
  for (const id of ['cardPhoto', 'cardAerial', 'cardCredit', 'cardText', 'cardBack', 'cardPrint', 'fly']) $(id).hidden = true;
  $('cardGames').replaceChildren(...tourGames(t));
  show();
  $('card').classList.add('tour');
}

// A tour has its own numbered pins, so the others step aside.
function pinsAway(map, away) {
  for (const layer of ['pins', 'pins-touch']) map.setLayoutProperty(layer, 'visibility', away ? 'none' : 'visible');
}

// Leaves the flat map for the globe, over the same country.
function leaveTour(map) {
  if (!touring()) return;
  const g = closeFilm();
  map.jumpTo({ center: [+g.lon, +g.lat], zoom: startZoom(), pitch: 0, bearing: 0, padding: clear(0) });
  pinsAway(map, false);
  showRoads(roads.globe);
}

function closeCard(map) {
  leaveGround(); closeWall();
  $('card').hidden = true;
  state.current = state.tour = null;
  if (map) leaveTour(map);
  note();
  mark();
}

/* ---------- The page's address ---------- */

let quiet = false;
const where = (stop = openStop()) => ({ tour: state.tour?.id, stop: state.tour ? stop : 0, ground: state.current?.id, ...whereDown(), shapes: wall(), stats: state.view === 'stats' && !state.tour && !state.current ? layout() : '' });
const note = stop => { if (!quiet) record(where(stop)); };

// Shows what the address says: at the start, and when the browser's back button is used.
function follow(map) {
  const { tour, stop, ground, stats, shapes: sort, ...want } = opened(), t = state.tours.find(x => x.id === tour), g = state.grounds.find(x => x.id === ground);
  quiet = true;
  if (stats) browse('stats', stats); else if (state.view === 'stats' && !t && !g) browse('grounds');
  if (t) { if (t !== state.tour || !g) openTour(map, t, stop); }
  if (g && want.view && hasSurvey(g.id) && map.getSource) { if (down() && state.current === g) followDown(want); else { open(map, g); fly(map, g, want, true); } }
  else if (g) open(map, g); else if (!t) { closeCard(map); if (sort) drawWall(sort); }
  quiet = false;
}

function fly(map, g, want, jump) {
  if (touring()) aerialOnly(true);
  const level = Math.min(19, Math.max(17, +g.imagery_max_zoom || 19));
  if (hasAerial) for (const l of LEVELS) map.setLayoutProperty('aerial' + l, 'visibility', l === level ? 'visible' : 'none');
  if (hasSurvey(g.id)) { showRoads(false); folded(); enter(g, want, jump); note(); return; }
  low(true);
  move(map, { center: [+g.lon, +g.lat], zoom: 16.4, pitch: 0, bearing: 0, padding: clear() }, 5200);
}

// Down at the ground the card shrinks, so the field stays in view.
function low(isLow) {
  $('card').classList.toggle('low', isLow);
  $('fly').textContent = isLow ? (state.tour ? 'Back to the tour' : 'Back to the globe') : 'Fly down to the ground';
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

// Turns the globe to the middle of these grounds.
function turnTo(map, list) {
  const middle = key => list.reduce((sum, g) => sum + +g[key], 0) / list.length;
  move(map, { center: [middle('lon'), middle('lat')], zoom: Math.min(map.getZoom(), 3.2), pitch: 0, bearing: 0, padding: clear(0) });
}

function panel(isOpen) {
  $('panel').classList.toggle('open', isOpen);
  $('panelToggle').setAttribute('aria-expanded', String(isOpen || !phone.matches));
}

/* ---------- Start ---------- */

let refresh = () => {}, browse = () => {};

let hush = 0;
function said(text) {
  $('said').textContent = text; $('said').hidden = false;
  clearTimeout(hush); hush = setTimeout(() => { $('said').hidden = true; }, 2200);
}

function fail(text) { $('fail').textContent = text; $('fail').hidden = false; }

async function main() {
  let map;
  try { map = startMap(); } catch (e) { console.error(e); fail('This browser cannot draw the 3D Earth. The list of grounds still works.'); }
  try {
    const [grounds, tours, matches, tests, internationals] = await Promise.all(['grounds', 'tours', 'matches', 'tests', 'internationals'].map(name => loadCSV(new URL(`../data/${name}.csv`, import.meta.url))));
    // A renamed ground goes by its first name, with today's in brackets.
    for (const g of grounds) g.name = g.name_original ? `${g.name_original} (${g.name_today})` : g.name_current;
    state.grounds = grounds.map(g => ({ ...g, search: plain([g.name, g.name_current, g.names_historic, g.town, g.country, g.team_area].join(' ')) }));
    state.tours = tours;
    link(tours, matches, state.grounds, tests, internationals);
    addStats(tours, () => { refresh(); note(); });
  } catch (e) { console.error(e); $('count').textContent = 'The list of grounds did not load. Reload the page to try again.'; return; }

  $('keyInternational').hidden = !state.grounds.some(g => g.type === 'international');

  refresh = () => {
    if (state.view === 'stats') drawStats(state.year);
    if (state.view !== 'grounds') {
      fillTours(state.tours.filter(t => t.year <= state.year));
      const list = pickTours(findTours(state.tours, state.query, state.year));
      $('count').textContent = plural(list.length, 'tour');
      drawTours(list);
      // The journeys stand above the search until the visitor looks for something else.
      $('journeys').hidden = state.view !== 'tours' || Boolean(state.query) || picked('tours');
      if (!$('journeys').hidden) drawJourneys($('journeys'), state.tours);
      map?.getSource('grounds')?.setData(features(state.grounds.filter(g => +g.first_year <= state.year || state.tour)));
      return;
    }
    $('journeys').hidden = true;
    fillGrounds(state.grounds.filter(g => (state.type === 'all' || g.type === state.type) && +g.first_year <= state.year));
    const list = pickGrounds(visible());
    $('count').textContent = plural(list.length, 'ground');
    drawList(list);
    map?.getSource('grounds')?.setData(features(list));
  };
  refresh();

  const toTop = () => { $('list').scrollTop = $('panelBody').scrollTop = 0; };
  browse = (view, to) => {
    if (view === state.view) { if (to && to !== layout()) drawStats(state.year, to); return; }
    if (to) drawStats(state.year, to);
    state.view = view; state.query = $('q').value = '';
    const words = { grounds: ['Find a ground or town', 'Grounds used by'], tours: ['Find a tour, such as India in England 2018', 'Tours up to'] }[view === 'grounds' ? view : 'tours'];
    for (const x of document.querySelector('.views').children) x.setAttribute('aria-pressed', String(x.dataset.view === view));
    document.querySelector('.filter').hidden = $('wallOpen').hidden = state.view !== 'grounds';
    for (const x of document.querySelectorAll('.find [data-for],.find[data-for]')) x.hidden = x.dataset.for !== view;
    $('qLabel').textContent = words[0];
    $('yearLabel').textContent = words[1];
    toTop();
    refresh();
  };
  document.querySelector('.views').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.dataset.view === state.view && state.view !== 'stats') return;
    browse(b.dataset.view);
    closeCard(map);
  });
  if (opened().tour) browse('tours');
  addMenus((menu, value) => {
    $('list').scrollTop = 0; refresh();
    // The grounds of one country may be on the far side of the Earth.
    if (menu === 'country' && value && map && !touring() && !state.current) turnTo(map, pickGrounds(state.grounds));
  });
  $('q').addEventListener('input', e => { state.query = e.target.value; refresh(); });
  document.querySelector('.filter').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    state.type = b.dataset.type;
    for (const x of b.parentNode.children) x.setAttribute('aria-pressed', String(x === b));
    refresh();
  });
  $('panelToggle').addEventListener('click', () => phone.matches && panel(!$('panel').classList.contains('open')));
  $('cardClose').addEventListener('click', () => {
    if (!touring()) { const g = state.current; closeCard(map); const from = document.querySelector(`#list button[data-id="${g?.id}"]`); return (from && from.offsetParent && getComputedStyle(from).visibility === 'visible' ? from : $('panelToggle')).focus({ preventScroll: true }); }
    if (state.current) return backToTour();
    $('card').hidden = true;
  });
  $('tripClose').addEventListener('click', () => closeCard(map));
  $('gamesOpen').addEventListener('click', () => { pause(); hideStop(); listGames(state.tour); });
  $('share').addEventListener('click', () => share(state.tour.name, where(), said));
  $('wallOpen').addEventListener('click', () => { closeCard(map); panel(false); drawWall('size'); note(); $('wall').focus(); });
  addWall(state.grounds, { close: () => { closeWall(); note(); }, changed: () => note(), open: id => { open(map ?? stub, find(id)); if (map) fly(map, find(id)); } });
  const find = id => state.grounds.find(g => g.id === id), tour = id => state.tours.find(t => t.id === id);
  $('list').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'unpick') { clearPicks(state.view); refresh(); return; }
    if (state.view !== 'grounds' || b.dataset.kind === 'tour') openTour(map ?? stub, tour(b.dataset.id)); else { open(map ?? stub, find(b.dataset.id)); $('card').focus({ preventScroll: true }); }
  });
  $('journeys').addEventListener('click', e => { const b = e.target.closest('button'); if (b) openTour(map ?? stub, tour(b.dataset.id), +b.dataset.stop || 0); });
  $('cardGames').addEventListener('click', e => {
    const { ground, tour: id } = e.target.closest('button')?.dataset ?? {};
    if (ground) open(map ?? stub, find(ground));
    if (id) openTour(map ?? stub, tour(id));
  });
  $('grid').addEventListener('click', e => {
    const { ground, tour: id } = e.target.closest('button')?.dataset ?? {};
    if (ground) { open(map ?? stub, find(ground)); $('card').focus({ preventScroll: true }); }
    if (id) openTour(map ?? stub, tour(id));
  });
  $('cardBack').addEventListener('click', () => map ? backToTour() : openTour(stub, state.tour));
  $('cardAerial').addEventListener('click', () => state.current && map && fly(map, state.current));
  $('cardPhoto').addEventListener('click', () => state.current && openViewer(state.current));
  $('year').addEventListener('input', e => { state.year = +e.target.value; $('yearOut').textContent = e.target.value; refresh(); });
  $('fly').addEventListener('click', () => {
    if (!state.current || !map) return;
    if (!$('card').classList.contains('low')) return fly(map, state.current);
    if (touring()) return backToTour();
    low(false);
    move(map, { center: [+state.current.lon, +state.current.lat], zoom: 3.2, pitch: 0, bearing: 0, padding: clear(0.8) }, 3200);
  });

  function backToTour() {
    leaveGround();
    $('card').hidden = true; low(false);
    state.current = null;
    backToStop();
    note();
  }
  // The film says when it shows the whole tour or a stop.
  const events = {
    whole() { state.current = null; if (stacked.matches) $('card').hidden = true; else listGames(state.tour); if (!quiet) amend(where(0)); },
    ground: id => open(map, find(id)),
    stop(n) { state.current = null; if (!quiet) amend(where(n)); },
  };

  // The survey of a ground says when it is left, shared or changed.
  const survey = {
    leave() {
      const g = state.current;
      showRoads(roads[touring() ? 'tour' : 'globe']);
      if (touring()) return backToTour();
      leaveGround(); low(false); note();
      move(map, { center: [+g.lon, +g.lat], zoom: 3.2, pitch: 0, bearing: 0, padding: clear(0.8) }, 3200);
    },
    failed() { leaveGround(); said('The survey of this ground did not load'); low(true); move(map, { center: [+state.current.lon, +state.current.lat], zoom: 16.4, pitch: 0, bearing: 0, padding: clear() }, 1600); note(); },
    backName: () => touring() ? 'Tour' : 'Globe',
    share: () => share(state.current.name, where(), said),
    changed: push => { if (push) note(); else if (!quiet) amend(where()); },
    pictures: picturesUrl,
  };

  if (!map) { loadBriefs(); follow(stub); return; }
  addEventListener('popstate', () => follow(map));
  const ready = () => {
    setTimeout(() => loadBriefs().then(cardGrew), 1500);
    addLayers(map);
    addRoute(map, i => go(i)); addFilm(map, events); addGround(map, state.grounds, survey);
    refresh(); idleSpin(map); roomForCredit();
    follow(map);
    map.on('click', 'pins-touch', e => open(map, find(e.features[0].properties.id)));
    map.on('mouseenter', 'pins-touch', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'pins-touch', () => { map.getCanvas().style.cursor = ''; });
  };
  if (map.isStyleLoaded()) ready(); else map.once('load', ready);
}

// Stands in for the map when WebGL is missing, so the names still open their cards.
const stub = { getZoom: () => 3, stop() {}, jumpTo() {}, flyTo() {} };

main();
