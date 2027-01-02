// The pitch itself: what written sources say of it, and how the wickets that fell on it were shared between spin and pace.
// A count says what happened. Nothing here is worked out about how a pitch should play.
import { away, el, sources } from './dom.js';
import { dates } from './tours.js';

const MATCHES = 5, WICKETS = 150, UNKNOWN = 5; // the least on record, and the most in 100 whose bowler's style is not known, for a fair share
const KINDS = [
  { id: 'test', one: 'Test', many: 'Tests', all: land => `At all Test grounds in ${land}` },
  { id: 'first_class', one: 'first-class match', many: 'first-class matches', all: land => `In first-class matches at all grounds in ${land}` },
];

/* ---------- What is written ---------- */

export function written(notes, unread, counted) {
  const list = ['soil', 'reputation'].flatMap(kind => notes.filter(n => n.about === 'pitch' && n.kind === kind));
  const out = [el('h3', 'What is written', 'part')];
  if (!list.length) return [...out, el('p', unread ? 'The notes on this pitch could not be loaded.' : counted ? 'Nothing is on record about the soil of this square or its reputation.' : 'Nothing is on record about how this pitch plays.', 'said')];
  const box = el('dl', '', 'readings');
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
// Shares in 100, whole numbers that come to 100 with what is left for the bowlers of unknown style.
export function shares(x) {
  const of = n => Math.round(n / x.wickets * 100), spin = of(x.spin), pace = Math.min(of(x.pace), 100 - spin);
  return { spin, pace, unknown: x.unknown ? 100 - spin - pace : 0 };
}
const some = (n, count, all) => !n && count ? 'fewer than 1' : n === 100 && count < all ? 'over 99' : n;
const brief = (...a) => String(some(...a)).replace('fewer than ', '<').replace('over ', '>');
const number = n => n.toLocaleString('en-GB');
// The islands of the West Indies are compared together: most have a single Test ground.
const landOf = g => g.team_area === 'West Indies' ? g.team_area : g.country;
const named = land => /^(West Indies|United )/.test(land) ? `the ${land}` : land;

export const counted = (g, file) => KINDS.some(k => fair(file?.grounds[g.id]?.[k.id]));

function tooFew({ one, many }, x, since) {
  if (!x?.matches) return `No ${one} here since ${since} is on record ball by ball.`;
  const games = `${x.matches} ${x.matches === 1 ? one : many}`;
  if (x.matches < MATCHES) return `Only ${games} here since ${since} ${x.matches === 1 ? 'is' : 'are'} on record ball by ball, too few for a fair count.`;
  if (x.wickets < WICKETS) return `Only ${x.wickets} wickets to bowlers are on record here, in ${games} since ${since}, too few for a fair count.`;
  return `In ${games} here since ${since}, ${Math.round(x.unknown / x.wickets * 100)} in 100 of the wickets fell to bowlers whose style is not on record, too many for a fair count.`;
}

function bars(rows) {
  const box = el('div', '', 'shares'), others = rows.some(([, x]) => x.unknown);
  box.setAttribute('role', 'img');
  box.setAttribute('aria-label', rows.map(([name, x]) => { const s = shares(x); return `${name}: spin ${some(s.spin, x.spin, x.wickets)}, pace ${some(s.pace, x.pace, x.wickets)} in 100.`; }).join(' '));
  box.append(el('span'), el('b', 'Spin', 'spin'), el('span', others ? 'Not known' : '', others ? 'unknown' : ''), el('b', 'Pace', 'pace'));
  for (const [name, x] of rows) {
    const s = shares(x), bar = el('i');
    for (const k of ['spin', 'unknown', 'pace']) if (x[k]) { const part = el('u', '', k); part.style.flexGrow = x[k] / x.wickets; bar.append(part); }
    box.append(el('span', name), el('strong', brief(s.spin, x.spin, x.wickets)), bar, el('strong', brief(s.pace, x.pace, x.wickets)));
  }
  return box;
}

function share(kind, g, x, file) {
  const s = shares(x), land = landOf(g), whole = file.countries[land]?.[kind.id], out = [], since = file.from;
  let text = `In ${x.matches} ${kind.many} on record here since ${since}, spin took ${some(s.spin, x.spin, x.wickets)} in 100 of the wickets that fell to bowlers and pace ${some(s.pace, x.pace, x.wickets)}.`;
  const alone = whole && whole.matches <= x.matches, beside = whole && !alone && fair(whole);
  if (alone) text += ` No other ground in ${named(land)} has a ${kind.one} on record since then.`;
  if (beside) text += ` ${kind.all(named(land))} spin took ${some(shares(whole).spin, whole.spin, whole.wickets)}.`;
  out.push(el('p', text, 'said'), bars([['Here', x], ...(beside ? [[land, whole]] : [])]));
  out.push(el('small', `${number(x.wickets)} wickets here, ${dates(x.first, x.last)}.${s.unknown ? ` ${s.unknown} in 100 fell to bowlers whose style is not on record.` : ''}`));
  return out;
}

export function scorebooks(g, file) {
  const out = [el('h3', 'What the scorebooks say', 'part')];
  if (!file) return [...out, el('p', 'The counts could not be loaded.', 'said')];
  const here = file.grounds[g.id] ?? {}, since = file.from;
  if (KINDS.every(k => !here[k.id]?.matches)) return [...out, el('p', `No Test or first-class match here since ${since} is on record ball by ball, so there is nothing to count.`, 'said'), credit()];
  if (counted(g, file)) out.push(el('p', `Counted from ball-by-ball scorebooks since ${since}. It says what happened, not why.`, 'label'));
  for (const k of KINDS) out.push(...(fair(here[k.id]) ? share(k, g, here[k.id], file) : [el('p', tooFew(k, here[k.id], since), 'said')]));
  return [...out, credit(counted(g, file))];
}

function credit(both) {
  const p = el('p', both ? 'Pace is fast and medium bowling. Run outs are not counted. ' : '', 'fine');
  p.append(away('Ball-by-ball records from Cricsheet', 'https://cricsheet.org/'), ', ', away('Open Data Commons Attribution Licence', 'https://opendatacommons.org/licenses/by/1-0/'), '.');
  return p;
}
