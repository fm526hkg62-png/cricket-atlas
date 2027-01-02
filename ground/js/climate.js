// Height and weather along a tour: each stop's height above the sea and the heat of its first day, the jumps between stops, and the last game before each Test beside the Test ground.
import { loadCSV } from './csv.js';
import { loadWeather, weatherOf } from './brief.js';
import { miles, placeOf } from './trip.js';
import { away, el } from './dom.js';
import { testId, testName } from './tours.js';

const CLIMB = 150, WARMER = 4, DAMPER = 4; // metres, degrees, degrees of dew point: smaller changes are not worth a word
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

let asked = null, air = new Map();
export const loadAir = () => asked ??= loadCSV(new URL('../data/air.csv', import.meta.url)).then(rows => air = new Map(rows.map(r => [r.ground_id, r])), e => { asked = null; throw e; });
export const climateReady = () => Promise.all([loadAir(), loadWeather()]);

const figure = text => text === undefined || text === '' ? null : +text;
export const heightOf = g => figure(air.get(g.id)?.height);
export const heightNote = g => heightOf(g) === null ? air.get(g.id)?.height_note ?? '' : '';
export const idOf = (t, s) => s.test ? testId(t, s.item) : s.item.id;
const monthOf = date => +date.slice(5, 7);

// The warmest it got on the first day: from the records of the day, or else the usual figure for the month.
export function heat(id, g, date) {
  const own = figure(weatherOf(id)?.find(d => d.date === date)?.tmax);
  if (own !== null) return { t: own, usual: false };
  const usual = figure(air.get(g.id)?.['tmax_' + monthOf(date)]);
  return usual === null ? null : { t: usual, usual: true };
}
export const heatOf = (t, s) => heat(idOf(t, s), s.ground, s.item.start_date);
const dew = (g, date) => figure(air.get(g.id)?.['dew_' + monthOf(date)]);

const metres = m => `${Math.round(m).toLocaleString('en-GB')} m`;
const degrees = t => `${Math.round(t)}°`;

// What changes from one place to the next: metres up, degrees warmer, and how much stickier the usual air. a and b: { g, date, heat }.
function changes(a, b) {
  const [h, k] = [heightOf(a.g), heightOf(b.g)], [x, y] = [dew(a.g, a.date), dew(b.g, b.date)];
  return {
    rise: h === null || k === null ? 0 : Math.round(k) - Math.round(h),
    // Only like is set beside like: two days on record, or two usual figures.
    warmer: a.heat && b.heat && a.heat.usual === b.heat.usual ? Math.round(b.heat.t) - Math.round(a.heat.t) : 0,
    air: x === null || y === null || Math.abs(y - x) < DAMPER ? '' : y > x ? 'stickier' : 'drier',
  };
}
const climb = m => `${metres(Math.abs(m))} ${m > 0 ? 'higher' : 'lower'}`, turn = t => `${Math.abs(t)}° ${t > 0 ? 'warmer' : 'cooler'}`;
const side = (t, s) => ({ g: s.ground, date: s.item.start_date, heat: heatOf(t, s) });
export const jumps = (t, a, b) => {
  if (a.ground === b.ground) return [];
  const { rise, warmer, air } = changes(side(t, a), side(t, b));
  return [Math.abs(rise) >= CLIMB && climb(rise), Math.abs(warmer) >= WARMER && turn(warmer), air && `${air} air`].filter(Boolean);
};
export const change = (t, a, b) => changes(side(t, a), side(t, b));

/* ---------- The last game before each Test ---------- */

// The tour game that came last before each Test, where one was played since the Test before it: its id, and the Test.
export function lastGames(t) {
  const out = new Map(); let from = '';
  for (const x of [...t.tests].sort((a, b) => a.start_date.localeCompare(b.start_date))) {
    const m = t.games.filter(g => g.start_date >= from && g.start_date < x.start_date).at(-1);
    if (m && x.ground && m.ground !== x.ground) out.set(m.id, x);
    from = x.start_date;
  }
  return out;
}

export const FLAG = '<svg class="flag" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h1.800v18H5zM8 4h12l-3.500 4.300L20 12.600H8z"/></svg>';

