// The film of a tour: totals, controls, calendar strip and stop card, and the clock that runs them.
import { TYPES, dateOf, stopOn, tripOf } from './trip.js';
import { closeRoute, ease, look, openRoute, repaint, setBase, show, stopView, wholeView } from './route.js';
import { dates, outside, pressable, testId, testName } from './tours.js';
import { brief } from './brief.js';

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const stacked = matchMedia('(max-width:900px),(max-height:500px)');
const REST = 2500, SHORT = 600, LONG = 1600, LIMIT = 172000; // milliseconds; no film runs past three minutes
const SPEEDS = [1, 2, 4];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const COLOURS = { test: '#e0404c', international: '#58a6ee', 'first-class': '#f0b93f', other: '#f4efe2' };
const TALL = { test: 1, international: 0.8, 'first-class': 0.62, other: 0.42 };

const film = { trip: null, whole: true, at: 0, head: 0, rest: 1, leg: 0, playing: false, speed: 1, follow: true, step: null, restMs: REST, legMs: [] };
let map, told, frame = 0, last = 0, base = 'drawn';

export function addFilm(theMap, events) {
  map = theMap; told = events;
  try { if (localStorage.getItem('atlas-base') === 'satellite') base = 'satellite'; } catch { /* private browsing */ }
  $('play').addEventListener('click', () => film.playing ? pause() : play());
  $('prev').addEventListener('click', () => step(-1));
  $('next').addEventListener('click', () => step(1));
  $('whole').addEventListener('click', wholeTour);
  $('speed').addEventListener('click', () => { film.speed = SPEEDS[(SPEEDS.indexOf(film.speed) + 1) % SPEEDS.length]; sayspeed(); });
  $('base').addEventListener('click', e => { const b = e.target.closest('button'); if (b) chooseBase(b.dataset.base); });
  $('stopBody').addEventListener('click', e => { const b = e.target.closest('[data-ground]'); if (b) told.ground(b.dataset.ground); });
  // A section that the visitor opens is brought into view. One that is only kept open from the last stop leaves the new card at its top.
  $('stopBody').addEventListener('toggle', e => e.target.kept ? e.target.kept = false : requestAnimationFrame(() => {
    sheet(); aim(300);
    if (!e.target.open) return;
    if (stacked.matches) $('stopBody').scrollTop = e.target.offsetTop - $('stopBody').offsetTop; else e.target.scrollIntoView({ block: 'nearest' });
  }), true);
  scrub($('strip'));
  addEventListener('keydown', keys);
  map.on('resize', () => film.trip && aim(0));
  map.on('movestart', e => { if (e.originalEvent) film.follow = false; });
  new ResizeObserver(() => film.trip && drawStrip()).observe($('strip'));
  const sizes = new ResizeObserver(() => film.trip && makeRoom());
  sizes.observe($('trip')); sizes.observe($('dock'));
}

export const touring = () => Boolean(film.trip);
export const openStop = () => film.trip && !film.whole ? film.at + 1 : 0;
export const inTour = g => Boolean(film.trip?.stops.some(s => s.ground === g));

/* ---------- Opening and closing ---------- */

let fade = 0, enter = null;
export function openFilm(t, stop = 0) {
  halt();
  clearTimeout(fade);
  const entering = Boolean(enter);
  const trip = tripOf(t), box = $('map'), fresh = film.trip !== trip;
  Object.assign(film, { trip, whole: true, at: 0, head: 0, rest: 1, leg: 0, follow: true, step: null });
  const longest = Math.max(1, ...trip.legs.map(l => l.miles));
  film.legMs = trip.legs.map(l => l.miles ? SHORT + (LONG - SHORT) * Math.sqrt(l.miles / longest) : 250);
  film.restMs = Math.min(REST, (LIMIT - film.legMs.reduce((a, b) => a + b, 0)) / trip.stops.length);
  document.body.classList.add('touring');
  $('trip').hidden = $('dock').hidden = $('base').hidden = $('straight').hidden = false;
  $('tripName').textContent = t.name; $('tripName').classList.toggle('long', t.name.length > 40);
  $('dock').classList.toggle('single', trip.stops.length < 2);
  drawTotals(); totals(); sayspeed(); chooseBase(base, false);
  makeRoom();
  drawStrip();
  folded();
  enter = () => {
    clearTimeout(fade); enter = null;
    openRoute(trip, free);
    map.resize();
    if (stop) { film.whole = false; arrive(Math.min(stop, trip.stops.length) - 1, true); aim(0); } else { wholeState(); aim(0); }
    box.classList.remove('turning');
  };
  if (!fresh && !entering) { if (stop) go(stop - 1); else wholeTour(); return; }
  // The globe fades out and the flat map fades in, already in its place.
  if (calm.matches) enter(); else { box.classList.add('turning'); fade = setTimeout(() => enter?.(), 220); }
}

