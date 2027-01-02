// The head of the Tours view: the landmark tours whose journeys are on file, then the tours that hold a record, worked out from the data.
import { climateReady, change, heatOf, heightOf, lastGames } from './climate.js';
import { placeOf, tripOf } from './trip.js';
import { fingerprint } from './marks.js';
import { el } from './dom.js';

const count = (n, one) => `${n.toLocaleString('en-GB')} ${n === 1 ? one : one + 's'}`, metres = m => `${Math.round(m).toLocaleString('en-GB')} m`;

// Each record: its name, the figure, the tour, and the stop where it happened.
function records(tours) {
  const top = {}, even = (a, b) => Math.abs(a - b) < 0.05;
  // Tours that share a record are counted; the earliest is the one that opens.
  const best = (key, value, t, more) => {
    const was = top[key];
    if (was && even(value, was.value)) { was.tours.add(t); if (t.first_test_date < was.t.first_test_date) Object.assign(was, { value, t, ...more }); }
    else if (value > (was?.value ?? 0)) top[key] = { value, t, ...more, tours: new Set([t]) };
  };
  for (const t of tours) {
    const { stops, total } = tripOf(t), last = lastGames(t);
    best('days', total.days, t); best('matches', total.matches, t); best('grounds', total.grounds, t);
    for (let i = 1; i < stops.length; i++) {
      const [a, b] = [stops[i - 1], stops[i]]; if (a.ground === b.ground) continue;
      const { rise, warmer } = change(t, a, b), at = { stop: i + 1, a, b };
      best('climb', rise, t, at);
      if (heatOf(t, a)?.usual === false && heatOf(t, b)?.usual === false) best('heat', Math.abs(warmer), t, at);
    }
    for (const [id, x] of last) {
      const m = t.games.find(g => g.id === id), [h, k] = [heightOf(m.ground), heightOf(x.ground)];
      if (h !== null && k !== null) best('before', Math.abs(Math.round(k) - Math.round(h)), t, { stop: stops.findIndex(s => s.item.id === id) + 1, a: { ground: m.ground }, b: { ground: x.ground }, up: k > h });
    }
  }
  const way = r => `${placeOf(r.a.ground, r.b.ground)} to ${placeOf(r.b.ground, r.a.ground)}`, heat = (r, s) => `${Math.round(heatOf(r.t, s).t)}°`;
  return [
    ['Longest tour', 'days', r => count(r.value, 'day')], ['Most matches', 'matches', r => count(r.value, 'match').replace('matchs', 'matches')], ['Most grounds', 'grounds', r => count(r.value, 'ground')],
    ['Highest climb between two stops', 'climb', r => `${metres(r.value)}, ${way(r)}`], ['Sharpest change of temperature', 'heat', r => `${heat(r, r.a)} to ${heat(r, r.b)}, ${way(r)}`],
    ['Biggest change of height before a Test', 'before', r => `${metres(r.value)} ${r.up ? 'up' : 'down'}, ${way(r)}`],
  ].filter(([, k]) => top[k]).map(([title, k, says]) => ({ title, says: says(top[k]), ...top[k] }));
}

// "West Indies in England, 1928, and one other tour"
const shared = ({ t, tours: { size } }) => size < 2 ? t.name : `${t.name}, and ${size > 2 ? `${size - 1} later tours` : 'one later tour'}`;
const card = (t, stop, ...inside) => { const li = el('li'), b = el('button'); b.dataset.id = t.id; if (stop) b.dataset.stop = stop; b.append(...inside); li.append(b); return li; };

let drawn = false;
export async function drawJourneys(box, tours) {
  if (drawn) return; drawn = true;
  const row = el('ul'); row.id = 'journeyRow'; box.replaceChildren(el('h2', 'Journeys'), row);
  const marked = await fetch(new URL('../data/landmarks.json', import.meta.url)).then(r => r.ok ? r.json() : []).catch(e => { console.error(e); return []; });
  for (const { t, line, prints } of marked.map(x => ({ ...x, t: tours.find(t => t.id === x.id) })).filter(x => x.t).sort((a, b) => a.t.year - b.t.year)) {
    const row_ = el('span', '', 'prints'); row_.append(...prints.map(s => fingerprint(s)));
    row.append(card(t, 0, el('b', t.name), el('small', line), row_));
  }
  try { await climateReady(); } catch (e) { console.error(e); }
  row.append(...records(tours).map(r => card(r.t, r.stop, el('em', r.title), el('b', r.says), el('small', shared(r)))));
}
