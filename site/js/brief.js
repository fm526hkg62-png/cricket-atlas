// Scores in brief and the weather of each game. Both load after the first view; nothing waits for them.
import { loadCSV } from './csv.js';
import { dates } from './tours.js';

const el = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
const file = name => new URL(`../data/${name}`, import.meta.url);

let scores = {}, weather = new Map(), waiting = new Map(), unfolded = false;

let rows_ = null;
// The weather of every game, asked for once.
export const loadWeather = () => rows_ ??= loadCSV(file('weather.csv')).then(rows => { for (const d of rows) { if (!weather.has(d.match_id)) weather.set(d.match_id, []); weather.get(d.match_id).push(d); } }, e => { rows_ = null; throw e; });
export const weatherOf = id => weather.get(id);

export async function loadBriefs() {
  const ready = () => { for (const [box, id] of waiting) if (box.isConnected) fill(box, id); waiting = new Map(); };
  const [a] = await Promise.allSettled([fetch(file('scores.json')).then(r => r.ok ? r.json() : {}), loadWeather()]);
  if (a.status === 'fulfilled') scores = a.value;
  loaded = true; ready();
}
let loaded = false;

// The place for one game's score and weather. It stays empty where neither is on record.
// card: the address of the scorecard the game links to already.
// keep: on the film's card a visitor's choice to unfold it holds from stop to stop.
export function brief(id, card, keep = false) {
  const box = el('div', '', 'brief');
  box.keep = keep; box.card = card;
  if (loaded) fill(box, id); else waiting.set(box, id);
  return box;
}

function fill(box, id) {
  const s = scores[id], w = weather.get(id);
  if (!s && !w) return;
  const fold = el('details'), name = el('summary', s && w ? 'Score and weather' : s ? 'Score in brief' : 'Weather');
  const inside = () => { if (fold.children.length === 1) fold.append(...(s ? score(s, box.card) : []), ...(w ? sky(w) : [])); };
  fold.append(name);
  if (box.keep && unfolded) { fold.open = fold.kept = true; inside(); }
  fold.addEventListener('toggle', () => { inside(); if (box.keep) unfolded = fold.open; });
  box.replaceChildren(fold);
}

// A name and its figures stay on one line.
const listed = (pairs = []) => pairs.flatMap(([who, what], i) => [...(i ? [', '] : []), el('span', `${who} ${what}`, 'whole')]);

// The libraries of old newspapers that a score may be read from.
const LIBRARIES = [[/^https?:\/\/paperspast\.natlib\.govt\.nz\//, 'Papers Past'], [/^https?:\/\/(trove\.nla\.gov\.au\/|nla\.gov\.au\/nla\.news-article)/, 'Trove']];
const library = url => LIBRARIES.find(([at]) => at.test(url))?.[1];

// "The newspaper report, on Papers Past. A second report." A further report names its library only where that is another one.
function reports(source, also = []) {
  const p = el('p', '', 'best reports');
  [source, ...also].forEach((url, i) => {
    const on = library(url);
    p.append(i ? ' ' : '', away(['The newspaper report', 'A second report', 'A third report'][i], url), on && (!i || on !== library(source)) ? `, on ${on}.` : '.');
  });
  return p;
}

function score({ innings, toss, umpires, order, source, also }, card) {
  const ol = el('ol', '', 'innings');
  for (const x of innings) {
    const li = el('li'), top = el('p');
    top.append(el('strong', x.how === 'forfeited' ? x.side : `${x.side} ${x.total}`), x.how ? `${/^(\d|wickets)/.test(x.how) ? ',' : ''} ${x.how}` : '');
    li.append(top);
    const bat = listed(x.bat), bowl = listed(x.bowl);
    if (bat.length || bowl.length) { const p = el('p', '', 'best'); p.append(...bat, bat.length && bowl.length ? '; ' : '', ...bowl); li.append(p); }
    ol.append(li);
  }
  const more = [order === false && 'The order of the innings is not on record.', toss && `Toss: ${toss}.`, umpires && `Umpires: ${umpires}.`].filter(Boolean).join(' ');
  const out = more ? [ol, el('p', more, 'best')] : [ol];
  if (library(source)) return [...out, reports(source, also)];
  // Without a scorecard of its own, or with one behind a subscription, the game links to the free card the score was read from.
  if (!card || /cricketarchive\./.test(card)) { const p = el('p', '', 'best'); p.append(away(/acscricket\.com/.test(source) ? 'The printed scorecard' : 'The full scorecard', source)); out.push(p); }
  return out;
}

const away = (text, url) => { const a = el('a', text); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; };
const number = (text, digits = 0) => text === '' ? null : (+text).toFixed(digits).replace(/^-0$/, '0');
const word = mm => mm <= 5 ? 'Some rain' : 'Wet';

function sky(days) {
  const table = el('table', '', 'sky'), head = el('tr'), body = el('tbody'), top = el('thead'), credit = el('p', 'Estimated weather for the whole day. ', 'best');
  for (const h of ['Day', 'High °C', 'Low °C', 'Rain', 'Top wind', 'Sun']) { const th = el('th', h); th.scope = 'col'; head.append(th); }
  top.append(head);
  for (const d of days) {
    const tr = el('tr'), cell = (n, unit) => el('td', n === null ? '–' : n + unit), mm = d.rain === '' ? null : +d.rain;
    const rain = el('td', mm === null ? '–' : mm < 0.5 ? 'Dry' : '');
    if (mm >= 0.5) rain.append(el('span', `${word(mm)},`, 'whole'), ' ', el('span', `${number(d.rain, mm < 10 ? 1 : 0)} mm`, 'whole'));
    const day = el('th', dates(d.date).replace(/ \d{4}$/, '').replace(/^(\d+ \w{3})\w*$/, '$1')); day.scope = 'row';
    tr.append(day, cell(number(d.tmax), '°'), cell(number(d.tmin), '°'), rain,
      cell(d.wind === '' ? null : Math.round(d.wind * 0.621371), ' mph'), cell(d.sun === '' ? null : number(d.sun), ' h'));
    body.append(tr);
  }
  table.append(top, body);
  credit.append(away('Weather data by Open-Meteo.com', 'https://open-meteo.com/'));
  return [table, credit];
}