export function closeFilm() {
  if (!film.trip) return;
  halt(); clearTimeout(fade); enter = null; down = false;
  const { ground } = film.trip.stops[0];
  film.trip = null;
  document.body.classList.remove('touring');
  for (const id of ['trip', 'dock', 'base', 'straight', 'stopCard']) $(id).hidden = true;
  $('map').classList.remove('turning');
  setBase('satellite');
  closeRoute();
  map.resize();
  return ground;
}

// The long map credit folds away behind its own button; "Powered by Esri" stays in view beside it.
function folded() {
  const credit = document.querySelector('.maplibregl-ctrl-attrib');
  credit?.classList.remove('maplibregl-compact-show'); credit?.removeAttribute('open');
}

function chooseBase(to, keep = true) {
  base = to;
  for (const b of $('base').children) b.setAttribute('aria-pressed', String(b.dataset.base === base));
  setBase(base); $('esri').hidden = base === 'drawn';
  if (keep) try { localStorage.setItem('atlas-base', base); } catch { /* private browsing */ }
}

// Down at a ground only the aerial view will do; the visitor's own choice of map comes back afterwards.
let down = false;
export function aerialOnly(on) {
  if (on === down) return;
  down = on; film.follow = !on;
  setBase(on ? 'satellite' : base); $('esri').hidden = !on && base === 'drawn';
}

// The header and the controls take their own room on a small screen, and the map gets what is left.
function makeRoom() {
  const root = document.documentElement.style;
  root.setProperty('--trip', `${$('trip').offsetHeight}px`);
  root.setProperty('--dock', `${$('dock').offsetHeight}px`);
}

// On a phone held sideways the stop card stands beside the map, not over its foot.
const beside = card => card.width < $('map').clientWidth * 0.7;

// The part of the map that no card, control or note covers, in map pixels. Pins need a margin inside it.
function free(names = false) {
  const m = $('map').getBoundingClientRect(), edge = { left: m.left, right: m.right, top: m.top, bottom: m.bottom };
  const cover = id => { const e = $(id); return e.hidden || !e.offsetWidth ? null : e.getBoundingClientRect(); };
  const card = cover('stopCard') ?? cover('card'), dock = cover('dock'), key = cover('key'), trip = cover('trip'), note = cover('straight');
  if (stacked.matches) {
    if (card && cover('stopCard')) { if (beside(card)) edge.right = Math.min(edge.right, card.left); else edge.bottom = Math.min(edge.bottom, card.top); }
    if (note && !cover('stopCard')) edge.bottom = Math.min(edge.bottom, note.top);
  } else {
    if (card) edge.right = Math.min(edge.right, card.left);
    if (dock) edge.bottom = Math.min(edge.bottom, (note ?? dock).top);
    if (trip) edge.top = Math.max(edge.top, trip.bottom);
  }
  const pad = names ? [4, 4, 4, 4] : stacked.matches ? [34, 44, 28, 26] : [70, 80, 30, 34];
  // On a small screen the map switch stands on the map itself, and pins and names keep off it.
  const lid = stacked.matches && key && [key.left - m.left - 3, key.top - m.top - 3, key.right - m.left + 3, key.bottom - m.top + 3];
  return { lid, left: edge.left - m.left + pad[0], right: edge.right - m.left - pad[1], top: edge.top - m.top + pad[2], bottom: edge.bottom - m.top - pad[3] };
}

