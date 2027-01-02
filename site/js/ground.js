// Down at a ground: the survey and its five views. What is drawn on the map is in survey.js; this is the panel beside it and the readings.
import { SURVEYS, SPOTS, DAYS, RELIEF, KEY, WICKETS } from './have.js';
import { loadCSV } from './csv.js';
import { apart, bearing, both, eight, eightern, four, inside, line, off, slant, step, toRing, wrap, yards } from './geo.js';
import { shaded } from './shade.js';
import { addWind, blow } from './wind.js';
import { addSurvey, at, closeSurvey, fall, frame, ghost, isLanding, jump as jumpCamera, land, light, look, metresOf, openSurvey, parts, relief, setMarks, skip, span, tilt } from './survey.js';
import { fingerprint, shapes } from './marks.js';
import { creditFor, openViewer } from './photo.js';
import { dates, testId, testName } from './tours.js';
import { away, button, el, sources } from './dom.js';
import { heightCredit, heightFrom, loadAir } from './climate.js';
import { clock, dayAt } from './sun.js';
import { mph as strength, swingPanel } from './swing.js';
import { scorebooks, written } from './pitch.js';

const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)');
const file = path => new URL(`../data/${path}`, import.meta.url);

export const VIEWS = { light: 'Light and breeze', shape: 'Shape', pitch: 'Pitch', rope: 'Beyond the rope', matches: 'Matches' };
const FAMOUS = ['melbourne-cricket-ground-melbourne', 'lords-london', 'eden-gardens-kolkata', 'the-oval-london', 'adelaide-oval-adelaide', 'newlands-cape-town'];
const UNSURE = 10; // a pitch line known only within more degrees than this is drawn as a fan, and nothing is measured against it
const START = 600, END = 1140, MPH = 0.621371; // play is looked for between 10:00 and 19:00
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

let map, told, grounds, s = null; // s: the ground being visited

export const down = () => Boolean(s);

export function addGround(theMap, list, events) {
  map = theMap; grounds = list; told = events;
  addSurvey(map); addWind(map);
  $('surveyViews').append(...Object.entries(VIEWS).map(([k, name]) => { const b = button(name, '', () => show(k)); b.dataset.view = k; return b; }));
  $('surveyBack').addEventListener('click', () => told.leave());
  $('surveyShare').addEventListener('click', () => told.share());
  map.getContainer().addEventListener('pointerdown', () => skip(), true);
  map.on('resize', () => { if (s?.here && !flying) look(s.camera(), 0); });
  matchMedia('(max-width:900px)').addEventListener('change', () => s && map.resize());
}

/* ---------- Files ---------- */

const kept = new Map();
const json = path => { if (!kept.has(path)) kept.set(path, fetch(file(path)).then(r => { if (!r.ok) throw new Error(`${path} ${r.status}`); return r.json(); }).catch(e => { kept.delete(path); throw e; })); return kept.get(path); };
const zone = id => loadAir().then(air => air.get(id), console.error);

const windOn = new Map();
async function daysOf(id) {
  if (!DAYS.has(id)) return new Map();
  if (!windOn.has(id)) windOn.set(id, loadCSV(file(`days/${id}.csv`)).then(rows => new Map(rows.map(r => [r.date, r]))).catch(e => { console.error(e); windOn.delete(id); return new Map(); }));
  return windOn.get(id);
}

const surveyOf = id => json(`surveys/${id}.json`);
// Fetched as soon as a card opens, so that they are here before the flight is over.
export function prepare(id) {
  return Promise.all([surveyOf(id), SPOTS.has(id) ? json(`spots/${id}.json`).catch(() => null) : null, zone(id), KEY ? json('reading-key.json').catch(() => ({ entries: [] })) : { entries: [] }, daysOf(id), WICKETS ? json('wickets.json').catch(e => { console.error(e); return null; }) : undefined]);
}

/* ---------- Coming and going ---------- */

let flying = false;
export async function enter(g, want = {}, jump = false) {
  leave();
  const mine = s = { g, view: VIEWS[want.view] ? want.view : 'light', time: 960, spot: 0, other: '', camera: () => frame(), here: false };
  flying = true;
  document.body.classList.add('survey'); document.body.dataset.view = s.view;
  $('survey').hidden = false; $('surveyName').replaceChildren(el('span', g.name_original || g.name_current), el('small', [g.name_original && g.name_today, g.town].filter(Boolean).join(', '))); $('surveyName').classList.toggle('long', !g.name_original && g.name_current.length > 22); $('surveyBody').replaceChildren();
  $('surveyBack').textContent = told.backName();
  mark();
  map.resize();
  let found;
  try { found = await prepare(g.id); } catch (e) { console.error(e); if (s === mine) told.failed(); return; }
  if (s !== mine) return;
  const [survey, spots, air, key, days, wickets] = found;
  Object.assign(s, { survey, pitch: survey.pitch?.within <= UNSURE ? survey.pitch : null, spots: spots?.spots ?? [], notes: spots?.notes ?? [], unread: !spots && SPOTS.has(g.id), wickets, tz: air?.tz || 'UTC', key: key.entries ?? [], wind: days, cache: new Map() });
  s.geo = openSurvey(survey, !jump && !calm.matches, survey.drawn_level ?? Math.min(19, Math.max(17, +g.imagery_max_zoom || 19))); s.here = true;
  s.days = dayList(); choose(want);
  hush(true);
  const arrive = () => { flying = false; if (s !== mine) return; marksNow(); land(() => { if (s === mine) { hush(false); refresh(); if (s.view === 'shape' && s.other) refit(); } }); };
  draw(); if (s.view === 'light') sunWords();
  if (jump || calm.matches) { map.stop(); jumpCamera(frame()); arrive(); }
  else { map.stop(); map.flyTo({ ...frame(), duration: 5200 }); map.once('moveend', arrive); }
  if (!jump) $('surveyViews').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
}

