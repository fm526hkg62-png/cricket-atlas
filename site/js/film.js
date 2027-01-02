// The film of a tour: totals, controls, calendar strip and stop card, and the clock that runs them.
import { TYPES, dateOf, stopOn, tripOf } from './trip.js';
import { closeRoute, ease, look, openRoute, repaint, setBase, setTrip, show, stopView, wholeView } from './route.js';
import { dates, outside, pressable, testId, testName } from './tours.js';
import { brief } from './brief.js';
import { button, el as make, sources } from './dom.js';
import { climateReady, creditHeights, flagged, jumps, lastGames, spaceborne, FLAG } from './climate.js';
import { MODES, legWords, signOf, travelled, travels, voyage } from './travel.js';
import { addProfile, closeProfile, openProfile, profileHead } from './profile.js';

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const stacked = matchMedia('(max-width:900px),(max-height:500px)');
const REST = 2500, SHORT = 600, LONG = 1600, LIMIT = 172000; // milliseconds; no film runs past three minutes
const SPEEDS = [1, 2, 4];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const COLOURS = { test: '#e0404c', international: '#58a6ee', 'first-class': '#f0b93f', other: '#f4efe2' };
const TALL = { test: 1, international: 0.8, 'first-class': 0.62, other: 0.42 };

const film = { trip: null, whole: true, at: 0, head: 0, rest: 1, leg: 0, playing: false, speed: 1, follow: true, step: null, restMs: REST, legMs: [], sail: null };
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
  addProfile(i => { if (film.whole || film.sail || i !== film.at || film.playing) go(i); });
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
  const trip = t.travelled ?? tripOf(t), box = $('map'), fresh = film.trip?.tour !== t, awaited = travels(t) && !t.travelled;
  endSail();
  Object.assign(film, { trip, whole: true, at: 0, head: 0, rest: 1, leg: 0, follow: true, step: null });
  pace();
  document.body.classList.add('touring');
  $('trip').hidden = $('dock').hidden = $('base').hidden = $('straight').hidden = false;
  $('tripName').textContent = t.name; $('tripName').classList.toggle('long', t.name.length > 40);
  $('dock').classList.toggle('single', trip.stops.length < 2);
  drawTotals(); totals(); sayspeed(); chooseBase(base, false); legend();
  makeRoom();
  drawStrip(); openProfile(trip); climateReady().then(() => film.trip?.tour === trip.tour && creditHeights(map, trip.stops.some(x => spaceborne(x.ground))), console.error);
  folded();
  enter = () => {
    clearTimeout(fade); enter = null;
    const sailed = Boolean(film.sail); endSail();
    openRoute(film.trip, free);
    map.resize();
    if (stop || sailed) { film.whole = false; arrive(Math.max(1, Math.min(stop, trip.stops.length)) - 1, true); aim(0); } else { wholeState(); aim(0); }
    box.classList.remove('turning');
  };
  if (!fresh && !entering) { if (stop) go(stop - 1); else wholeTour(); return; }
  // The globe fades out and the flat map fades in, already in its place.
  if (calm.matches && !awaited) opens(stop); else { box.classList.add('turning'); fade = setTimeout(() => !awaited && opens(stop), 220); }
  // A tour whose journey is on file waits for it, but not for long.
  if (awaited) {
    const late = setTimeout(() => film.trip === trip && opens(stop), 4000);
    travelled(t).then(full => {
      if (film.trip !== trip) return;
      film.trip = full; pace(); drawTotals(); totals(); legend(); openProfile(full); drawStrip(); setTrip(full); makeRoom();
      if (!enter) { show({ head: film.whole ? null : film.head, at: film.at }); if (!film.whole && !$('stopCard').hidden) card(); }
    }, console.error).finally(() => { clearTimeout(late); if (film.trip?.tour === t) setTimeout(() => film.trip?.tour === t && opens(stop), calm.matches ? 0 : 120); });
  }
}