const aim = (duration, i = film.at) => film.follow && !enter && look(film.whole ? wholeView() : stopView(i), duration);

/* ---------- Moving through the tour ---------- */

function halt() { cancelAnimationFrame(frame); frame = 0; film.playing = false; }

function wholeState() {
  film.whole = true; film.at = 0; film.head = 0; film.rest = 1; film.leg = 0; film.step = null; film.follow = true;
  $('stopCard').hidden = true;
  show({ head: null, at: 0 });
  controls(); totals(); told.whole();
}

function wholeTour() {
  enter?.();
  halt(); aerialOnly(false);
  wholeState(); aim(500);
}

export function pause() { halt(); if (film.trip) { settle(); controls(); } }

// Ends a step that is still being drawn.
function settle() { if (film.step) { film.step = null; film.head = film.at; show({ head: film.at, at: film.at }); } }

// Puts the camera back on the film after a visit to a ground.
function resume() { film.follow = true; aerialOnly(false); aim(700); }

function play() {
  enter?.();
  aerialOnly(false); settle();
  if (film.whole || film.at === film.trip.stops.length - 1) arrive(0); else if ($('stopCard').hidden) card();
  film.playing = true; film.follow = true; last = performance.now();
  controls(); aim(film.head > film.at ? 0 : 600);
  if (!frame) frame = requestAnimationFrame(tick);
}

// Stands at stop i: the card opens and the totals take the game in.
function arrive(i, done = false) {
  film.at = i; film.head = i; film.leg = 0; film.rest = done ? 1 : 0; film.whole = false;
  card(); show({ head: i, at: i }, true);
  controls(); totals();
  told.stop(i + 1);
}

// Goes straight to stop i. A neighbouring stop is reached by drawing the leg between.
export function go(i) {
  enter?.();
  i = Math.max(0, Math.min(film.trip.stops.length - 1, i));
  halt(); aerialOnly(false);
  const from = film.whole ? 0 : film.head, near = i === Math.floor(from) + 1 && !calm.matches;
  film.follow = true;
  arrive(i, true);
  aim(500);
  if (near) { film.step = { from, to: i, t: 0 }; film.head = from; show({ head: from, at: i }); last = performance.now(); frame = requestAnimationFrame(tick); }
}

const step = by => { if (film.trip.stops.length > 1) go(film.at + by + (by < 0 && film.head > film.at ? 1 : 0)); };

function tick(now) {
  frame = 0;
  if (!film.trip) return;
  const dt = Math.min(250, Math.max(0, now - last)) * film.speed; last = now;
  if (film.step) {
    const s = film.step; s.t = Math.min(1, s.t + dt / film.speed / 450);
    film.head = s.from + (s.to - s.from) * ease(s.t);
    if (s.t === 1) film.step = null;
    show({ head: film.head, at: film.at });
  } else if (film.playing) {
    if (!film.leg) {
      film.rest += dt / film.restMs;
      if (film.rest >= 1) {
        film.rest = 1;
        if (film.at === film.trip.stops.length - 1) { film.playing = false; controls(); }
        else if (calm.matches) { arrive(film.at + 1); aim(0); }
        else { film.leg = 1e-6; aim(film.legMs[film.at] / film.speed, film.at + 1); }
      }
    } else {
      film.leg += dt / film.legMs[film.at];
      if (film.leg >= 1) arrive(film.at + 1);
      else { film.head = film.at + ease(film.leg); show({ head: film.head, at: film.at }); }
    }
  }
  totals();
  if (film.playing || film.step) frame = requestAnimationFrame(tick);
}

/* ---------- Totals ---------- */

const RESULTS = { won: ['W', 'Won'], lost: ['L', 'Lost'], drawn: ['D', 'Drawn'], tied: ['T', 'Tied'], 'no result': ['N', 'No result'] };
let figures = {}, written = {};

