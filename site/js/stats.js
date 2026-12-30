// The stats grid: every tour with its matches, days, grounds, miles and record, in two layouts.
import { TYPES, tripOf } from './trip.js';
import { dates, plural, pressable, testName } from './tours.js';

const $ = id => document.getElementById(id);
const el = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
const figure = n => Math.round(n).toLocaleString('en-GB');
const sum = (list, f) => list.reduce((n, x) => n + f(x), 0);

const KINDS = { test: 'Tests', international: 'One-day and Twenty20 internationals', 'first-class': 'First-class', other: 'Other matches' };
const EIGHT = { test: 'Tests', odi: 'One-day internationals', t20i: 'Twenty20 internationals', 'first-class': 'Other first-class', 'one-day': 'Other one-day', twenty20: 'Other Twenty20', 'multi-day': 'Multi-day, not first-class', odds: 'Against odds' };
const RESULTS = { won: 'W', lost: 'L', drawn: 'D', tied: 'T', 'no result': 'N' };
const SORTS = { year: 'Year', matches: 'Matches', days: 'Days', miles: 'Miles' };
const COLUMNS = { matches: 'Matches', days: 'Days', grounds: 'Grounds', miles: 'Miles' };
const SHORT = { 'United Arab Emirates': 'UAE' };

const show = { layout: 'tours', host: '', visitor: '', sort: 'year', down: true };
let tours = [], rows = null, shown = [], most = 1, scale = 1;

export const layout = () => show.layout;

export function addStats(all, changed) {
  tours = all;
  const choose = (id, first, names) => $(id).append(new Option(first, ''), ...names.map(n => new Option(n, n)));
  const names = key => [...new Set(tours.map(t => t[key]))].sort((a, b) => a.localeCompare(b));
  choose('statHost', 'All hosts', names('host'));
  choose('statVisitor', 'All visitors', names('visitor'));
  $('statSort').append(...Object.entries(SORTS).map(([k, v]) => new Option(`By ${v.toLowerCase()}`, k)));
  for (const [id, key] of [['statHost', 'host'], ['statVisitor', 'visitor'], ['statSort', 'sort']]) $(id).addEventListener('change', e => { show[key] = e.target.value; if (key === 'sort') show.down = true; changed(); });
  $('statLayout').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { show.layout = b.dataset.layout; changed(); } });
  $('statSave').addEventListener('click', save);
  $('grid').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.sort) { show.down = show.sort === b.dataset.sort ? !show.down : true; show.sort = b.dataset.sort; changed(); }
    if (b.dataset.count) openUnder(b, () => breakdown(rows.get(b.dataset.count)));
    if (b.dataset.cell) openUnder(b, () => cellTours(...b.dataset.cell.split('|')));
    if (b.dataset.type !== undefined) games(b);
  });
  const say = e => { const b = e.target.closest('button'); if (b) $('decadeSays').textContent = b.getAttribute('aria-label'); };
  for (const on of ['pointerover', 'focusin', 'click']) $('decades').addEventListener(on, say);
}

/* ---------- Figures ---------- */

function work(t) {
  const { total, first, last, playing, hasRecord, stops } = tripOf(t);
  return { t, matches: total.matches, days: total.days, grounds: total.grounds, miles: total.miles, types: total.types, record: hasRecord ? total.record : null, playing, first, last, stops };
}

const ORDER = {
  year: (a, b) => a.t.first_test_date.localeCompare(b.t.first_test_date),
  matches: (a, b) => a.matches - b.matches, days: (a, b) => a.days - b.days, grounds: (a, b) => a.grounds - b.grounds, miles: (a, b) => a.miles - b.miles,
};

