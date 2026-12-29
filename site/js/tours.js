// Tours and their warm-up games before, between and after the Tests: wording, lists and the route on the globe.
import * as maplibregl from '../vendor/maplibre-gl.mjs';

export const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const THE = new Set(['West Indies', 'United Arab Emirates']);
const the = place => THE.has(place) ? `the ${place}` : place;

export const tourName = t => `${t.visitor} in ${the(t.host)}${t.opponent === t.host ? '' : ` against ${the(t.opponent)}`}, ${t.season.replace('-', '–')}`;
export const plural = (n, one) => `${n} ${n === 1 ? one : one + 's'}`;

const WHEN = { before: 'before the first Test', between: 'between the Tests', after: 'after the last Test' };
const NTH = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function dates(from, to = '') {
  const [y1, m1, d1] = from.split('-').map(Number), last = `${d1} ${MONTHS[m1 - 1]} ${y1}`;
  if (!to || to === from) return last;
  const [y2, m2, d2] = to.split('-').map(Number), end = `${d2} ${MONTHS[m2 - 1]} ${y2}`;
  if (y1 !== y2) return `${last} – ${end}`;
  return m1 === m2 ? `${d1}–${end}` : `${d1} ${MONTHS[m1 - 1]} – ${end}`;
}

const byDate = (a, b) => a.start_date.localeCompare(b.start_date);