function drawTotals() {
  const { total, hasRecord } = film.trip, dl = $('totals'), ul = $('types');
  figures = {}; written = {};
  const cell = (name, key) => { const box = document.createElement('div'), dt = figures['name ' + key] = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = name; dd.append(figures[key] = document.createElement('span')); box.append(dd, dt); return box; };
  dl.replaceChildren(cell('days', 'days'), cell('matches', 'matches'), cell('grounds', 'grounds'), cell('miles', 'miles'));
  if (hasRecord) for (const r of ['won', 'lost', 'drawn', 'tied', 'no result']) if (total.record[r] || !['tied', 'no result'].includes(r)) dl.append(cell(r, r));
  dl.classList.toggle('many', dl.children.length > 8 || Boolean(total.record['no result']));
  ul.replaceChildren(...Object.keys(TYPES).filter(k => total.types[k]).map(k => {
    const li = document.createElement('li'), mark = document.createElement('i'), n = figures['type ' + k] = document.createElement('b');
    mark.className = `mark ${TYPES[k].kind}`;
    li.append(mark, n, ' ', figures['name ' + k] = document.createElement('span'));
    return li;
  }));
  $('gamesOpen').textContent = `All ${film.trip.stops.length} ${film.trip.stops.length === 1 ? 'match' : 'matches'}`;
}

const write = (key, value) => { if (written[key] !== value) { written[key] = value; figures[key].textContent = value.toLocaleString('en-GB'); } };

// What the totals and the calendar say at this moment of the film.
function totals() {
  const { trip } = film, now = film.whole ? trip.total : trip.totals[film.at];
  let { days, miles } = now, day = film.whole ? null : trip.stops[film.at].end;
  if (!film.whole) {
    const s = trip.stops[film.at], before = film.at ? trip.totals[film.at - 1].days : 1, seen = calm.matches ? 1 : Math.min(1, film.rest * film.restMs / 1000);
    if (film.rest < 1 && film.head <= film.at) { day = Math.round(s.start + (s.end - s.start) * seen); days = Math.max(before, day - trip.first + 1); }
    if (film.head > film.at) {
      const part = film.head - film.at, next = trip.stops[film.at + 1];
      day = Math.round(s.end + (next.start - s.end) * part); days = Math.max(now.days, day - trip.first + 1);
      miles += trip.legs[film.at].miles * part;
    }
  }
  for (const [k, one, n] of [['days', 'day', days], ['matches', 'match', now.matches], ['grounds', 'ground', now.grounds], ['miles', 'mile', Math.round(miles)]]) { write(k, n); write('name ' + k, n === 1 ? one : k); }
  for (const [r, n] of Object.entries(now.record)) if (figures[r]) write(r, n);
  for (const k of Object.keys(trip.total.types)) { const n = now.types[k] ?? 0; write('type ' + k, n); write('name ' + k, n === 1 ? TYPES[k].single ?? TYPES[k].many : TYPES[k].many); }
  playhead(day);
}

/* ---------- Controls ---------- */

const ICONS = { play: 'M7 4.5v15l13-7.5z', pause: 'M6 4.5h4.5v15H6zM13.5 4.5H18v15h-4.5z' };

function controls() {
  const end = !film.whole && film.at === film.trip.stops.length - 1;
  $('play').setAttribute('aria-label', film.playing ? 'Pause' : 'Play the tour');
  $('play').querySelector('path').setAttribute('d', film.playing ? ICONS.pause : ICONS.play);
  $('prev').disabled = !film.whole && film.at === 0 || film.whole;
  $('next').disabled = end;
  $('whole').setAttribute('aria-pressed', String(film.whole));
  $('stopCard').setAttribute('aria-live', film.playing ? 'off' : 'polite');
}

function sayspeed() {
  $('speed').textContent = `${film.speed}×`;
  $('speed').setAttribute('aria-label', `Speed ${film.speed} times. Press to change`);
}