export function leave() {
  if (!s) return;
  stopDay(); blow(null); closeSurvey();
  s = null; flying = false;
  document.body.classList.remove('survey'); delete document.body.dataset.view;
  $('survey').hidden = true;
  map.resize();
}

// While the camera is still flying nothing is drawn on the field.
function hush(on) { if (on) { blow(null); setMarks([]); } }

// What the address or the back button asks for.
export function follow(want) {
  if (!s?.here) { if (s) Object.assign(s, { view: VIEWS[want.view] ? want.view : 'light' }); return; }
  const was = s.view + s.other; stopDay(); choose(want);
  s.view = VIEWS[want.view] ? want.view : 'light';
  draw(); refresh();
  if (was !== s.view + s.other) refit();
}

function choose(want) {
  s.day = s.days.find(d => d.id === want.day) ?? s.days.find(d => d.game) ?? s.days[0];
  const t = /^(\d\d):(\d\d)$/.exec(want.time ?? ''); s.time = t ? +t[1] * 60 + +t[2] : 960;
  s.other = SURVEYS.has(want.with) && want.with !== s.g.id ? want.with : '';
  s.spot = s.spots.some(x => x.n === +want.spot) ? +want.spot : 0;
}

export const where = () => !s ? {} : { view: s.view, day: s.view === 'light' && s.day ? s.day.id : '', time: s.view === 'light' && s.day ? clock(s.time) : '', with: s.view === 'shape' ? s.other : '', spot: s.view === 'rope' && s.spot ? String(s.spot) : '' };

/* ---------- The five views ---------- */

function mark() { for (const b of $('surveyViews').children) b.setAttribute('aria-pressed', String(b.dataset.view === s.view)); }

function show(view) {
  if (!s || view === s.view) return;
  stopDay();
  const was = s.view; s.view = view;
  if (!s.here) { document.body.dataset.view = view; mark(); return; }
  if (was === 'shape' && (s.other || s.geo.tilt)) { tilt(false); }
  draw(); refresh(); refit();
  told.changed(true);
}

// Fills the panel. refresh() then draws on the map.
function draw() {
  document.body.dataset.view = s.view; mark();
  const body = $('surveyBody');
  body.replaceChildren(...{ light: lightPanel, shape: shapePanel, pitch: pitchPanel, rope: ropePanel, matches: () => [] }[s.view]());
  body.scrollTop = 0;
  if (s.view === 'matches') $('card').scrollTop = $('cardBody').scrollTop = 0; // the card itself scrolls on a desktop, its body on a phone
}

function refresh() {
  if (!s?.here || flying) return;
  if (s.view !== 'shape') { relief(false); tilt(false); ghost(null); }
  if (s.view === 'light') { parts([]); sunNow(); } else { s.pathOf = null; light(null, null); blow(null); parts(s.view === 'shape' ? shapeParts() : []); }
  if (!isLanding()) marksNow();
}
function refit() { s.camera = () => frame(); if (s.view === 'shape' && s.other) compare(); else look(s.camera()); }

/* ---------- Names and buttons on the map ---------- */

const name = (text, cls, at, more) => ({ el: el('span', text, cls), at, ...more });

function marksNow() {
  const { survey, geo, view } = s, out = [], r = geo.radius;
  for (const [d, t] of [[0, 'N'], [90, 'E'], [180, 'S'], [270, 'W']]) out.push(name(t, d ? 'compass' : 'compass north', at(d, r * (d ? 1 : 1) + r * 0.115)));
  if (['light', 'pitch', 'rope'].includes(view)) for (const e of survey.pitch?.ends ?? []) out.push(name(e.name, 'end near', at(e.towards, geo.ring ? Math.max(24, reachOf(e.towards) * 0.78) : 60), { dodge: true }));
  if (view === 'light') {
    const d = daySun();
    if (d.rise !== null) for (const [t, w, by] of [[d.rise, 'Sunrise', -20], [d.set, 'Sunset', 20]]) out.push(name(`${w} ${clock(t)}`, 'sunmark near', at(nightward(d, t, by), r * 0.82), { dodge: true }));
    s.sunMark = name('', 'sun', at(0, r)); s.sunMark.el.setAttribute('aria-hidden', 'true'); out.push(s.sunMark);
  }
  if (view === 'shape' && survey.pitch && geo.ring) {
    const [a, b] = survey.measures.straight, [c, d] = survey.measures.square, p = survey.pitch.bearing;
    for (const [deg, m] of [[p, a], [p + 180, b], [p + 90, c], [p + 270, d]]) out.push(name(`${yards(m)} yd`, 'length near', at(deg, m * 0.66), { dodge: true }));
  }
  if (view === 'shape' && s.other && geo.ghost) { const top = geo.ghost.reduce((m, q) => q[1] > m[1] ? q : m); out.push(name(short(ground(s.other)), 'ghostname', geo.flat.from(top), { dodge: true })); }
  if (!['matches', 'pitch'].includes(view)) for (const x of s.spots) {
    const b = button(String(x.n), 'spot', () => openSpot(x.n)), far = Math.hypot(...metresOf(x.at));
    b.setAttribute('aria-label', `${x.n}: ${x.name}`); b.setAttribute('aria-pressed', String(view === 'rope' && s.spot === x.n)); b.append(el('small', off(far)));
    if (view !== 'rope') b.classList.add('quiet');
    out.push({ el: b, at: x.at, rim: view === 'rope', late: true });
  }
  setMarks(out);
  if (view === 'light') sunMark();
}