// Onto the flat map, or out with the ship first where the passage is on record and the tour is opened from its start.
function opens(stop) { if (!enter) return; if (!stop && film.trip.out && !film.sail) setSail('out'); else if (!film.sail) enter(); }

// The time each leg and each stop takes.
function pace() {
  const { legs, stops } = film.trip, longest = Math.max(1, ...legs.map(l => l.miles)), all = LIMIT - (film.trip.home ? SAIL : 0);
  film.legMs = legs.map(l => l.miles ? SHORT + (LONG - SHORT) * Math.sqrt(l.miles / longest) * (l.run ? 1.5 : 1) : 250);
  film.restMs = Math.min(REST, (all - film.legMs.reduce((a, b) => a + b, 0)) / stops.length);
}

// The key to the lines, and the chips that replay the voyages. With a journey on file the note gives the miles both ways, since the Stats page counts straight lines for every tour.
function legend() {
  const { byPath, legs, out, home } = film.trip, used = new Set(legs.flatMap(l => l.run?.map(r => r.mode) ?? []));
  // The way is usual for the time, but a road on the map is not of the time. A line of two points is a short hop drawn straight, along no road.
  const roads = legs.some(l => l.basis === 'usual' && l.run?.some(r => r.mode === 'road' && r.points.length > 2));
  const miles = n => Math.round(n).toLocaleString('en-GB');
  $('straight').firstElementChild.textContent = byPath ? `In all, ${miles(film.trip.total.miles)} miles by the routes drawn (${miles(film.trip.crow)} in straight lines).${roads ? ' Roads are drawn along today’s main roads.' : ''}` : 'Legs and miles are straight lines, not the journeys taken.';
  $('straight').classList.toggle('both', Boolean(byPath)); $('modes').hidden = !byPath;
  $('modes').replaceChildren(...Object.keys(MODES).filter(m => used.has(m)).map(m => { const i = make('span', '', `mode ${m}`); i.innerHTML = `${signOf(m)}<i></i>`; i.append(MODES[m].name); return i; }),
    ...[out, home].filter(Boolean).map(v => button(v === out ? 'Voyage out' : 'Voyage home', 'sailchip', () => sailAgain(v === out ? 'out' : 'home'))));
}