function keys(e) {
  if (!film.trip || e.altKey || e.ctrlKey || e.metaKey || $('viewer').open) return;
  if (e.target.closest?.('input,select,textarea,#panel')) return;
  const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (by) { e.preventDefault(); step(by); return; }
  if (e.key !== ' ' || film.trip.stops.length < 2) return;
  if (e.target.closest?.('a,button') && !e.target.closest('#dock,.pins')) return;
  e.preventDefault();
  if (!e.repeat) film.playing ? pause() : play();
}
// Space already plays or pauses; without this a focused control would also be pressed as the key comes up.
addEventListener('keyup', e => { if (e.key === ' ' && film.trip && e.target.closest?.('#dock button')) e.preventDefault(); });

/* ---------- Calendar strip ---------- */

let shownDay, room = { w: 0, h: 0 };

function drawStrip() {
  const c = $('strip').querySelector('canvas'), w = $('strip').clientWidth, h = $('strip').clientHeight, sharp = Math.min(3, devicePixelRatio || 1);
  if (!w) return;
  room = { w, h };
  c.width = Math.round(w * sharp); c.height = Math.round(h * sharp);
  shownDay = undefined;
  if (film.trip) playhead(film.whole ? null : film.trip.stops[film.at].end);
}

function playhead(day) {
  if (day === shownDay || !room.w) return;
  shownDay = day;
  const { days, first, last: end, stops } = film.trip, strip = $('strip'), g = strip.querySelector('canvas').getContext('2d'), sharp = Math.min(3, devicePixelRatio || 1);
  const { w, h } = room, one = w / days.length, tall = h - 18, gap = one > 4 ? 1.5 : one > 2.2 ? 0.8 : 0;
  g.setTransform(sharp, 0, 0, sharp, 0, 0); g.clearRect(0, 0, w, h);
  days.forEach((kind, i) => {
    const past = day === null || first + i <= day;
    g.globalAlpha = past ? 1 : 0.38;
    g.fillStyle = kind ? COLOURS[kind] : '#587063';
    const high = kind ? Math.max(4, TALL[kind] * (tall - 2)) : 2;
    g.fillRect(i * one + gap / 2, tall - high, Math.max(0.7, one - gap), high);
  });
  g.globalAlpha = 1; g.fillStyle = '#b9c7bb'; g.font = '12px Archivo, system-ui, sans-serif'; g.textBaseline = 'alphabetic';
  let clear = 0;
  for (let i = 0; i < days.length; i++) {
    const [y, m, d] = dateOf(first + i).split('-');
    if (i && d !== '01') continue;
    const text = MONTHS[m - 1] + (!i || m === '01' ? ` ${y}` : ''), wide = g.measureText(text).width, x = i * one;
    if (i) { g.fillRect(x, tall, 1, 5); }
    if (x < clear || x + wide + 3 > w || !i && nextMonth(first) * one < wide + 6) continue;
    g.fillText(text, x + (i ? 3 : 0), h - 2); clear = x + wide + 10;
  }
  const mark = $('stripHead');
  mark.hidden = day === null;
  if (day !== null) mark.style.transform = `translateX(${Math.min(w - 3, (day - first + 0.5) * one - 1.5)}px)`;
  const at = film.whole ? null : stops[film.at];
  strip.setAttribute('aria-valuemin', 1); strip.setAttribute('aria-valuemax', end - first + 1); strip.setAttribute('aria-valuenow', day === null ? 1 : day - first + 1);
  strip.setAttribute('aria-valuetext', at ? `${dates(dateOf(day))}, stop ${film.at + 1} of ${stops.length}` : 'Whole tour');
}

// Days until the first of the next month: a first label squeezed against it is left out.
function nextMonth(day) { let i = 1; while (dateOf(day + i).slice(8) !== '01') i++; return i; }

