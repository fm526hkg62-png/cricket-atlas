// Tours and the warm-up games played before their first Test: wording, lists and the route on the globe.
import * as maplibregl from '../vendor/maplibre-gl.mjs';

export const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const THE = new Set(['West Indies', 'United Arab Emirates']);
const the = place => THE.has(place) ? `the ${place}` : place;

export const tourName = t => `${t.visitor} in ${the(t.host)}${t.opponent === t.host ? '' : ` against ${the(t.opponent)}`}, ${t.season.replace('-', '–')}`;
export const plural = (n, one) => `${n} ${n === 1 ? one : one + 's'}`;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function dates(from, to = '') {
  const [y1, m1, d1] = from.split('-').map(Number), last = `${d1} ${MONTHS[m1 - 1]} ${y1}`;
  if (!to || to === from) return last;
  const [y2, m2, d2] = to.split('-').map(Number), end = `${d2} ${MONTHS[m2 - 1]} ${y2}`;
  if (y1 !== y2) return `${last} – ${end}`;
  return m1 === m2 ? `${d1}–${end}` : `${d1} ${MONTHS[m1 - 1]} – ${end}`;
}

// Ties tours, games and grounds together.
export function link(tours, matches, grounds) {
  const byId = new Map(tours.map(t => [t.id, t])), ground = new Map(grounds.map(g => [g.id, g]));
  for (const t of tours) {
    t.games = []; t.name = tourName(t); t.year = +t.first_test_date.slice(0, 4);
    t.firstTest = ground.get(t.first_test_ground_id);
    t.search = plain([`${t.visitor} in ${t.host} ${t.season}`, t.name, t.opponent, t.year].join(' '));
  }
  for (const g of grounds) g.games = [];
  for (const m of matches) {
    m.tour = byId.get(m.tour_id); m.ground = ground.get(m.ground_id);
    m.tour.games.push(m); m.ground.games.push(m);
  }
  const byDate = (a, b) => a.start_date.localeCompare(b.start_date);
  for (const x of [...tours, ...grounds]) x.games.sort(byDate);
}

// The whole phrase wins over loose words, so "Australia in England 2013" does not also bring up "England in Australia".
export function findTours(tours, query, year) {
  const q = plain(query).replace(/\s+/g, ' ').trim(), pool = tours.filter(t => t.year <= year);
  if (!q) return pool;
  const whole = pool.filter(t => t.search.includes(q));
  return whole.length ? whole : pool.filter(t => q.split(' ').every(w => t.search.includes(w)));
}

const el = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
const pressable = (text, kind, id) => { const b = el('button', text, 'textlink'); b.dataset[kind] = id; return b; };

function outside(m) {
  const url = m.scorecard_url || m.source_url;
  const a = el('a', (m.scorecard_url ? 'Scorecard' : 'Source') + (/cricketarchive\./.test(url) ? ' (may need a subscription)' : ''));
  a.href = url; a.target = '_blank'; a.rel = 'noopener';
  return a;
}

function game(m, where, badge) {
  const li = el('li'), where_ = el('p');
  if (badge) li.append(el('span', badge, 'stop'));
  li.append(el('strong', m.team_b ? `${m.team_a} v ${m.team_b}` : m.team_a), el('p', dates(m.start_date, m.end_date)), where_, el('p', m.result ? m.result + '.' : 'Result not found.'));
  where_.append(where);
  const last = el('p'); last.append(outside(m)); li.append(last);
  if (m.verified !== 'true') li.append(el('p', `Unverified: ${m.doubt}`, 'flag'));
  return li;
}

// Every warm-up game at one warm-up ground.
export function groundGames(g) {
  const ul = el('ul');
  for (const m of g.games) ul.append(game(m, pressable(m.tour.name, 'tour', m.tour.id)));
  return [el('h3', plural(g.games.length, 'warm-up game')), ul];
}

// Every stop of one tour, ending at the first Test.
export function tourGames(t) {
  const ol = el('ol');
  t.games.forEach((m, i) => ol.append(game(m, pressable(`${m.ground.name_current}, ${m.ground.town}`, 'ground', m.ground.id), String(i + 1))));
  const li = el('li'), p = el('p');
  li.append(el('span', 'T', 'stop test'), el('strong', 'First Test'), el('p', dates(t.first_test_date)), p);
  if (t.firstTest) p.append(pressable(`${t.firstTest.name_current}, ${t.firstTest.town}`, 'ground', t.firstTest.id));
  ol.append(li);
  return [ol];
}

/* ---------- Route ---------- */

let markers = [];

export function addRouteLayer(map) {
  map.addSource('route', { type: 'geojson', data: line([]) });
  map.addLayer({ id: 'route', type: 'line', source: 'route', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#f0c869', 'line-width': 2.5 } }, 'pins');
}

const line = coordinates => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } });

export function clearRoute(map) {
  for (const m of markers) m.remove();
  markers = [];
  map.getSource('route')?.setData(line([]));
}

// Draws the stops in order and returns where they are.
export function drawRoute(map, t, open) {
  clearRoute(map);
  const stops = t.games.map((m, i) => ({ ground: m.ground, tag: String(i + 1) }));
  if (t.firstTest) stops.push({ ground: t.firstTest, tag: 'T' });
  const at = stops.map(s => [+s.ground.lon, +s.ground.lat]);
  map.getSource('route')?.setData(line(at.length > 1 ? at : []));
  const tags = new Map();
  for (const s of stops) tags.set(s.ground, [...(tags.get(s.ground) ?? []), s.tag]);
  for (const [g, list] of tags) {
    const b = el('button', shorten(list), 'stop pin' + (list.at(-1) === 'T' ? ' test' : ''));
    b.setAttribute('aria-label', `${list.map(x => x === 'T' ? 'First Test' : `Stop ${x}`).join(', ')}: ${g.name_current}`);
    b.addEventListener('click', e => { e.stopPropagation(); open(g); });
    markers.push(new maplibregl.Marker({ element: b, opacityWhenCovered: '0' }).setLngLat([+g.lon, +g.lat]).addTo(map));
  }
  return at;
}

// 1, 2, 3 and T become "1–3, T".
function shorten(list) {
  const out = [];
  for (const x of list) {
    const last = out.at(-1);
    if (last && x !== 'T' && +x === last[1] + 1) last[1] = +x; else out.push(x === 'T' ? ['T', 'T'] : [+x, +x]);
  }
  return out.map(([a, b]) => a === b ? a : `${a}–${b}`).join(', ');
}