// A little past the point where the sun rises or sets, on the side it never crosses that day.
const nightward = (d, t, by) => { const here = d.at(t).bearing, later = d.at(t + by).bearing, turn = (later - here + 540) % 360 - 180; return here + Math.sign(turn || 1) * 13; };
const reachOf = deg => { const { survey: { measures: m, pitch }, geo } = s; return !pitch || !m ? geo.far : slant(deg, pitch.bearing) < 1 ? m.straight[apart(deg, pitch.bearing) < 90 ? 0 : 1] : geo.far; };
const ground = id => grounds.find(g => g.id === id);
const short = g => (g.name_original || g.name_current).replace('Melbourne Cricket Ground', 'MCG').replace(/ (Cricket )?Ground$/, '');

/* ---------- Light and breeze ---------- */

const pad = n => String(n).padStart(2, '0');

// The days to choose from: the ground's own games, newest first, then the turning points of the year and each month.
function dayList() {
  const { g } = s, out = [], games = new Map(), year = new Date().getFullYear(), south = s.survey.centre[1] < 0;
  // Two touring sides that met here share one game.
  const add = (id, title, m) => { const key = m.start_date + (m.team_b ? [m.team_a, m.team_b].sort().join() : title); if (!games.has(key)) games.set(key, { id, title, from: m.start_date, to: m.end_date || m.start_date }); };
  for (const m of g.games) add(m.id, m.team_b ? `${m.team_a} v ${m.team_b}` : m.team_a, m);
  for (const m of g.internationals) add(m.id, `${m.team_a} v ${m.team_b}`, m);
  for (const [t, x] of g.testsHere ?? []) add(testId(t, x), `${t.opponent} v ${t.visitor}, ${testName(t, x).replace(/^The/, 'the')}`, x);
  for (const m of [...games.values()].sort((a, b) => b.from.localeCompare(a.from))) {
    const end = Date.parse(m.to);
    for (let d = Date.parse(m.from), i = 0; d <= end && i < 12; d += 864e5, i++) { const date = new Date(d).toISOString().slice(0, 10); out.push({ id: date, date, game: m, label: dates(date) }); }
  }
  const [long, brief] = south ? ['12-21', '06-21'] : ['06-21', '12-21'];
  for (const [d, w] of [[long, 'Longest day'], [brief, 'Shortest day']]) out.push({ id: d, date: `${year}-${d}`, label: `${w}, ${dates(`${year}-${d}`).replace(/ \d+$/, '')}`, set: 'The year' });
  for (let m = 1; m <= 12; m++) out.push({ id: `${pad(m)}-15`, date: `${year}-${pad(m)}-15`, label: MONTHS[m - 1], set: 'A usual day in' });
  return out;
}

function lightPanel() {
  const pick = el('select'), slider = el('input'), out = el('output'), play = button('', 'dayplay', () => running ? stopDay() : runDay());
  pick.id = 'surveyDay';
  let group = null, last = '';
  s.days.forEach((d, i) => {
    const title = d.game ? `${d.game.title}, ${dates(d.game.from, d.game.to)}` : d.set;
    if (title !== last) { group = el('optgroup'); group.label = title; pick.append(group); last = title; }
    const o = el('option', d.label); o.value = i; group.append(o);
  });
  pick.value = s.days.indexOf(s.day);
  pick.addEventListener('change', () => { stopDay(); s.day = s.days[pick.value]; told.changed(true); draw(); refresh(); $('surveyDay').focus(); });
  Object.assign(slider, { type: 'range', id: 'surveyTime', min: START, step: 5 }); slider.setAttribute('aria-label', 'Time of day');
  slider.addEventListener('input', () => { stopDay(); s.time = +slider.value; sunNow(); told.changed(false); });
  const label = el('label', 'Day', 'dayPick'); label.append(pick);
  const game = s.day.game ? el('small', `${s.day.game.title}${s.day.game.from === s.day.game.to ? '' : `, ${dates(s.day.game.from, s.day.game.to)}`}`, 'dayGame') : '';
  const row = el('div', '', 'dayRow'); row.append(play, slider, out);
  s.ui = { slider, out, play };
  playSign();
  const box = el('dl', '', 'readings'); s.ui.box = box;
  s.ui.now = {};
  const { set } = daySun();
  slider.max = Math.floor((set ?? 1200) / 5) * 5; s.time = Math.min(+slider.max, Math.max(START, s.time));
  reading(box, 'Wind', 'wind');
  const wind = el('dl', '', 'readings'); wind.append(...box.children); s.ui.swing = swing();
  reading(box, 'Sun', 'sun');
  const shadow = shadeWords(), low = lowSun(), p = s.survey.pitch;
  if (s.survey.field !== 'lost') reading(box, 'Shadow', null, shadow, s.geo.things.length ? heightsSay() : '');
  if (low) reading(box, 'Low sun', null, low, 'Worked out');
  reading(box, 'Pitch', null, ...pitchWords());
  return [row, label, game, wind, s.ui.swing?.box ?? '', ...notes('wind'), box, ...notes('light'), keyBox(), credit()];
}

function reading(box, title, id, text = '', basis = '') {
  const dd = el('dd'), p = el('p', text), small = el('small', basis);
  dd.append(p, small); if (id) s.ui.now[id] = [p, small];
  box.append(el('dt', title), dd);
}

const BASIS = { aerial: 'Seen from above', photo: 'On record, from a photograph', plan: 'On record, from a plan', ends: 'On record, from the names of the ends', source: 'On record' };
const linked = (text, source) => { if (!/^http/.test(source)) return text; const f = document.createDocumentFragment(); f.append(text + ', ', away('source', source)); return f; };

function pitchWords() {
  const { pitch: p, field, field_note: note } = s.survey;
  if (p && !s.pitch) return [`The pitch ran roughly from the ${eight(p.bearing)} to the ${eight(p.bearing + 180)}. The fan on the map shows how far the line is in doubt.`, linked(BASIS[p.basis], p.source)];
  if (!p) return [s.survey.pitch_note || [field !== 'present' && note, 'No pitch line is drawn, because nothing on record fixes it.'].filter(Boolean).join(' '), ''];
  return [`The pitch runs ${p.within > 5 ? 'about ' : ''}${line(p.bearing)} (${Math.round(p.bearing) % 180}°).`, linked(BASIS[p.basis], p.source)];
}