// The notices of those who measured the heights, in the words their licences ask for.
const COPERNICUS = 'Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.';
const LINZ = 'Contains data from Toitū Te Whenua Land Information New Zealand and the regional councils, CC BY 4.0.';
const GA = 'Digital Elevation Model (DEM) of Australia derived from LiDAR 5 Metre Grid, © Commonwealth of Australia (Geoscience Australia) 2015, CC BY 4.0.';
// What a ground's height was measured by: 'terrain' (England's laser heights), 'linz', 'ga' (Australia's) or 'copernicus'.
export const heightFrom = g => air.get(g.id)?.height_from || '';
export const spaceborne = g => heightFrom(g) === 'copernicus';
// broad: where the page also draws the broad lie of the land, which comes from Copernicus whatever the height itself was measured by.
export function heightCredit(grounds, broad = false) {
  const box = el('div', '', 'heightCredit'), from = new Set(grounds.map(heightFrom)), say = (title, words) => { const d = el('details'); d.append(el('summary', title), el('small', words)); box.append(d); };
  if (from.has('terrain')) { const p = el('small', 'Heights in England from laser surveys, by way of '); p.append(away('Mapzen’s terrain tiles', 'https://github.com/tilezen/joerd/blob/master/docs/attribution.md'), '.'); box.append(p); }
  if (from.has('linz')) box.append(el('small', `Heights in New Zealand: ${LINZ.replace('Contains', 'contains')}`));
  if (from.has('ga')) say('Heights from Geoscience Australia', GA);
  if (from.has('copernicus') || broad) say(from.has('copernicus') ? 'Heights from Copernicus' : 'The broad lie of the land from Copernicus', COPERNICUS);
  return box;
}
// The same notice among the credits of the map, for as long as heights are on show there.
export function creditHeights(map, on) {
  if (on && !map.getSource('heights')) { map.addSource('heights', { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, attribution: COPERNICUS }); map.addLayer({ id: 'heights', type: 'circle', source: 'heights' }); }
  if (map.getLayer('heights')) map.setLayoutProperty('heights', 'visibility', on ? 'visible' : 'none');
}

// The flag and its comparison, for the film's card and for the ground's own list of games.
export function flagged(t, m, x) {
  const box = el('div', '', 'before'), head = el('p', '', 'beforeHead'), a = { g: m.ground, date: m.start_date, heat: heat(m.id, m.ground, m.start_date) }, b = { g: x.ground, date: x.start_date, heat: heat(testId(t, x), x.ground, x.start_date) };
  head.innerHTML = FLAG; head.append(t.tests.length === 1 ? 'The last game before the Test' : `The last game before the ${testName(t, x).replace(/^./, c => c.toLowerCase())}`);
  const [here, there] = [placeOf(a.g, b.g), placeOf(b.g, a.g)], table = el('table'), top = el('tr'), row = (title, u, v, small = '') => { const tr = el('tr'), th = el('th', title); th.scope = 'row'; if (small) th.append(el('small', small)); tr.append(th, el('td', u), el('td', v)); table.append(tr); };
  for (const w of ['', here, there]) { const th = el('th', w); th.scope = 'col'; top.append(th); }
  table.append(top);
  const [h, k] = [heightOf(a.g), heightOf(b.g)], [p, q] = [dew(a.g, a.date), dew(b.g, b.date)], months = [...new Set([a, b].map(o => MONTHS[monthOf(o.date) - 1]))].join(' and ');
  if (h !== null || k !== null) row('Height', h === null ? '–' : metres(h), k === null ? '–' : metres(k));
  if (a.heat && b.heat) row('Day temperature', degrees(a.heat.t), degrees(b.heat.t), a.heat.usual && b.heat.usual ? 'usual for the month' : a.heat.usual || b.heat.usual ? `${a.heat.usual ? here : there}: usual for the month` : 'first day of each game');
  if (p !== null && q !== null) row('Dew point', degrees(p), degrees(q), `usual at 3 pm in ${months}`);
  const { rise, warmer, air: feel } = changes(a, b), far = miles(a.g, b.g), apart = far < 1 ? 'under a mile apart' : `${Math.round(far).toLocaleString('en-GB')} ${Math.round(far) === 1 ? 'mile' : 'miles'} apart in a straight line`;
  const says = [rise && `${there} lies ${climb(rise)}.`, warmer && (a.heat.usual ? `It is usually ${turn(warmer)}.` : `It was ${turn(warmer)} on the first day.`), feel && `The air there is usually ${feel}.`, `The two grounds are ${apart}.`].filter(Boolean).join(' ');
  const basis = el('small');
  if (a.heat || b.heat) basis.append(away('Weather data by Open-Meteo.com', 'https://open-meteo.com/'));
  box.append(head, el('p', says), table, basis, heightCredit([a.g, b.g]));
  return box;
}

// Sets the flag on the games in a ground's list that were the last before a Test.
export function flagList(box, g) {
  for (const m of g.games) {
    const x = lastGames(m.tour).get(m.id), li = x && box.querySelector(`[data-match="${m.id}"]`);
    if (li && !li.querySelector('.before')) li.querySelector('.brief').before(flagged(m.tour, m, x));
  }
}

/* ---------- The colour of a day's heat ---------- */

const RAMP = [[4, [92, 142, 196]], [13, [128, 187, 190]], [20, [214, 209, 142]], [27, [240, 176, 74]], [34, [222, 98, 44]], [42, [168, 36, 40]]];
export function heatColour(t) {
  let i = RAMP.findIndex(([x]) => t <= x); if (i < 0) i = RAMP.length - 1; if (i === 0) return `rgb(${RAMP[0][1]})`;
  const [x, a] = RAMP[i - 1], [y, b] = RAMP[i], u = Math.min(1, (t - x) / (y - x));
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * u))})`;
}
