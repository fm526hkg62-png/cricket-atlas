// The pitch itself: what written sources say of it, and how the wickets that fell on it were shared between spin and pace.
// A count says what happened. Nothing here is worked out about how a pitch should play.
import { away, el, sources } from './dom.js';
import { dates } from './tours.js';

const MATCHES = 5, WICKETS = 150, UNKNOWN = 10; // the least on record, and the most in 100 to bowlers of both kinds or of unknown style, for a fair share
const KINDS = [
  { id: 'test', one: 'Test', many: 'Tests', all: land => `At all Test grounds in ${land} on record` },
  { id: 'first_class', one: 'first-class match', many: 'first-class matches', all: land => `In first-class matches on record at all grounds in ${land}` },
];

/* ---------- What is written ---------- */

export function written(notes, unread, counted) {
  const list = ['soil', 'reputation'].flatMap(kind => notes.filter(n => n.about === 'pitch' && n.kind === kind));
  const out = [el('h3', 'What is written', 'part')];
  if (!list.length) return [...out, el('p', unread ? 'The notes on this pitch could not be loaded.' : counted ? 'Nothing is on record about the soil of this square or its reputation.' : 'Nothing is on record about how this pitch plays.', 'said')];
  const box = el('dl', '', 'readings written');
  list.forEach((n, i) => {
    const dd = el('dd'), small = el('small', `On record, ${n.year ? `${n.year}, ` : ''}`);
    small.append(...sources(n.sources)); dd.append(el('p', n.text), small);
    box.append(el('dt', n.kind === list[i - 1]?.kind ? '' : n.kind === 'soil' ? 'Soil' : 'Reputation'), dd);
  });
  return [...out, box];
}

/* ---------- What the scorebooks say ---------- */

const known = x => x.unknown * 100 <= x.wickets * UNKNOWN;
const fair = x => x?.matches >= MATCHES && x.wickets >= WICKETS && known(x);
// Shares in 100, whole numbers that come to 100 with what is left: bowlers of both kinds, or of a style not known.
export function shares(x) {
  const of = n => Math.round(n / x.wickets * 100), spin = of(x.spin), pace = Math.min(of(x.pace), 100 - spin);
  return { spin, pace, unknown: x.unknown ? 100 - spin - pace : 0 };
}
const some = (n, count, all) => !n && count ? 'fewer than 1' : n === 100 && count < all ? 'over 99' : n;
const brief = (...a) => String(some(...a)).replace('fewer than ', '<').replace('over ', '>');
const number = n => n.toLocaleString('en-GB');
// The islands of the West Indies are compared together, since most have a single Test ground; so are England and Wales, whose counties play in one competition.
const landOf = g => g.team_area === 'West Indies' ? g.team_area : ['England', 'Wales'].includes(g.country) ? 'England and Wales' : g.country;
// The records begin later at some grounds than at others, so the years are always the ground's own.
const years = (...kinds) => { const a = kinds.map(x => x.first.slice(0, 4)).sort()[0], b = kinds.map(x => x.last.slice(0, 4)).sort().at(-1); return [a, b]; };
const between = x => { const [a, b] = years(x); return a === b ? `from ${a}` : `between ${a} and ${b}`; };
const named = land => /^(West Indies|United )/.test(land) ? `the ${land}` : land;

export const counted = (g, file) => KINDS.some(k => fair(file?.grounds[g.id]?.[k.id]));

function tooFew({ one, many }, x) {
  if (!x?.matches) return `No ${one} here is on record ball by ball.`;
  const games = `${x.matches} ${x.matches === 1 ? one : many}`;
  if (x.matches < MATCHES) return `Only ${games} here ${x.matches === 1 ? 'is' : 'are'} on record ball by ball, ${between(x)}, too few for a fair count.`;
  if (x.wickets < WICKETS) return `Only ${x.wickets} wickets to bowlers are on record here, in ${games} ${between(x)}, too few for a fair count.`;
  return `In the ${games} here on record ${between(x)}, ${Math.round(x.unknown / x.wickets * 100)} in 100 of the wickets fell to bowlers of both kinds or of a style not known, too many for a fair count.`;
}

