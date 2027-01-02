// Works out one tour from its records: the stops in order, the legs between them, the days and the totals.

export const TYPES = {
  test: { one: 'Test', single: 'Test', many: 'Tests', kind: 'test' },
  odi: { one: 'One-day international', single: 'one-day international', many: 'one-day internationals', kind: 'international' },
  t20i: { one: 'Twenty20 international', single: 'Twenty20 international', many: 'Twenty20 internationals', kind: 'international' },
  'first-class': { one: 'First-class', many: 'first-class', kind: 'first-class' },
  'one-day': { one: 'One-day', many: 'one-day', kind: 'other' },
  twenty20: { one: 'Twenty20', many: 'Twenty20', kind: 'other' },
  'multi-day': { one: 'Multi-day, not first-class', many: 'multi-day', kind: 'other' },
  odds: { one: 'Against odds', many: 'against odds', kind: 'other' },
  '': { one: 'Warm-up', single: 'warm-up', many: 'warm-ups', kind: 'other' }, // no type on record yet
};

const DAY = 864e5;
const dayNumber = date => Date.parse(date) / DAY;
export const dateOf = number => new Date(number * DAY).toISOString().slice(0, 10);

const rad = Math.PI / 180;
export const mercator = g => [(+g.lon + 180) / 360, (1 - Math.asinh(Math.tan(g.lat * rad)) / Math.PI) / 2];

// Great-circle distance in miles.
export function miles(a, b) {
  const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lon - a.lon) * rad / 2) ** 2;
  return 2 * 6371.0088 * Math.asin(Math.min(1, Math.sqrt(h))) * 0.621371;
}

// A town goes by its first name, "Launceston" for "Launceston, Tasmania", unless that is only a part of the town.
const PARTS = new Set(['Queens Domain', 'Civil Lines', 'Salt Lake', 'Lucas Street']);
export const townOf = g => { const [a, b] = g.town.replace(/ \(.*?\)/, '').split(', '); return PARTS.has(a) ? b : a; };
// Where a leg began or ended: the town, or the ground where both are in one town.
export const placeOf = (g, other) => other && townOf(g) === townOf(other) ? g.name_original || g.name_current : townOf(g);

const byDate = (a, b) => a.start_date.localeCompare(b.start_date);

// Every match of the tour in the order it was played.
export function stopsOf(t) {
  const tests = t.tests.map(x => ({ item: x, type: 'test' }));
  const others = [...t.games.map(x => ({ item: x, type: TYPES[x.type] ? x.type : '' })), ...t.internationals.map(x => ({ item: x, type: x.type }))];
  return [...others, ...tests].sort((a, b) => byDate(a.item, b.item) || (a.type === 'test') - (b.type === 'test')).map((x, i) => {
    const start = dayNumber(x.item.start_date), test = x.type === 'test';
    return {
      ...x, n: i + 1, test, ground: x.item.ground, kind: TYPES[x.type].kind, start, end: Math.max(start, dayNumber(x.item.end_date || x.item.start_date)),
      tag: test ? (tests.length > 1 ? `T${x.item.no}` : 'T') : String(i + 1),
    };
  });
}

export function tripOf(t) {
  if (t.trip) return t.trip;
  const stops = stopsOf(t), first = stops[0].start, legs = [], runs = new Map();
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1].ground, b = stops[i].ground, key = `${a.id}>${b.id}`, again = runs.get(key) ?? 0;
    runs.set(key, again + 1);
    legs.push({ miles: a === b ? 0 : miles(a, b), ...curve(mercator(a), mercator(b), 0.15 + 0.11 * again) });
  }
  // The running totals after each stop.
  const grounds = new Set(), types = {}, record = { won: 0, lost: 0, drawn: 0, tied: 0, 'no result': 0 };
  let last = first, way = 0;
  const totals = stops.map((s, i) => {
    last = Math.max(last, s.end); way += i ? legs[i - 1].miles : 0;
    grounds.add(s.ground); types[s.type] = (types[s.type] ?? 0) + 1;
    if (s.item.outcome in record) record[s.item.outcome]++;
    return { days: last - first + 1, matches: i + 1, grounds: grounds.size, miles: way, types: { ...types }, record: { ...record } };
  });
  // What was played on each day: the most important game wins where two overlap.
  const rank = ['', 'other', 'first-class', 'international', 'test'], days = new Array(last - first + 1).fill('');
  for (const s of stops) for (let d = s.start; d <= s.end; d++) if (rank.indexOf(s.kind) > rank.indexOf(days[d - first])) days[d - first] = s.kind;
  return t.trip = { tour: t, stops, legs, totals, total: totals.at(-1), first, last, days, playing: days.filter(Boolean).length, hasRecord: stops.some(s => s.item.outcome) };
}

// A leg bows to the left of the way it is travelled, so there and back are two separate lines.
function curve(from, to, bow) {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  return { from, to, bend: [(from[0] + to[0]) / 2 + dy * bow * 2, (from[1] + to[1]) / 2 - dx * bow * 2] };
}

// The stop being played on a day, or the next one after it.
export function stopOn(trip, day) {
  const i = trip.stops.findIndex(s => s.end >= day);
  return i < 0 ? trip.stops.length - 1 : i;
}