function daySun() { const k = s.day.date; if (!s.cache.has(k)) { const d = dayAt(k, s.tz, s.geo.mid); s.cache.set(k, d); } return s.cache.get(k); }

const playEnd = d => Math.min(END, d.set ?? END);

// How far the heights behind the shadows can be trusted.
function heightsSay() {
  const all = s.survey.features.filter(f => f.height), typical = all.filter(f => f.height_basis === 'typical').length;
  return typical === all.length ? 'A guide: heights are typical, not measured' : typical ? 'A guide: some heights are measured or on record, the rest typical' : 'A guide, from heights measured or on record';
}

function shadeWords() {
  const d = daySun(), what = s.pitch ? 'the square' : 'the middle of the field', runs = [];
  if (!s.geo.things.length) return 'Nothing that throws a shadow is marked round this field.';
  let from = null;
  const side = t => `from the ${eightern(d.at(t).bearing)} side`;
  for (let t = START; t <= playEnd(d); t += 2) { const on = shaded(s.geo.things, d.at(t), 15); if (on && from === null) from = t; if (!on && from !== null) { runs.push([from, t]); from = null; } }
  if (from !== null) runs.push([from, null]);
  if (!runs.length) return `${what.replace('the', 'The')} stays in the sun through the day’s play.`;
  return runs.map(([a, b]) => a === START ? b === null ? `Shadow lies across ${what} all day.` : `Shadow ${side(a)} lies on ${what} at ${clock(START)} and clears at ${clock(b)}.` : `Shadow ${side(a)} reaches ${what} at ${clock(a)}${b === null ? '' : ` and clears at ${clock(b)}`}.`).join(' ');
}

// The end of the pitch that lies in a direction, by its name where that is on record.
function endAt(deg) {
  const e = s.survey.pitch?.ends?.find(x => apart(x.towards, deg) < 45);
  return e ? `the ${e.name}` : `the ${eightern(s.survey.pitch && slant(deg, s.survey.pitch.bearing) < 45 ? nearer(deg) : deg)} end`;
}
const nearer = deg => { const b = s.survey.pitch.bearing; return apart(deg, b) < 90 ? b : b + 180; };

function lowSun() {
  const p = s.pitch; if (!p) return '';
  const d = daySun(), out = [];
  for (const way of [p.bearing, p.bearing + 180]) {
    let from = null, to = null;
    for (let t = START; t <= playEnd(d); t++) { const x = d.at(t); if (x.lift > 0 && x.lift < 25 && apart(x.bearing, way) <= 15) { from ??= t; to = t; } }
    if (from !== null) out.push(`${to - from < 5 && to < playEnd(d) - 1 ? `About ${clock(from)}` : `From ${clock(from)}${to < playEnd(d) - 1 ? ` to ${clock(to)}` : ''}`} the sun stands low behind ${endAt(way)}, in the eyes of a batsman facing that way.`);
  }
  return out.join(' ') || 'The low sun does not line up with the pitch during play on this day.';
}

// The day's hours for the swing readout, from the records of the day or the usual figures of the month.
function swing() {
  const own = s.day.game && s.wind.get(s.day.date), month = +s.day.date.slice(5, 7), w = windNow(), usual = s.survey.air?.months?.[month]?.hours, day = {}, figure = x => x === undefined || x === '' ? null : +x;
  if (!w) return null;
  for (let h = 9; h <= 19; h++) { const x = w.at(h), a = own ? ['t', 'h'].map(k => figure(own[k + pad(h)])) : usual?.[h] ?? [null, null]; if (x && h * 60 <= +s.ui.slider.max) day[h] = { from: x[0], speed: x[1], temp: a[0], damp: a[1] }; }
  if (!Object.keys(day).length) return null;
  const p = s.pitch, ends = p ? [p.bearing, p.bearing + 180].map(b => ({ name: endAt(b), towards: wrap(p.ends?.find(e => apart(e.towards, b) < 45)?.towards ?? b) })) : [];
  return swingPanel({ ends, day, usual: !own, instead: !own && s.day.game ? `Read from the usual wind and air of ${MONTHS[month - 1]}, not from the records of this day.` : '', height: s.survey.height, sea: s.survey.sea && { ...s.survey.sea, named: seaBreeze(month) }, bearing: p?.bearing ?? null, why: s.key.find(k => k.about === 'into-wind'), enclosed: s.survey.enclosed === true, go: m => { stopDay(); s.time = Math.max(START, Math.min(+s.ui.slider.max, m)); sunNow(); told.changed(false); } });
}

// Is a sea breeze on record at this ground in this month?
const seaBreeze = month => s.notes.some(n => n.sea_breeze?.months?.includes(month));

const SETTLED = 0.2; // below this the winds of an hour blew from all round, and their mean direction says nothing
// The wind of the chosen day by the hour: that day's own where it is on file, the usual one for the month where it is not.
function windNow() {
  const own = s.day.game && s.wind.get(s.day.date), month = +s.day.date.slice(5, 7), usual = s.survey.wind?.months?.[month]?.hours;
  if (own) { const at = h => own['d' + pad(h)] === '' || own['d' + pad(h)] === undefined ? null : [+own['d' + pad(h)], +own['s' + pad(h)], 1]; return { at, own: true }; }
  return usual ? { at: h => usual[h] ? [usual[h][2] < SETTLED ? null : usual[h][0], usual[h][1], usual[h][2]] : null, own: false, month } : null;
}

const hourOf = t => Math.max(9, Math.min(19, t));