function bars(rows) {
  const box = el('div', '', 'shares'), others = rows.some(([, x]) => shares(x).unknown);
  box.setAttribute('role', 'img');
  box.setAttribute('aria-label', rows.map(([name, x]) => { const s = shares(x); return `${name}: spin ${some(s.spin, x.spin, x.wickets)}, pace ${some(s.pace, x.pace, x.wickets)} in 100.`; }).join(' '));
  box.append(el('span'), el('b', 'Spin', 'spin'), el('span', others ? 'Both, or not known' : '', others ? 'unknown' : ''), el('b', 'Pace', 'pace'));
  for (const [name, x] of rows) {
    const s = shares(x), bar = el('i');
    for (const k of ['spin', 'unknown', 'pace']) if (k === 'unknown' ? s.unknown : x[k]) { const part = el('u', '', k); part.style.flexGrow = x[k] / x.wickets; bar.append(part); }
    box.append(el('span', name), el('strong', brief(s.spin, x.spin, x.wickets)), bar, el('strong', brief(s.pace, x.pace, x.wickets)));
  }
  return box;
}

function share(kind, g, x, file) {
  const s = shares(x), land = landOf(g), whole = file.countries[land]?.[kind.id], out = [];
  let text = `In the ${x.matches} ${kind.many} here on record ${between(x)}, spin took ${some(s.spin, x.spin, x.wickets)} in 100 of the wickets that fell to bowlers and pace ${some(s.pace, x.pace, x.wickets)}.`;
  const alone = whole && whole.matches <= x.matches, beside = whole && !alone && fair(whole);
  if (alone) text += ` No other ground in ${named(land)} has a ${kind.one} on record.`;
  if (beside) text += ` ${kind.all(named(land))}, spin took ${some(shares(whole).spin, whole.spin, whole.wickets)}.`;
  out.push(el('p', text, 'said'), bars([['Here', x], ...(beside ? [[land, whole]] : [])]));
  out.push(el('small', `${number(x.wickets)} wickets here, ${dates(x.first, x.last)}.${s.unknown ? ` ${s.unknown} in 100 fell to bowlers of both kinds, or of a style not known.` : ''}`));
  return out;
}

export function scorebooks(g, file) {
  if (file === undefined) return []; // the site has no counts yet
  const out = [el('h3', 'What the scorebooks say', 'part')];
  if (!file) return [...out, el('p', 'The counts could not be loaded.', 'said')];
  const here = file.grounds[g.id] ?? {}, shown = KINDS.map(k => here[k.id]).filter(fair);
  if (KINDS.every(k => !here[k.id]?.matches)) return [...out, el('p', 'No Test or first-class match here is on record ball by ball, so there is nothing to count.', 'said'), credit()];
  if (shown.length) out.push(el('p', `Counted from ball-by-ball scorebooks, ${[...new Set(years(...shown))].join(' to ')}. It says what happened, not why.`, 'label'));
  for (const k of KINDS) out.push(...(fair(here[k.id]) ? share(k, g, here[k.id], file) : [el('p', tooFew(k, here[k.id]), 'said')]));
  return [...out, credit(shown.length)];
}

function credit(both) {
  const p = el('p', both ? 'Pace is fast and medium bowling. Run outs are not counted. ' : '', 'fine');
  p.append(away('Ball-by-ball records from Cricsheet', 'https://cricsheet.org/'), ', ', away('Open Data Commons Attribution Licence', 'https://opendatacommons.org/licenses/by/1-0/'), both ? '. Bowling styles mostly from ' : '.', ...(both ? [away('Wikipedia', 'https://en.wikipedia.org/'), '.'] : []));
  return p;
}