export function drawStats(year, to = show.layout) {
  rows ??= new Map(tours.map(t => [t.id, work(t)]));
  show.layout = to;
  $('statSort').value = SORTS[show.sort] ? show.sort : 'year';
  const pool = [...rows.values()].filter(r => r.t.year <= year && (!show.host || r.t.host === show.host) && (!show.visitor || r.t.visitor === show.visitor)), way = show.down ? -1 : 1;
  shown = pool.sort((a, b) => way * ORDER[show.sort](a, b) || ORDER.year(b, a));
  most = Math.max(1, ...pool.map(r => r.matches));
  for (const b of $('statLayout').children) b.setAttribute('aria-pressed', String(b.dataset.layout === show.layout));
  const all = sum(shown, r => r.matches);
  $('statTotals').textContent = shown.length ? `${plural(shown.length, 'tour')}, ${figure(all)} ${all === 1 ? 'match' : 'matches'}, ${figure(sum(shown, r => r.miles))} miles` : 'No tour fits that choice.';
  decades();
  $('grid').className = show.layout;
  $('grid').replaceChildren(...(shown.length ? show.layout === 'tours' ? byTour() : byHost() : []));
  $('statSave').disabled = $('statNotes').hidden = !shown.length;
}

/* ---------- Pieces of the grid ---------- */

function sorter(key, text, cls = '') {
  const th = el('th', '', cls), b = el('button', text); th.scope = 'col';
  b.dataset.sort = key; th.append(b);
  if (show.sort === key) th.setAttribute('aria-sort', show.down ? 'descending' : 'ascending');
  return th;
}

function kinds(types) {
  const n = {};
  for (const [k, c] of Object.entries(types)) n[TYPES[k].kind] = (n[TYPES[k].kind] ?? 0) + c;
  return n;
}

function bar(r) {
  const box = el('span', '', 'bar'), n = kinds(r.types);
  box.style.width = `${r.matches / most * 100}%`;
  for (const k of Object.keys(KINDS)) if (n[k]) { const i = el('i', '', k); i.style.flexGrow = n[k]; box.append(i); }
  return box;
}

function recordOf(record) {
  const td = el('td', '', 'record');
  if (!record) { td.append(el('span', 'Not yet counted', 'soft')); return td; }
  for (const [k, letter] of Object.entries(RESULTS)) if (record[k] || k === 'won' || k === 'lost' || k === 'drawn') td.append(el('b', record[k]), el('abbr', letter));
  for (const a of td.querySelectorAll('abbr')) a.title = Object.keys(RESULTS).find(k => RESULTS[k] === a.textContent);
  return td;
}

function row(r) {
  const tr = el('tr'), name = el('th'), count = el('td', '', 'count'), b = el('button');
  name.scope = 'row'; name.append(pressable(r.t.name.replace(/(\d)–(\d)/, '$1\u2060–\u2060$2'), 'tour', r.t.id));
  b.dataset.count = r.t.id; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', `${plural(r.matches, 'match').replace('matchs', 'matches')}, by type`);
  const track = el('span', '', 'track'); track.append(bar(r));
  b.append(el('b', r.matches), track); count.append(b);
  tr.append(name, count, el('td', figure(r.days)), el('td', r.grounds), el('td', figure(r.miles)), recordOf(r.record));
  return tr;
}

function heads(first) {
  const tr = el('tr');
  tr.append(first, ...Object.entries(COLUMNS).map(([k, v]) => sorter(k, v, k)), el('th', 'Record', 'record'));
  tr.lastChild.scope = 'col';
  return tr;
}

const byYear = list => list.reduce((m, r) => m.set(r.t.year, [...(m.get(r.t.year) ?? []), r]), new Map());
const groundsIn = list => new Set(list.flatMap(r => r.stops.map(s => s.ground))).size;
function recordSum(list) {
  const with_ = list.filter(r => r.record);
  return with_.length === list.length ? Object.fromEntries(Object.keys(RESULTS).map(k => [k, sum(with_, r => r.record[k])])) : null;
}

/* ---------- Layout one: a row for each tour ---------- */

function byTour() {
  const head = el('thead'); head.append(heads(sorter('year', 'Tour')));
  if (show.sort !== 'year') { const body = el('tbody'); body.append(...shown.map(row)); return [head, body]; }
  return [head, ...[...byYear(shown)].map(([year, list]) => {
    const body = el('tbody'), tr = el('tr', '', 'year'), th = el('th', year);
    th.scope = 'rowgroup'; th.append(el('span', plural(list.length, 'tour')));
    tr.append(th, el('td', figure(sum(list, r => r.matches)), 'count'), el('td', figure(sum(list, r => r.days))), el('td', groundsIn(list)), el('td', figure(sum(list, r => r.miles))), recordOf(recordSum(list)));
    body.append(tr, ...list.map(row));
    return body;
  })];
}