// The usual wind is kept for the months of cricket only: those with a game here, and one on either side.
function noWind() {
  const month = +s.day.date.slice(5, 7), name = MONTHS[month - 1];
  if (!s.survey.wind || s.survey.wind.months?.[month]) return 'No wind is on file for this day.';
  return s.days.some(d => d.game && +d.date.slice(5, 7) === month) ? `The usual wind of ${name} is not on file here.` : `No wind is kept for ${name}, a month in which no touring side played here.`;
}

function windWords(h) {
  const w = windNow(), x = w?.at(h);
  if (!x) return [noWind(), ''];
  const [from, speed, steady] = x, mph = strength(speed);
  const basis = document.createDocumentFragment(), when = w.own ? `At ${pad(h)}:00` : `At ${pad(h)}:00 in ${MONTHS[w.month - 1]}`;
  // The usual wind never stands for the wind of a match day: what is missing is said beside it, and at the head of the swing readout.
  if (w.own) basis.append('Worked out from the weather records of the day. ');
  else basis.append(!s.day.game ? 'Usual for the month. ' : `${s.day.date < '1940' ? 'No wind is on record for the day itself.' : 'The wind records for this day are not in yet.'} This is the usual wind of the month. `);
  basis.append(away('Weather data by Open-Meteo.com', 'https://open-meteo.com/'));
  if (mph < 1) return [`${when} the air ${w.own ? 'was' : 'is usually'} almost still.`, basis];
  if (from === null) return [`${when} it blows at about ${mph} mph, from no settled quarter.`, basis];
  let text = `${when} it ${w.own ? 'blew' : 'usually blows'} from the ${eight(from)} at ${mph} mph.`;
  if (!w.own && steady < 0.35) text += ' It shifts a good deal from day to day.';
  return [text, basis];
}

// What the panel says of this minute of the day.
function sunWords() {
  const d = daySun(), now = d.at(s.time), { ui } = s, h = Math.round(hourOf(s.time / 60));
  ui.out.textContent = clock(s.time); ui.slider.value = s.time; ui.slider.style.setProperty('--gone', `${(s.time - START) / (ui.slider.max - START) * 100}%`); ui.slider.setAttribute('aria-valuetext', clock(s.time));
  const [sun, sunBasis] = ui.now.sun;
  sun.textContent = `${now.lift > 0.3 ? `In the ${eight(now.bearing)}, ${Math.round(now.lift)}° above the horizon` : `On the horizon in the ${eight(now.bearing)}`}. It ${d.rise === null ? 'does not set' : `rises at ${clock(d.rise)} and sets at ${clock(d.set)}`}.`;
  sunBasis.textContent = 'Worked out. Clock times follow today’s time zones.';
  if (ui.hour !== h) { ui.hour = h; const [text, basis] = windWords(h); ui.now.wind[0].textContent = text; ui.now.wind[1].replaceChildren(basis); ui.swing?.at(h); }
  ui.swing?.head(hourOf(s.time / 60) * 60);
}

// The same minute on the map.
function sunNow() {
  const d = daySun();
  sunWords(); light(d.at(s.time), path(d)); sunMark();
  // Between two hours the streaks turn from one wind to the next.
  const w = windNow(), t = hourOf(s.time / 60), a = w?.at(Math.floor(t)), b = w?.at(Math.min(19, Math.floor(t) + 1)) ?? a;
  if (!a || a[0] === null || b[0] === null || flying || isLanding()) return blow(null);
  const u = t - Math.floor(t), v = x => step(x[0], x[1]), [p, q] = [v(a), v(b)], from = bearing([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]);
  blow({ flat: s.geo.flat, radius: s.geo.radius, from, speed: (a[1] + (b[1] - a[1]) * u) * MPH, steady: a[2] ?? 1 });
}

function path(d) {
  if (s.pathOf === d) return undefined;
  s.pathOf = d;
  if (d.rise === null) return null;
  const out = [d.at(d.rise).bearing];
  // Near the tropics the sun swings round quickly at noon: the line still follows the ring.
  for (let i = 1; i <= 120; i++) { const to = d.at(d.rise + (d.set - d.rise) * i / 120).bearing, from = out.at(-1), turn = (to - from + 540) % 360 - 180, n = Math.ceil(Math.abs(turn) / 3) || 1; for (let k = 1; k <= n; k++) out.push(wrap(from + turn * k / n)); }
  return out;
}

function sunMark() { if (s.sunMark) { const now = daySun().at(s.time); s.sunMark.at = at(now.bearing, s.geo.radius); map.triggerRepaint(); } }