// Ties tours, Tests, games and grounds together.
export function link(tours, matches, grounds, tests) {
  const byId = new Map(tours.map(t => [t.id, t])), ground = new Map(grounds.map(g => [g.id, g]));
  for (const t of tours) {
    t.games = []; t.tests = []; t.name = tourName(t); t.year = +t.first_test_date.slice(0, 4);
    t.full = t.later === 'true';
    t.search = plain([`${t.visitor} in ${t.host} ${t.season}`, t.name, t.opponent, t.year].join(' '));
  }
  for (const g of grounds) g.games = [];
  for (const m of matches) {
    m.tour = byId.get(m.tour_id); m.ground = ground.get(m.ground_id);
    m.tour.games.push(m); m.ground.games.push(m);
  }
  for (const x of [...tours, ...grounds]) x.games.sort(byDate);
  for (const x of tests) byId.get(x.tour_id).tests.push({ ...x, ground: ground.get(x.ground_id) });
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
  // Games before 2000 also link to the page that lists the whole tour or season.
  const list = [[/imgci/, 'Cricinfo list of the tour'], [/espncricinfo\.com\/records/, 'Cricinfo list of the season'], [/wikipedia/, 'Wikipedia page of the tour'],
    [/cricketarchive\..*\/(Events|Teams)\//, 'CricketArchive list'], [/pcb\.com\.pk/, 'Pakistan Cricket Board list of the tour'], [/windiescricket/, 'Cricket West Indies list of the tour']].find(x => x[0].test(m.source_url));
  if (m.start_date >= '2000' || !m.scorecard_url || !list) return [a];
  const b = el('a', list[1]);
  b.href = m.source_url; b.target = '_blank'; b.rel = 'noopener';
  return [a, ', ', b];
}

function game(m, where, badge, when = '') {
  const li = el('li'), where_ = el('p');
  if (badge) li.append(el('span', badge, 'stop'));
  li.append(el('strong', m.team_b ? `${m.team_a} v ${m.team_b}` : m.team_a), el('p', dates(m.start_date, m.end_date)), where_);
  if (when) li.append(el('p', `Played ${when}.`));
  li.append(el('p', m.result ? m.result + '.' : 'Result not found.'));
  where_.append(where);
  const last = el('p'); last.append(...outside(m)); li.append(last);
  if (m.verified !== 'true') li.append(el('p', `Unverified: ${m.doubt}`, 'flag'));
  return li;
}

// Every warm-up game at one warm-up ground.
export function groundGames(g) {
  const ul = el('ul'), seen = new Set();
  // Two touring sides that met each other share one game: it is listed once, under the first tour.
  const key = m => m.scorecard_url.replace('/link_to_database/', '/db/') + m.start_date; // Cricinfo has two addresses for one card
  const games = g.games.filter(m => !m.scorecard_url || !seen.has(key(m)) && seen.add(key(m)));
  for (const m of games) ul.append(game(m, pressable(m.tour.name, 'tour', m.tour.id), '', WHEN[m.when]));
  return [el('h3', plural(games.length, 'warm-up game')), ul];
}

// "3 warm-up games: 2 before the first Test on 8 July 1999 and 1 between the Tests."
export function tourSummary(t) {
  const first = ` on ${dates(t.first_test_date)}`, n = t.games.length;
  if (!n) return t.full ? `No warm-up games found. The first Test was${first}.` : `No warm-up games found before the first Test${first}.`;
  const parts = Object.entries(WHEN).map(([k, words]) => [t.games.filter(m => m.when === k).length, words + (k === 'before' ? first : '')]).filter(([c]) => c);
  if (parts.length === 1) return `${plural(n, 'warm-up game')} ${parts[0][1]}.`;
  const said = parts.map(([c, words]) => `${c} ${words}`), tail = said.pop();
  return `${plural(n, 'warm-up game')}: ${said.join(', ')} and ${tail}.`;
}

// Games and Tests in the order they were played. Where only the games before the first Test have been collected, the list ends there.
export function stopsOf(t) {
  const tests = t.full ? t.tests : t.tests.slice(0, 1);
  let n = 0;
  return [...t.games, ...tests].sort((a, b) => byDate(a, b) || (a.no ? 1 : -1)).map(x => ({ item: x, ground: x.ground, test: !!x.no, tag: x.no ? (tests.length > 1 ? `T${x.no}` : 'T') : String(++n) }));
}

// Every stop of one tour under its headings.
export function tourGames(t) {
  const out = [], heading = { before: 'Before the first Test', between: 'Between the Tests', after: 'After the last Test' };
  let group = '', ol = el('ol');
  for (const x of stopsOf(t)) {
    const place = pressable(`${x.ground.name_current}, ${x.ground.town}`, 'ground', x.ground.id);
    if (x.test) {
      const li = el('li', '', 'test'), p = el('p'); p.append(place);
      li.append(el('span', x.tag, 'stop test'), el('strong', t.full && t.tests.length === 1 ? 'The only Test' : `${NTH[x.item.no - 1]} Test`), el('p', dates(x.item.start_date)), p); ol.append(li);
      if (!out.includes(ol)) out.push(ol);
      continue;
    }
    if (x.item.when !== group) {
      group = x.item.when; ol = el('ol');
      if (t.full) out.push(el('h3', heading[group]));
      out.push(ol);
    }
    ol.append(game(x.item, place, x.tag));
  }
  return out;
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
  const stops = stopsOf(t);
  const at = stops.map(s => [+s.ground.lon, +s.ground.lat]);
  map.getSource('route')?.setData(line(at.length > 1 ? at : []));
  const tags = new Map();
  for (const s of stops) tags.set(s.ground, [...(tags.get(s.ground) ?? []), s.tag]);
  for (const [g, list] of tags) {
    const b = el('button', shorten(list), 'stop pin' + (list.some(x => x[0] === 'T') ? ' test' : ''));
    b.setAttribute('aria-label', `${list.map(x => x[0] === 'T' ? (x[1] ? `Test ${x.slice(1)}` : 'First Test') : `Stop ${x}`).join(', ')}: ${g.name_current}`);
    b.addEventListener('click', e => { e.stopPropagation(); open(g); });
    markers.push(new maplibregl.Marker({ element: b, opacityWhenCovered: '0' }).setLngLat([+g.lon, +g.lat]).addTo(map));
  }
  return at;
}

// 1, 2, 3 and T1 become "1–3, T1".
function shorten(list) {
  const out = [];
  for (const x of list) {
    const last = out.at(-1);
    if (last && x[0] !== 'T' && +x === last[1] + 1) last[1] = +x; else out.push(x[0] === 'T' ? [x, x] : [+x, +x]);
  }
  return out.map(([a, b]) => a === b ? a : `${a}–${b}`).join(', ');
}