/* ---------- Layout two: years down, hosts across ---------- */

function byHost() {
  const head = el('thead'), tr = el('tr'), body = el('tbody'), hosts = [...new Set([...shown].sort(ORDER.year).map(r => r.t.host))];
  tr.append(sorter('year', 'Year'), ...hosts.map(h => { const th = el('th', SHORT[h] ?? h); th.scope = 'col'; return th; }), sorter('matches', 'All matches'), sorter('days', 'Days'), sorter('miles', 'Miles'));
  head.append(tr);
  const years = [...byYear(shown)].map(([year, list]) => ({ year, list, matches: sum(list, r => r.matches), days: sum(list, r => r.days), miles: sum(list, r => r.miles) }));
  const key = show.sort in SORTS ? show.sort : 'year', way = show.down ? -1 : 1;
  years.sort((a, b) => way * (a[key] - b[key]) || b.year - a.year);
  const cells = years.map(y => hosts.map(h => y.list.filter(r => r.t.host === h)));
  scale = Math.max(1, ...cells.flat().map(c => sum(c, r => r.matches)));
  for (const [i, y] of years.entries()) {
    const line = el('tr'), th = el('th', y.year); th.scope = 'row';
    line.append(th, ...cells[i].map((list, k) => {
      const td = el('td'); if (!list.length) return td;
      const n = sum(list, r => r.matches), b = el('button');
      b.dataset.cell = `${y.year}|${hosts[k]}`; b.setAttribute('aria-expanded', 'false');
      b.setAttribute('aria-label', `${hosts[k]}, ${y.year}: ${plural(list.length, 'tour')}, ${n} ${n === 1 ? 'match' : 'matches'}`);
      b.style.setProperty('--heat', `${Math.round(8 + 62 * Math.sqrt(n / scale))}%`);
      b.append(el('b', n), el('small', plural(list.length, 'tour'))); td.append(b);
      return td;
    }), el('td', figure(y.matches), 'all'), el('td', figure(y.days)), el('td', figure(y.miles)));
    body.append(line);
  }
  return [head, body];
}

/* ---------- What opens under a row ---------- */

// Opens a panel under the row of the pressed button, or closes it.
function openUnder(b, fill) {
  const tr = b.closest('tr'), was = b.getAttribute('aria-expanded') === 'true', body = tr.parentNode;
  for (const x of body.querySelectorAll(':scope > .under')) if (x.previousSibling === tr) x.remove();
  for (const x of tr.querySelectorAll('[aria-expanded=true]')) x.setAttribute('aria-expanded', 'false');
  if (was) return;
  b.setAttribute('aria-expanded', 'true');
  const under = el('tr', '', 'under'), td = el('td'), box = el('div', '', 'inside');
  td.colSpan = tr.children.length; box.append(...fill()); td.append(box); under.append(td); tr.after(under);
}

function breakdown(r) {
  const list = el('ul', '', 'eight'), all = { ...EIGHT, ...(r.types[''] ? { '': 'Warm-ups, type not yet recorded' } : {}) };
  for (const [k, name] of Object.entries(all)) {
    const li = el('li'), b = el('button'), n = r.types[k] ?? 0;
    b.dataset.type = k; b.dataset.of = r.t.id; b.disabled = !n; b.setAttribute('aria-expanded', 'false');
    b.append(el('i', '', `mark ${TYPES[k].kind}`), el('b', n), ` ${name}`);
    li.append(b); list.append(li);
  }
  const idle = r.days - r.playing;
  return [el('p', `Play on ${figure(r.playing)} of the ${plural(r.days, 'day')}${idle ? `, ${figure(idle)} without a match` : ''}. Choose a type to see its matches.`), list, el('div', '', 'typeGames')];
}

