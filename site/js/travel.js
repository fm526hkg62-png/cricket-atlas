// How a tour got about: its legs by rail, sea, road and air from the tour's own file, with their paths, miles and grounds for saying so.
import { JOURNEYS } from './have.js';
import { mercator, placeOf, tripOf } from './trip.js';
import { el, sources } from './dom.js';
import { idOf } from './climate.js';

// Signs in a square of 24, facing right. The aeroplane is seen from above.
export const MODES = {
  rail: { by: 'By rail', name: 'Rail', sign: 'M3 5.500h6.500V14H3zM10.500 9H18l2.500 2v3H10.500zM15 4.500h2.600v4H15zM3 15h18.500v1.500H3zM4.200 18.800a2.300 2.300 0 1 0 4.600 0a2.300 2.300 0 1 0-4.600 0zM13.500 18.800a2.300 2.300 0 1 0 4.600 0a2.300 2.300 0 1 0-4.600 0z' },
  sea: { by: 'By sea', name: 'Sea', sign: 'M1.500 14H22.500L19 20H5zM5.500 9.500H17V13H5.500zM7.500 4.500H10v4.200H7.500zM12.500 4.500H15v4.200h-2.500z' },
  road: { by: 'By road', name: 'Road', sign: 'M2 6h16l4 6v5H2zM4 8v3.500h3.500V8zM9 8v3.500h3.500V8zM14 8v3.500h5.200L17 8zM5 18.500a2 2 0 1 0 4 0a2 2 0 1 0-4 0zM15 18.500a2 2 0 1 0 4 0a2 2 0 1 0-4 0z' },
  air: { by: 'By air', name: 'Air', sign: 'M22.500 12L20 10.700h-5.200L9.500 3H7.200l2.700 7.700H5.400L3.500 8.300H2L3 12l-1 3.700h1.500l1.900-2.400h4.500L7.200 21h2.300l5.300-7.700H20z' },
};
export const signOf = mode => `<svg class="sign" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${MODES[mode].sign}"/></svg>`;


export const travels = t => JOURNEYS.has(t.id);

export let voyage = null; // the code that draws a passage comes with the first tour that has one

// The trip with its journey, kept with the tour. Loaded once, when the tour is opened.
export function travelled(t) {
  return t.asked ??= fetch(new URL(`../data/journeys/${t.id}.json`, import.meta.url)).then(r => { if (!r.ok) throw new Error(`journey ${t.id}: ${r.status}`); return r.json(); }).then(async j => { if (j.voyage_out || j.voyage_home) voyage = await import('./voyage.js'); return t.travelled = join(tripOf(t), j); }).catch(e => { t.asked = null; throw e; });
}

const measured = points => { const cum = [0]; for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1])); return cum; };
const at = ([lon, lat]) => mercator({ lon, lat });

// A flight has no path on record: it is drawn as a high arc, between the two airports where the file gives them.
function arc(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], c = [(a[0] + b[0]) / 2 + dy * 0.36, (a[1] + b[1]) / 2 - dx * 0.36];
  return Array.from({ length: 33 }, (_, i) => { const t = i / 32; return [0, 1].map(k => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * c[k] + t * t * b[k]); });
}

function join(trip, j) {
  const { tour: t, stops } = trip, id = stops.map(s => idOf(t, s)), legOf = new Map((j.legs ?? []).map(l => [`${l.from}>${l.to}`, l]));
  const legs = trip.legs.map((leg, i) => {
    const l = legOf.get(`${id[i]}>${id[i + 1]}`);
    if (!l || !leg.miles) return leg;
    let start = leg.from;
    const run = (l.parts?.length ? l.parts : [l]).map((p, k, all) => { const last = k === all.length - 1, air = p.mode === 'air', points = !air && p.path?.length > 1 ? p.path.map(at) : arc(p.path?.length > 1 ? at(p.path[0]) : start, p.path?.length > 1 ? at(p.path.at(-1)) : last || !all[k + 1].path?.length ? leg.to : at(all[k + 1].path[0])); start = points.at(-1); return { mode: p.mode, points, cum: measured(points), to: p.to }; });
    const whole = run.reduce((sum, p) => sum + p.cum.at(-1), 0); let gone = 0;
    for (const p of run) { p.start = gone / whole; gone += p.cum.at(-1); p.end = gone / whole; }
    return { ...leg, run, miles: l.miles, basis: l.basis, note: l.note ?? '', sources: l.sources ?? [], mode: l.mode };
  });
  let way = 0;
  const totals = trip.totals.map((x, i) => ({ ...x, miles: way += i ? legs[i - 1].miles : 0 }));
  const find = m => id.indexOf(m), chapters = (j.chapters ?? []).map(c => ({ ...c, at: find(c.from), end: find(c.to) }));
  const voyage = (v, name) => v && v.path?.length > 1 ? { ...v, name, chapter: chapters.find(c => c.name === name) } : null;
  // A crossing told in words, with no ship's path to draw, goes with the first stop or the last.
  const crossing = (v, name) => voyage(v, name) ? null : chapters.find(c => c.name === name && c.text) ?? null;
  return { ...trip, legs, totals, crow: trip.total.miles, cameBy: crossing(j.voyage_out, 'The voyage out'), wentBy: crossing(j.voyage_home, 'The voyage home'), total: totals.at(-1), chapters: chapters.filter(c => c.at >= 0 && !/^The voyage/.test(c.name)), out: voyage(j.voyage_out, 'The voyage out'), home: voyage(j.voyage_home, 'The voyage home'), byPath: true };
}

// "By rail to Melbourne, then by sea to Launceston, 483 miles. On record, source."
export function legWords(trip, i) {
  const leg = trip.legs[i], a = trip.stops[i].ground, b = trip.stops[i + 1].ground, p = el('p', '', 'legWords');
  if (!leg.run) return null;
  const by = leg.run.length > 1 ? leg.run.map((x, k) => `${k ? ', then ' + MODES[x.mode].by.toLowerCase() : MODES[x.mode].by} to ${x.to || placeOf(b)}`).join('') : `${MODES[leg.mode].by} from ${placeOf(a, b)}`;
  p.innerHTML = [...new Set(leg.run.map(x => x.mode))].map(signOf).join('');
  p.append(`${by}, ${leg.miles < 1 ? 'under a mile' : `${Math.round(leg.miles).toLocaleString('en-GB')} ${Math.round(leg.miles) === 1 ? 'mile' : 'miles'}`}. `);
  const rest = el('small', leg.basis === 'record' ? 'On record' : 'Usual for the time'), links = sources(leg.sources);
  if (links.length) rest.append(', ', ...links);
  rest.append('.');
  p.append(rest, leg.note ? ` ${leg.note}` : '');
  return p;
}