export function closeFilm() {
  if (!film.trip) return;
  halt(); clearTimeout(fade); enter = null; down = false; endSail(); closeProfile(); creditHeights(map, false); titled(null);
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
export function folded() {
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
    if (card && cover('stopCard')) { if (beside(card)) edge.right = Math.min(edge.right, card.left); else edge.bottom = Math.min(edge.bottom, card.top, card.bottom - ahead); }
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

// While a leg is drawn the camera already makes room for the card of the stop it leads to: its height, measured out of sight.
let ahead = 0;
function tall(at) {
  if (!stacked.matches || $('stopCard').hidden) return 0;
  const c = $('stopCard').cloneNode(false), body = $('stopBody').cloneNode(false);
  c.style.visibility = 'hidden'; c.removeAttribute('aria-live'); body.append(...pieces(at)); c.append(body); $('stopCard').after(c);
  const h = c.offsetHeight; c.remove();
  return h;
}

// Is the stop on show hidden by a card that has grown?
function covered() {
  if (!stacked.matches || !film.follow || film.whole || film.sail || enter) return false;
  const { lon, lat } = film.trip.stops[film.at].ground, p = map.project([+lon, +lat]), f = free();
  return p.y > f.bottom + 12 || p.x > f.right + 12;
}

const aim = (duration, i = film.at) => film.follow && !enter && !film.sail && look(film.whole ? wholeView() : stopView(i), duration);

/* ---------- Moving through the tour ---------- */

function halt() { cancelAnimationFrame(frame); frame = 0; film.playing = false; }

function wholeState() {
  film.whole = true; film.at = 0; film.head = 0; film.rest = 1; film.leg = 0; film.step = null; film.follow = true;
  $('stopCard').hidden = true; titled(null);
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
  if (film.sail) { sailOn(); return; }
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
  controls(); totals(); chapter(i);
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

const step = by => { if (film.sail) { if (film.sail.way === 'out' ? by > 0 : by < 0) go(film.sail.way === 'out' ? 0 : film.trip.stops.length - 1); return; } if (film.trip.stops.length > 1) go(film.at + by + (by < 0 && film.head > film.at ? 1 : 0)); };

function tick(now) {
  frame = 0;
  if (!film.trip) return;
  const dt = Math.min(250, Math.max(0, now - last)) * film.speed; last = now;
  if (film.sail) { sailing(dt); if (film.playing) frame = requestAnimationFrame(tick); return; }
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
        if (film.at === film.trip.stops.length - 1) { film.playing = false; controls(); if (film.trip.home) { setSail('home'); return; } }
        else if (calm.matches) { arrive(film.at + 1); aim(0); }
        else { film.leg = 1e-6; ahead = tall(film.at + 1); aim(film.legMs[film.at] / film.speed, film.at + 1); ahead = 0; }
      }
    } else {
      film.leg += dt / film.legMs[film.at];
      if (film.leg >= 1) { arrive(film.at + 1); if (covered()) aim(300); }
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
  const { trip } = film, all = film.whole || film.sail, now = all ? trip.total : trip.totals[film.at];
  let { days, miles } = now, day = all ? null : trip.stops[film.at].end;
  if (!all) {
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
  playhead(day); profileHead(film.whole || film.sail ? null : film.head);
}

/* ---------- Controls ---------- */

const ICONS = { play: 'M7 4.5v15l13-7.5z', pause: 'M6 4.5h4.5v15H6zM13.5 4.5H18v15h-4.5z' };

function controls() {
  const end = !film.whole && film.at === film.trip.stops.length - 1;
  $('play').setAttribute('aria-label', film.playing ? 'Pause' : 'Play the tour');
  $('play').querySelector('path').setAttribute('d', film.playing ? ICONS.pause : ICONS.play);
  $('prev').disabled = film.sail ? film.sail.way === 'out' : !film.whole && film.at === 0 || film.whole;
  $('next').disabled = film.sail ? film.sail.way === 'home' : end;
  $('whole').setAttribute('aria-pressed', String(film.whole && !film.sail));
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
  g.globalAlpha = 1;
  // A gold mark where each chapter begins.
  for (const c of film.trip.chapters ?? []) { const x = Math.max(4, (stops[c.at].start - first) * one); g.fillStyle = '#f0c869'; g.fillRect(x - 0.75, 0, 1.5, tall); g.beginPath(); g.moveTo(x - 4.5, 0); g.lineTo(x + 4.5, 0); g.lineTo(x, 6); g.fill(); }
  g.fillStyle = '#b9c7bb'; g.font = '12px Archivo, system-ui, sans-serif'; g.textBaseline = 'alphabetic';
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
  $('stopBody').replaceChildren(...pieces(film.at));
  $('card').hidden = true;
  $('stopCard').hidden = false;
  $('stopBody').scrollTop = 0;
  sheet();
}

// Everything that stands on the card of a stop.
function pieces(at) {
  const { trip } = film, s = trip.stops[at], x = s.item, t = trip.tour, out = [];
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
  out.push(words);
  if (g.photo_file) {
    const b = pressable('', 'ground', g.id), img = new Image();
    img.src = `img/photos/${g.photo_file.replace('.jpg', '-small.jpg')}`; img.alt = '';
    b.className = 'stopPhoto'; b.setAttribute('aria-label', `${g.name}, ${g.town}`); b.append(img); out.push(b);
  }
  if (x.scorecard_url || x.source_url) {
    const more = el('p', '', 'stopMore'), [a] = outside(x);
    a.title = a.textContent; a.textContent = a.textContent.split(' (')[0];
    more.append(a); out.push(more);
  }
  out.push(journeyed(at));
  if (!s.test && lastGames(t).has(x.id)) kind.insertAdjacentHTML('beforeend', FLAG);
  if (x.note) out.push(el('p', x.note, 'note'));
  out.push(brief(s.test ? testId(t, x) : x.id, x.scorecard_url, true));
  return out;
}

// What the journey adds to a stop: the chapter it opens, how the side came here, what changed on the way, and the flag of the last game before a Test.
function journeyed(at) {
  const { trip } = film, box = make('div', '', 'journeyed'), here = trip.stops[at];
  const fill = () => {
    const out = [];
    const tell = c => { const p = make('p', '', 'chapterText'), links = sources(c.sources); p.append(make('b', c.name), ` ${c.text} `); if (links.length) { const small = make('small', 'On record, '); small.append(...links, '.'); p.append(small); } out.push(p); };
    for (const c of [!at && trip.cameBy, trip.chapters?.find(x => x.at === at)]) if (c && c.text) tell(c);
    if (at) {
      const words = legWords(trip, at - 1), jump = jumps(trip.tour, trip.stops[at - 1], here), line = words ?? (jump.length ? make('p', '', 'legWords') : null);
      if (jump.length) line.append(make('span', `${words ? '' : 'Since the last stop: '}${words ? jump[0][0].toUpperCase() + jump[0].slice(1) : jump[0]}${jump.slice(1).map(j => `, ${j}`).join('')}.`, 'jump'));
      if (line) out.push(line);
    }
    const x = !here.test && lastGames(trip.tour).get(here.item.id);
    if (x) out.push(flagged(trip.tour, here.item, x));
    if (at === trip.stops.length - 1 && trip.wentBy) tell(trip.wentBy);
    box.replaceChildren(...out); box.hidden = !out.length;
  };
  fill();
  climateReady().then(() => { if (box.isConnected) { const before = box.offsetHeight; fill(); if (box.offsetHeight !== before) cardGrew(); } }, console.error);
  return box;
}

/* ---------- Chapters ---------- */

let gone = 0;
function chapter(i) { const c = !film.whole && film.trip.chapters?.find(x => x.at === i); if (c) titled(c.name); }
function titled(name) {
  clearTimeout(gone); $('chapter').hidden = !name; $('chapter').textContent = name ?? '';
  if (name) gone = setTimeout(() => { $('chapter').hidden = true; }, 2800 / Math.sqrt(film.speed));
}

/* ---------- The voyage ---------- */

const SAIL = 11000, MOOR = 1700; // milliseconds under way, and at the quay before the view changes

// The padding that keeps the ship clear of the card and the controls.
function sea() { const f = free(), m = $('map'); return { left: Math.max(0, f.left - 60), right: Math.max(0, m.clientWidth - f.right - 60), top: Math.max(0, f.top - 20), bottom: Math.max(0, m.clientHeight - f.bottom - 20) }; }

function setSail(way) {
  const box = $('map');
  halt(); film.step = null; film.whole = false; film.at = way === 'out' ? 0 : film.trip.stops.length - 1; film.head = film.at; film.rest = 1; film.leg = 0;
  film.sail = { way, t: calm.matches ? 1 : 0, moored: 0 };
  // Any way on from here lands on the flat map.
  const start = () => {
    if (!film.sail) return;
    if (!enter) { closeRoute(); enter = land; }
    document.body.classList.add('sailing'); voyageCard(); voyage.addVoyage(map); voyage.openVoyage(film.trip[way], sea); voyage.voyageAt(film.sail.t);
    box.classList.remove('turning'); controls(); totals();
    if (!calm.matches) { film.playing = true; last = performance.now(); controls(); frame = requestAnimationFrame(tick); }
  };
  if (calm.matches || enter) start(); else { box.classList.add('turning'); fade = setTimeout(start, 220); }
}

function endSail() { if (!film.sail) return; film.sail = null; document.body.classList.remove('sailing'); voyage.closeVoyage(); titled(null); }

// The flat map again, after a voyage.
function land() {
  clearTimeout(fade); enter = null;
  endSail(); openRoute(film.trip, free); map.resize();
  $('map').classList.remove('turning');
}

function sailAgain(way) { pause(); aerialOnly(false); if (film.sail) { film.sail.t = 0; film.sail.moored = 0; } setSail(way); }

function sailing(dt) {
  const s = film.sail;
  if (s.t < 1) { s.t = Math.min(1, s.t + dt / SAIL); voyage.voyageAt(ease(s.t) * 0.35 + s.t * 0.65); return; }
  s.moored += dt / MOOR;
  if (s.moored < 1) return;
  if (s.way === 'home') { film.playing = false; controls(); return; }
  film.playing = false; ashore();
}

// From the ship to the first match.
function ashore() {
  const box = $('map'); if (calm.matches) { go(0); return; }
  box.classList.add('turning'); clearTimeout(fade); fade = setTimeout(() => film.sail && go(0), 220);
}

function sailOn() {
  const s = film.sail;
  if (s.t >= 1 && s.way === 'out') return go(0);
  if (s.t >= 1) { s.t = 0; s.moored = 0; }
  halt(); film.playing = true; last = performance.now(); controls(); frame = requestAnimationFrame(tick);
}

function voyageCard() {
  const { way } = film.sail, v = film.trip[way], words = make('div', '', 'stopWords'), kind = make('p', '', 'stopKind'), out = [words];
  kind.innerHTML = signOf('sea'); kind.append(v.name);
  const when = [v.depart, v.arrive].filter(Boolean), day = d => /^\d{4}-\d\d-\d\d$/.test(d) ? dates(d) : d;
  words.append(kind, make('h2', v.ship ? /^the /i.test(v.ship) ? v.ship : `The ${v.ship}` : `${v.from} to ${v.to}`));
  if (v.ship) words.append(make('p', `${v.from} to ${v.to}`));
  if (when.length) words.append(make('p', when.length > 1 ? dates(v.depart, v.arrive) : `${v.depart ? 'Left on' : 'Arrived on'} ${day(when[0])}`));
  if (v.calls?.length) out.push(make('p', `By ${v.calls.map(c => c.port + (c.date ? ` (${dates(c.date).replace(/ \d{4}$/, '')})` : '')).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`, 'calls'));
  for (const text of [v.text, v.chapter?.text]) if (text) out.push(make('p', text, 'calls'));
  // The stretches between ships that no record describes.
  const usual = (v.parts ?? []).map((p, i) => p.basis === 'usual' ? ` From ${v.parts[i - 1]?.to ?? v.from} to ${p.to} ${MODES[p.mode].by.toLowerCase()}, as was usual at the time.` : '').join('');
  const rest = make('p', '', 'calls'), small = make('small', 'On record, '); small.append(...sources([...new Set([...(v.sources ?? []), ...(v.chapter?.sources ?? [])])]), `. The line between ports is drawn along the usual sea lane.${usual}`); rest.append(small); out.push(rest);
  out.push(way === 'out' ? button('On to the first match', 'textlink', () => go(0)) : button('Back to the last match', 'textlink', () => go(film.trip.stops.length - 1)));
  $('stopBody').replaceChildren(...out); $('card').hidden = true; $('stopCard').hidden = false; $('stopBody').scrollTop = 0; sheet();
}

// How much of the map's foot the card takes on a small screen.
function sheet() {
  if (stacked.matches) document.documentElement.style.setProperty('--sheet', `${beside($('stopCard').getBoundingClientRect()) ? 0 : $('stopCard').offsetHeight}px`);
}

// Scores that load while a card is open make it taller.
export function cardGrew() { if (film.trip && !$('stopCard').hidden) { sheet(); if (!film.playing || !film.leg && covered()) aim(300); } }

// The ground card takes the stop card's place, and gives it back.
export const hideStop = () => { $('stopCard').hidden = true; };
export function backToStop() { if (film.sail) return; if (film.whole) { wholeState(); resume(); } else { card(); controls(); show({ head: film.head, at: film.at }); resume(); repaint(); told.stop(film.at + 1); } }
