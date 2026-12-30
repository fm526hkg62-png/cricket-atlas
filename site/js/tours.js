// Tours and their games before, between and after the Tests: wording and lists.
import { TYPES, stopsOf } from './trip.js';
import { brief } from './brief.js';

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
export function link(tours, matches, grounds, tests, internationals) {
  const byId = new Map(tours.map(t => [t.id, t])), ground = new Map(grounds.map(g => [g.id, g]));
  for (const t of tours) {
    t.games = []; t.tests = []; t.internationals = []; t.name = tourName(t); t.year = +t.first_test_date.slice(0, 4);
    t.full = t.later === 'true';
    t.search = plain([`${t.visitor} in ${t.host} ${t.season}`, t.name, t.opponent, t.year].join(' '));
  }
  for (const g of grounds) { g.games = []; g.internationals = []; }
  for (const m of matches) {
    m.tour = byId.get(m.tour_id); m.ground = ground.get(m.ground_id);
    m.tour.games.push(m); m.ground.games.push(m);
  }
  for (const x of [...tours, ...grounds]) x.games.sort(byDate);
  for (const g of grounds) g.internationals.sort(byDate);
  for (const x of internationals) {
    const m = { ...x, tour: byId.get(x.tour_id), ground: ground.get(x.ground_id) };
    m.tour.internationals.push(m); m.ground.internationals.push(m);
  }
  for (const x of tests) byId.get(x.tour_id).tests.push({ ...x, ground: ground.get(x.ground_id) });
}

// The whole phrase wins over loose words, so "Australia in England 2013" does not also bring up "England in Australia".
export function findTours(tours, query, year) {
  const q = plain(query).replace(/\s+/g, ' ').trim(), pool = tours.filter(t => t.year <= year);
  if (!q) return pool;
  const whole = pool.filter(t => t.search.includes(q));
  return whole.length ? whole : pool.filter(t => q.split(' ').every(w => t.search.includes(w)));
}

// Tests have no id of their own in the records.
export const testId = (t, x) => `${t.id}-T${x.no}`;

export const testName = (t, x) => t.full && t.tests.length === 1 ? 'The only Test' : `${NTH[x.no - 1]} Test`;

const el = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
export const pressable = (text, kind, id) => { const b = el('button', text, 'textlink'); b.dataset[kind] = id; return b; };

export function outside(m) {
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

function game(m, where, stop, when = '') {
  const li = el('li'), where_ = el('p');
  if (stop) li.append(el('span', stop.tag, `chip ${stop.kind}`));
  li.append(el('strong', m.team_b ? `${m.team_a} v ${m.team_b}` : m.team_a), el('p', dates(m.start_date, m.end_date)), where_);
  if (stop?.type) li.append(el('p', [TYPES[stop.type].one, m.series].filter(Boolean).join(', ') + '.'));
  if (when) li.append(el('p', `Played ${when}.`));
  li.append(el('p', m.result ? m.result + '.' : 'The result is not on record.'));
  where_.append(where);
  li.append(brief(m.id, m.scorecard_url));
  const last = el('p'); last.append(...outside(m)); li.append(last);
  if (m.note) li.append(el('p', m.note, 'note'));
  return li;
}

// Every warm-up game at one warm-up ground, or every match at a ground used only for internationals, those abandoned without a ball included.
export function groundGames(g) {
  const ul = el('ul'), seen = new Set();
  // Two touring sides that met each other share one game: it is listed once, under the first tour.
  const key = m => m.scorecard_url.replace('/link_to_database/', '/db/') + m.start_date; // Cricinfo has two addresses for one card
  const other = g.type === 'international', games = (other ? [...g.internationals, ...g.games].sort(byDate) : g.games).filter(m => !m.scorecard_url || !seen.has(key(m)) && seen.add(key(m)));
  for (const m of games) ul.append(game(m, pressable(m.tour.name, 'tour', m.tour.id), null, other ? '' : WHEN[m.when]));
  return [el('h3', other ? games.length === 1 ? '1 match' : `${games.length} matches` : plural(games.length, 'warm-up game')), ul, ...(other && games.some(fromCricsheet) ? [cricsheet()] : [])];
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

const fromCricsheet = m => /cricsheet\.org/.test(m.source_url);

// The credit that Cricsheet's licence asks for.
function cricsheet() {
  const p = el('p', 'Some of these internationals come from ', 'note'), link = (text, href) => { const a = el('a', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
  p.append(link('Cricsheet', 'https://cricsheet.org/'), ', used under the ', link('Open Data Commons Attribution Licence', 'https://opendatacommons.org/licenses/by/1-0/'), '.');
  return p;
}

// Every stop of one tour under its headings.
export function tourGames(t) {
  const out = [], heading = { before: 'Before the first Test', between: 'Between the Tests', after: 'After the last Test' };
  let group = '', ol = el('ol');
  // An international has no "when" of its own: it goes by its date among the Tests.
  const last = t.tests.at(-1)?.start_date, when = m => m.when ?? (m.start_date < t.first_test_date ? 'before' : m.start_date > last ? 'after' : 'between');
  for (const x of stopsOf(t)) {
    const place = pressable(`${x.ground.name_current}, ${x.ground.town}`, 'ground', x.ground.id);
    if (x.test) {
      const li = el('li', '', 'test'), p = el('p'); p.append(place);
      li.append(el('span', x.tag, 'chip test'), el('strong', testName(t, x.item)), el('p', dates(x.item.start_date, x.item.end_date)), p);
      if (x.item.result) li.append(el('p', x.item.result + '.'));
      li.append(brief(testId(t, x.item)));
      ol.append(li);
      if (!out.includes(ol)) out.push(ol);
      continue;
    }
    if (when(x.item) !== group) {
      group = when(x.item); ol = el('ol');
      if (t.full) out.push(el('h3', heading[group]));
      out.push(ol);
    }
    ol.append(game(x.item, place, x));
  }
  if (t.internationals.some(m => fromCricsheet(m))) out.push(cricsheet());
  return out;
}