// The day in about twelve seconds.
let running = 0;
function runDay() {
  const from = s.time >= +s.ui.slider.max - 5 ? START : s.time, end = +s.ui.slider.max, whole = end - START, t0 = performance.now(), mine = s;
  const tick = now => {
    if (s !== mine) return stopDay();
    s.time = Math.min(end, from + (now - t0) / 12000 * whole);
    sunNow();
    if (s.time >= end) { s.time = end; stopDay(); told.changed(false); } else running = requestAnimationFrame(tick);
  };
  running = requestAnimationFrame(tick); playSign();
}
function stopDay() { if (!running) return; cancelAnimationFrame(running); running = 0; if (s) { s.time = Math.round(s.time / 5) * 5; playSign(); told.changed(false); } }
function playSign() { if (!s?.ui) return; s.ui.play.setAttribute('aria-label', running ? 'Stop the day' : 'Play the day'); s.ui.play.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${running ? 'M6 4.5h4.5v15H6zM13.5 4.5H18v15h-4.5z' : 'M7 4.5v15l13-7.500z'}"/></svg>`; }

/* ---------- Notes, key and credits ---------- */


function notes(...about) {
  return s.notes.filter(n => about.includes(n.about)).map(n => { const p = el('p', n.text + ' ', 'said'), small = el('small', 'On record, '); small.append(...sources(n.sources)); p.append(small); return p; });
}

function keyBox(...about) {
  const list = about.length ? s.key.filter(k => about.includes(k.about)) : s.key.filter(k => !['slope', 'into-wind', 'pitch'].includes(k.about));
  const box = el('details', '', 'howto'); if (!list.length) { box.hidden = true; return box; }
  box.append(el('summary', 'How to read this'));
  for (const k of list) { const p = el('p'); p.append(el('strong', k.title), ' ', k.text, ' ', ...sources(k.sources)); box.append(p); }
  return box;
}

function credit() {
  const w = windNow(), grid = !w ? 0 : w.own ? s.day.date < '2017' ? 25 : 9 : s.survey.wind.grid_km; // the archive's finer grid begins with 2017
  return el('p', [w && `Wind is the district’s, 10 m up over open country${grid ? `, from records on a grid of about ${grid} km` : ''}. It cannot show what one line of trees does.`].filter(Boolean).join(' '), 'fine');
}

/* ---------- Pitch ---------- */

function pitchPanel() {
  const box = el('dl', '', 'readings lead');
  s.ui = { now: {} };
  reading(box, 'Line', null, ...pitchWords());
  return [box, ...written(s.notes, s.unread), ...scorebooks(s.g, s.wickets), keyBox('pitch')];
}

/* ---------- Shape ---------- */

// A fall of less than a tenth of a metre in a hundred is no slope a visitor could see.
const flatField = slope => slope.fall_per_100m < 0.1;
const laser = () => /LiDAR/i.test(s.survey.slope?.source ?? '');

function shapeParts() {
  const { survey: { pitch, slope }, geo } = s, out = [];
  if (pitch && geo.ring) for (const d of [0, 90, 180, 270]) out.push(span(pitch.bearing + d));
  if (slope && geo.ring && !flatField(slope)) out.push(fall(slope.towards));
  return out;
}

const pair = ([a, b], one, two) => `${yards(a)} yards to ${one} and ${yards(b)} to ${two} (${Math.round(a)} and ${Math.round(b)} m).`;
const acres = m2 => `${(m2 / 4046.856).toFixed(1)} acres (${(m2 / 10000).toFixed(2)} ha)`;

function shapePanel() {
  const { survey: v } = s, out = [], box = el('dl', '', 'readings'), m = v.measures;
  s.ui = { now: {} };
  if (v.boundary) {
    const from = linked(v.boundary.basis === 'osm' ? 'From OpenStreetMap, © OpenStreetMap contributors' : 'Seen from above, traced from Esri World Imagery', v.boundary.basis === 'osm' ? 'https://www.openstreetmap.org/copyright' : '');
    if (m.straight) { const b = v.pitch.bearing, side = d => `the ${eight(d)} side`; reading(box, 'Straight', null, pair(m.straight, endAt(b), endAt(b + 180)), ''); reading(box, 'Square', null, pair(m.square, side(b + 90), side(b + 270)), ''); }
    reading(box, 'Hits', null, `The longest carry is ${both(m.longest)}, the shortest ${both(m.shortest)}.`, '');
    reading(box, 'Field', null, `${acres(m.area)}.`, '');
    box.lastChild.lastChild.append(from, '. The line is the edge of the field; the rope on a match day sits a few yards inside.');
  } else reading(box, 'Edge', null, [v.field !== 'present' && v.field_note, 'No edge of the field is drawn.'].filter(Boolean).join(' '), '');
  if (v.slope) {
    const d = v.slope, more = d.drop_end_to_end != null ? ` That is ${way(d.drop_end_to_end, 'end to end')} and ${way(d.drop_side_to_side, 'side to side')}.` : '';
    const how = laser() || d.basis === 'measured' ? 'Measured by laser from the air' : 'On record';
    reading(box, 'Slope', null, flatField(d) ? `The field is level, to within ${metre(Math.max(0.1, d.drop_across_field))} from one side to the other.${d.crown ? ` Its middle stands about ${Math.abs(d.crown - 0.5) < 0.05 ? 'half a metre' : metre(d.crown)} above the edge.` : ''}` : `The field falls ${metre(d.drop_across_field)} from the ${eight(d.towards + 180)} to the ${eight(d.towards)}.${more}`, linked(how, d.source));
  } else reading(box, 'Slope', null, v.slope_note || 'No slope is on record for this field.', '');
  if (v.height != null) reading(box, 'Height', null, `${Math.round(v.height).toLocaleString('en-GB')} m above the sea.`, heightFrom(s.g) === 'copernicus' ? 'Measured from space' : 'Measured by laser from the air');
  out.push(box);
  if (!v.boundary) out[0].classList.add('short');
  return [v.boundary ? comparer() : '', lie(), ...out, ...notes('slope'), keyBox('slope'), v.height != null ? heightCredit([s.g], RELIEF.has(s.g.id)) : ''];
}
// Lines are drawn from the open tiles in England only, which hold laser heights. Those of New Zealand are worked out from map contours: shading and no lines. Everywhere else the lines are the surveyor's, from Copernicus.
const trust = () => s.g.country === 'New Zealand' ? 'soft' : heightFrom(s.g) === 'terrain' ? 'fine' : 'coarse';
const way = (m, from) => Math.abs(m) < 0.05 ? `level from ${from}` : `${metre(m)} from ${from}`;
const metre = m => `${(+m).toFixed(1)} m`;

function lie() {
  const row = el('div', '', 'buttons'), words = el('small', '', 'lieWords');
  const a = button('Lie of the land', 'press', async () => {
    const on = !s.geo.relief; a.setAttribute('aria-pressed', String(on)); words.textContent = on && trust() !== 'soft' ? 'Drawing the contours…' : '';
    const mine = s;
    try { const r = await relief(on, trust(), RELIEF.has(s.g.id) ? json(`relief/${s.g.id}.json`) : null); if (s === mine && on && s.geo.relief) lieSays(words, r); } catch (e) { console.error(e); words.textContent = 'The contour lines did not load.'; }
    if (on && !s.geo.tilt) look(frame(Math.max(s.geo.radius, 420)));
    if (!on) { tilt(false); b.setAttribute('aria-pressed', 'false'); refit(); }
  });
  const b = button('Tilt the view', 'press', () => { const on = !s.geo.tilt; b.setAttribute('aria-pressed', String(on)); if (on && !s.geo.relief) a.click(); tilt(on, trust() === 'coarse'); if (!on) refit(); });
  a.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-pressed', 'false');
  row.append(a, b, words);
  return row;
}

function lieSays(box, { every, level }) {
  const kept = s.geo.ring ? ' and none is drawn on the field' : '';
  if (level) { box.textContent = 'The land round this ground is level to within a few metres, so there are no lines to draw. The tilted view is drawn flat.'; return; }
  if (trust() === 'coarse' && !every) { box.textContent = 'The heights here are too coarse to draw, and the tilted view is flat.'; return; }
  box.replaceChildren(trust() === 'coarse' ? `A contour line for every ${every} m of height. The lines come from heights measured from space, which are coarse, so they give only the broad lie of the land${kept}, and the tilted view is drawn flat. ` : every ? `A contour line for every ${every} m of height. ${s.survey.slope || !s.geo.ring ? '' : 'None is drawn on the field, where the survey is too coarse. '}` : 'Shading only: the open survey here is filled in between the contours of a map, so it shows the broad lie of the land and nothing finer. ');
  if (trust() === 'coarse') return;
  const credit = el('span'); credit.innerHTML = 'Terrain: '; credit.append(away('Mapzen and its sources', 'https://github.com/tilezen/joerd/blob/master/docs/attribution.md')); box.append(credit);
}

function comparer() {
  const box = el('div', '', 'compare'), pick = el('select'), out = el('div', '', 'versus'), label = el('label', 'Compare boundary');
  pick.id = 'compareWith';
  // The famous arenas are a press away; every other surveyed ground is found by its name.
  const first = FAMOUS.filter(id => SURVEYS.has(id) && id !== s.g.id && ground(id)), rest = grounds.filter(g => SURVEYS.has(g.id) && g.id !== s.g.id && !first.includes(g.id)).sort((a, b) => a.name.localeCompare(b.name));
  const called = g => `${g.name}${g.name.includes(g.town) ? '' : `, ${g.town}`}`, plainly = x => x.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase();
  const find = el('input'), hits = el('div', '', 'hits'), seek = el('label', 'Or find a ground'); find.type = 'search'; find.id = 'compareFind'; find.autocomplete = 'off'; find.spellcheck = false;
  let have = {};
  const take = id => { s.other = id; find.value = ''; hits.replaceChildren(); fill(); told.changed(true); refit(); };
  const fill = () => {
    const none = el('option', 'Choose a ground'); none.value = ''; pick.replaceChildren(none);
    for (const g of [...first.map(ground), ...first.includes(s.other) || !s.other ? [] : [ground(s.other)]]) if (have[g.id]) { const x = el('option', called(g)); x.value = g.id; pick.append(x); }
    pick.value = s.other;
  };
  const search = () => {
    const words = plainly(find.value).split(/\s+/).filter(Boolean), found = words.length ? [...first.map(ground), ...rest].filter(g => have[g.id] && words.every(w => plainly(`${called(g)} ${g.name_original} ${g.name_today} ${g.country}`).includes(w))) : [];
    hits.replaceChildren(...found.slice(0, 6).map(g => button(called(g), '', () => { take(g.id); pick.focus(); })), ...words.length && !found.length ? [el('p', 'No surveyed ground by that name.', 'fine')] : found.length > 6 ? [el('p', `And ${found.length - 6} more: add another letter or two.`, 'fine')] : []);
  };
  shapes().then(all => { have = all; fill(); });
  pick.addEventListener('change', () => take(pick.value));
  find.addEventListener('input', search); find.addEventListener('keydown', e => { if (e.key === 'Enter') hits.querySelector('button')?.click(); });
  hits.setAttribute('aria-live', 'polite');
  label.append(pick); seek.append(find); box.append(label, seek, hits, out);
  s.ui.versus = out;
  if (s.other) versus();
  return box;
}

// Lays the other ground's outline over this field and pulls the camera back to hold the larger of the two.
async function compare() {
  const mine = s, id = s.other, all = await shapes();
  if (s !== mine || s.other !== id || s.view !== 'shape') return;
  if (!id || !all[id]) { ghost(null); s.camera = () => frame(); versus(); marksNow(); return look(s.camera()); }
  const far = ghost(all[id]);
  s.camera = () => frame(Math.max(s.geo.radius, far * 1.05));
  marksNow(); look(s.camera()); versus();
}

async function versus() {
  const { ui, other: id } = s, mine = s;
  if (!id) { ui.versus.replaceChildren(); return; }
  const o = await surveyOf(id).catch(() => null);
  if (s !== mine || s.other !== id || !o?.measures) return;
  const a = s.survey.measures, b = o.measures, table = el('table'), head = el('tr'), row = (title, x, y) => { const tr = el('tr'), th = el('th', title); th.scope = 'row'; tr.append(th, el('td', x), el('td', y)); table.append(tr); };
  for (const t of ['Yards', short(s.g), short(ground(id))]) { const th = el('th', t); th.scope = 'col'; head.append(th); }
  table.append(head);
  const cell = (y, m) => { const f = document.createDocumentFragment(); f.append(y, el('small', m)); return f; };
  const two = p => p ? cell(`${yards(p[0])} and ${yards(p[1])}`, `${Math.round(p[0])} and ${Math.round(p[1])} m`) : '–', one = m => cell(yards(m), `${Math.round(m)} m`);
  row('Straight', two(a.straight), two(b.straight)); row('Square', two(a.square), two(b.square));
  row('Longest', one(a.longest), one(b.longest)); row('Shortest', one(a.shortest), one(b.shortest));
  const field = m2 => cell(`${(m2 / 4046.856).toFixed(1)} acres`, `${(m2 / 1e4).toFixed(2)} ha`); row('Area', field(a.area), field(b.area));
  const how = !s.survey.pitch || !o.pitch ? 'Laid middle on middle, north to north, true to scale.' : 'Laid pitch on pitch, true to scale.';
  ui.versus.replaceChildren(table, el('p', how, 'fine'), button('Clear the outline', 'textlink', () => { $('compareWith').value = ''; $('compareWith').dispatchEvent(new Event('change')); }));
}

/* ---------- Beyond the rope ---------- */

const RESTS = { aerial: 'Seen from above', map: 'From a map', photo: 'From a photograph', source: 'On record' };

// Where a thing lies, worked out from the pitch and the edge of the field.
export function lies(x) {
  const { pitch, geo } = s, p = metresOf(x.at), deg = bearing(p), far = Math.hypot(...p);
  const on = geo.ring && inside(geo.ring, p), gap = geo.ring ? toRing(geo.ring, p) : far, degrees = `bearing ${Math.round(deg) % 360}°`;
  if (far < 12) return `In the middle of the ${geo.ring ? 'field' : 'old field'}.`;
  const from = geo.ring ? gap < 4 ? 'at the edge of the field' : on ? `on the field, ${off(gap)} in from the boundary` : `${off(gap)} from the boundary` : `${off(far)} from the ${pitch ? 'pitch' : 'middle'}`;
  if (!pitch) return `${geo.ring ? `${cap(eight(deg))} of the field` : `To the ${eight(deg)}`}, ${from} (${degrees} from the middle).`;
  const a = slant(deg, pitch.bearing);
  const where = a <= 20 ? `Behind the bowler’s arm at ${endAt(deg)}` : a >= 70 ? `Square of the wicket, on the ${eight(apart(deg, pitch.bearing + 90) < 90 ? pitch.bearing + 90 : pitch.bearing + 270)} side` : `Beyond the ${eight(deg)} boundary`;
  return `${on && a > 20 && a < 70 ? `To the ${eight(deg)}` : where}, ${from} (${degrees} from the pitch).`;
}
const cap = t => t[0].toUpperCase() + t.slice(1);

function ropePanel() {
  const out = [], list = s.spots;
  if (s.survey.field !== 'present' && s.survey.field_note) out.push(el('p', s.survey.field_note, 'said'));
  if (!list.length) out.push(el('p', 'No spots have been written for this ground yet.', 'said'));
  if (s.spot) out.push(spotCard(list.find(x => x.n === s.spot)));
  else {
    const ol = el('ol', '', 'spotlist');
    for (const x of list) { const li = el('li'), b = button('', '', () => openSpot(x.n)); b.append(el('i', String(x.n)), el('span', x.name), el('small', x.gone ? 'gone' : off(Math.hypot(...metresOf(x.at))))); li.append(b); ol.append(li); }
    out.push(ol);
  }
  if (list.length && far().length) out.push(button('Pull back to show every spot', 'press wide', () => { s.camera = () => frame(Math.max(...list.map(x => Math.hypot(...metresOf(x.at)))) * 1.08); look(s.camera(), 1400); }));
  // Barrie's rule: only where none of the spots has a free photo yet.
  if (list.length && !list.some(x => x.photo)) { const a = away('Search for archival photos', told.pictures(s.g)); a.className = 'archive'; out.push(a); }
  return out;
}
const far = () => s.spots.filter(x => Math.hypot(...metresOf(x.at)) > s.geo.radius * 1.12);

function spotCard(x) {
  const box = el('article', '', 'spotcard'), i = s.spots.indexOf(x), n = s.spots.length;
  const bar = el('div', '', 'spotbar'); bar.append(button('All spots', 'textlink', () => openSpot(0)), button('‹', 'turn', () => openSpot(s.spots[(i + n - 1) % n].n)), button('›', 'turn', () => openSpot(s.spots[(i + 1) % n].n)));
  bar.children[1].setAttribute('aria-label', 'Previous spot'); bar.children[2].setAttribute('aria-label', 'Next spot');
  const h = el('h3'); h.append(el('i', String(x.n)), x.name, x.gone ? el('em', ' (gone)') : '');
  box.append(bar, h);
  if (x.photo) {
    const b = button('', 'spotphoto', () => openViewer(photoOf(x), 'img/spots/')), img = new Image();
    img.src = `img/spots/${x.photo.file.replace(/\.jpg$/, '-small.jpg')}`; img.alt = x.photo.caption || x.name; b.setAttribute('aria-label', `Enlarge the photo of ${x.name}`); b.append(img); box.append(b);
  }
  const rest = el('small', RESTS[x.basis] ?? ''), links = sources(x.sources);
  if (links.length) rest.append(', ', ...links);
  box.append(el('p', x.text), el('p', lies(x), 'lies'), rest);
  if (x.photo) { const p = el('small', '', 'by'); p.append(creditFor(photoOf(x))); box.append(p); }
  return box;
}
const photoOf = ({ name, photo: p }) => ({ name, photo_file: p.file, photo_caption: p.caption && p.caption.replace(/[^.!?]$/, '$&.'), photo_author: p.author, photo_licence: p.licence, photo_licence_url: p.licence_url, photo_source_url: p.source_url });

function openSpot(n) {
  if (!s?.here) return;
  skip();
  const other = s.view !== 'rope'; s.view = 'rope'; s.spot = s.spot === n && !other ? 0 : n;
  draw(); refresh(); if (other) refit();
  told.changed(true);
}