function games(b) {
  const out = b.closest('.inside').querySelector('.typeGames'), was = b.getAttribute('aria-expanded') === 'true', r = rows.get(b.dataset.of);
  for (const x of b.closest('ul').querySelectorAll('button')) x.setAttribute('aria-expanded', 'false');
  if (was) { out.replaceChildren(); return; }
  b.setAttribute('aria-expanded', 'true');
  const ol = el('ol');
  for (const s of r.stops.filter(s => s.type === b.dataset.type)) {
    const x = s.item, li = el('li'), place = el('span'), t = r.t;
    place.append(pressable(s.ground.name_current, 'ground', s.ground.id), s.ground.name_current.includes(s.ground.town.split(',')[0]) ? '' : `, ${s.ground.town}`);
    li.append(el('span', dates(x.start_date, x.end_date), 'when'), el('strong', s.test ? `${testName(t, x)}: ${t.opponent} v ${t.visitor}` : x.team_b ? `${x.team_a} v ${x.team_b}` : x.team_a), place, el('span', x.result || (s.test ? '' : 'The result is not on record')));
    ol.append(li);
  }
  out.replaceChildren(ol);
}

function cellTours(year, host) {
  const table = el('table', '', 'tours'), head = el('thead'), body = el('tbody'), first = el('th', `${host}, ${year}`);
  first.scope = 'col';
  const tr = el('tr');
  tr.append(first, ...[...Object.values(COLUMNS), 'Record'].map(v => { const th = el('th', v); th.scope = 'col'; return th; }));
  head.append(tr); body.append(...shown.filter(r => r.t.year === +year && r.t.host === host).map(row));
  table.append(head, body);
  return [table];
}

/* ---------- How tours shrank ---------- */

function decades() {
  const by = new Map();
  for (const r of shown) { const d = Math.floor(r.t.year / 10) * 10; by.set(d, [...(by.get(d) ?? []), r]); }
  const all = [...by].sort((a, b) => a[0] - b[0]).map(([d, list]) => ({ d, n: list.length, mean: sum(list, r => r.matches) / list.length })), top = Math.max(1, ...all.map(x => x.mean));
  $('statChart').hidden = all.length < 3;
  if (all.length < 3) return;
  const peak = all.reduce((a, b) => b.mean > a.mean ? b : a), last = all.at(-1), first = all[0], words = n => n < 10 ? n.toFixed(1).replace('.0', '') : Math.round(n);
  $('decadeSays').textContent = `From ${words(first.mean)} in the ${first.d}s to ${words(last.mean)} in the ${last.d}s`;
  $('decades').replaceChildren(...all.map(x => {
    const b = el('button'), i = el('i');
    b.setAttribute('aria-label', `${x.d}s: ${words(x.mean)} matches a tour, over ${plural(x.n, 'tour')}`);
    i.style.height = `calc((100% - 20px) * ${(x.mean / top).toFixed(3)})`;
    if (x === peak || x === last || x === first) i.append(el('b', words(x.mean)));
    b.append(i, el('small', String(x.d).slice(2) === '00' || x === first || x === last || x.d % 50 === 20 ? `${x.d}s` : ''));
    return b;
  }));
}

/* ---------- Download ---------- */

// One row for each tour on screen, in the same order.
function save() {
  const day = n => new Date(n * 864e5).toISOString().slice(0, 10), cell = v => /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v;
  const untyped = shown.some(r => r.types['']), titles = ['Tour', 'Visitor', 'Host', 'Opponent', 'Season', 'Year', 'First day', 'Last day', 'Matches', ...Object.values(EIGHT), ...(untyped ? ['Type not yet recorded'] : []), 'Days', 'Days of play', 'Grounds', 'Miles', 'Won', 'Lost', 'Drawn', 'Tied', 'No result'];
  const lines = shown.map(r => [r.t.name, r.t.visitor, r.t.host, r.t.opponent, r.t.season, r.t.year, day(r.first), day(r.last), r.matches, ...[...Object.keys(EIGHT), ...(untyped ? [''] : [])].map(k => r.types[k] ?? 0),
    r.days, r.playing, r.grounds, Math.round(r.miles), ...Object.keys(RESULTS).map(k => r.record ? r.record[k] : '')]);
  // The mark at the start tells Excel that the file is in UTF-8.
  const url = URL.createObjectURL(new Blob(['\ufeff' + [titles, ...lines].map(l => l.map(cell).join(',')).join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' })), a = el('a');
  a.href = url; a.download = 'cricket-atlas-tours.csv'; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