function scrub(strip) {
  let held = false;
  const to = e => {
    const r = strip.getBoundingClientRect(), { first, days } = film.trip, i = Math.max(0, Math.min(days.length - 1, Math.floor((e.clientX - r.left) / r.width * days.length)));
    const n = stopOn(film.trip, first + i);
    $('stripDate').textContent = dates(dateOf(first + i));
    $('stripDate').hidden = false;
    $('stripDate').style.left = `${Math.max(52, Math.min(r.width - 52, e.clientX - r.left))}px`;
    if (film.whole || n !== film.at || film.playing) go(n);
  };
  strip.addEventListener('pointerdown', e => { if (e.button) return; held = true; strip.setPointerCapture(e.pointerId); to(e); });
  strip.addEventListener('pointermove', e => held && to(e));
  for (const t of ['pointerup', 'pointercancel']) strip.addEventListener(t, () => { held = false; $('stripDate').hidden = true; });
}

/* ---------- Stop card ---------- */

function card() {
  const { trip, at } = film, s = trip.stops[at], x = s.item, t = trip.tour, out = $('stopBody');
  const el = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
  const kind = el('p', '', 'stopKind'), mark = el('span', s.tag, `chip ${s.kind}`);
  kind.append(mark, `Stop ${at + 1} of ${trip.stops.length}, ${s.test ? 'Test match' : TYPES[s.type].one.toLowerCase().replace('twenty20', 'Twenty20')}${s.type && !s.test && s.kind !== 'international' ? ' match' : ''}`);
  const sides = s.test ? `${t.opponent} v ${t.visitor}` : x.team_b ? `${x.team_a} v ${x.team_b}` : x.team_a;
  const words = el('div', '', 'stopWords'), when = el('p', [s.test ? testName(t, x) : x.series, dates(x.start_date, x.end_date)].filter(Boolean).join(', '));
  words.append(kind, el('h2', sides), when);
  const result = el('p', '', 'stopResult'), badge = RESULTS[x.outcome];
  if (badge) { const b = el('b', badge[0], `badge ${x.outcome.replace(' ', '-')}`); b.setAttribute('aria-label', `${badge[1]}.`); b.setAttribute('role', 'img'); result.append(b); }
  result.append(el('span', x.result || (s.test ? '' : 'The result is not on record')));
  if (result.textContent) words.append(result);
  const g = s.ground, where = el('p', '', 'stopGround');
  where.append(pressable(g.name, 'ground', g.id), g.name.includes(g.town.split(',')[0]) ? '' : `, ${g.town}`);
  words.append(where);
  out.replaceChildren(words);
  if (g.photo_file) {
    const b = pressable('', 'ground', g.id), img = new Image();
    img.src = `img/photos/${g.photo_file.replace('.jpg', '-small.jpg')}`; img.alt = '';
    b.className = 'stopPhoto'; b.setAttribute('aria-label', `${g.name}, ${g.town}`); b.append(img); out.append(b);
  }
  if (x.scorecard_url || x.source_url) {
    const more = el('p', '', 'stopMore'), [a] = outside(x);
    a.title = a.textContent; a.textContent = a.textContent.split(' (')[0];
    more.append(a); out.append(more);
  }
  if (x.note) out.append(el('p', x.note, 'note'));
  out.append(brief(s.test ? testId(t, x) : x.id, x.scorecard_url, true));
  $('card').hidden = true;
  $('stopCard').hidden = false;
  $('stopBody').scrollTop = 0;
  sheet();
}

// How much of the map's foot the card takes on a small screen.
function sheet() {
  if (stacked.matches) document.documentElement.style.setProperty('--sheet', `${beside($('stopCard').getBoundingClientRect()) ? 0 : $('stopCard').offsetHeight}px`);
}

// Scores that load while a card is open make it taller.
export function cardGrew() { if (film.trip && !$('stopCard').hidden) { sheet(); if (!film.playing) aim(300); } }

// The ground card takes the stop card's place, and gives it back.
export const hideStop = () => { $('stopCard').hidden = true; };
export function backToStop() { if (film.whole) { wholeState(); resume(); } else { card(); controls(); show({ head: film.head, at: film.at }); resume(); repaint(); told.stop(film.at + 1); } }
