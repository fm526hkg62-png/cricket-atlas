// The swing readout: which way the hour's wind should help a new ball bowled from each end, worked out from the pitch line and the weather records.
// Its rules are in the project's contract, tested against the research: swing through the air only, never how far a ball will move, nothing about the pitch.
import { apart, eight, slant, wrap } from './geo.js';
import { button, el, sources } from './dom.js';

const COUNTS = 10, BREATH = 5; // km/h: along or across the pitch before it counts, and in all before it is a breeze
const HIGH = 500;           // metres above the sea before thin air is worth a word
const FIRST = 9, LAST = 19; // hours on file
const HOURS = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i), rad = Math.PI / 180;
export const mph = kmh => Math.round(kmh * 0.621371);
const oclock = h => `${String(h).padStart(2, '0')}:00`;

/* ---------- The sums ---------- */

// The wind seen by a bowler running in from an end. from: where the wind comes from. towards: which way that end lies from the middle.
// head: in the bowler's face, km/h. leg: across from the leg side of the batsman, km/h. at: the way it comes, in degrees round from straight ahead, by the leg side.
export function windFrom(end, from, speed, left) {
  const t = wrap(from - (end + 180)), at = left ? wrap(360 - t) : t; // the leg side of a right-hander lies on the bowler's right
  return { head: speed * Math.cos(t * rad), leg: speed * Math.sin(at * rad), at };
}

const PLACES = [[60, 'fine leg'], [120, 'square leg'], [150, 'mid-wicket'], [180, 'mid-on'], [210, 'mid-off'], [240, 'extra cover'], [300, 'point'], [360, 'third man']];
export const placeAt = at => PLACES.find(([to]) => at < to)[1];

// How much thinner the air is than at the coast, by the height alone.
export const thinner = height => 1 - (1 - 2.25577e-5 * height) ** 5.25588;

/* ---------- The words ---------- */

// from is null where the usual wind of an hour has no usual direction.
export function endWords(end, from, speed, left) {
  if (speed < BREATH) return 'Hardly a breath of wind.';
  if (from === null) return speed < COUNTS ? 'A light breeze from no settled quarter, too light to count on.' : 'At this hour the wind has no usual quarter, so neither end can be read.';
  if (speed < COUNTS) return `A light breeze from the ${eight(from)}, too light to count on.`;
  const { head, leg, at } = windFrom(end, from, speed, left), out = [], bat = left ? 'left' : 'right', most = Math.abs(leg) < COUNTS && (at < 15 || at > 345 || apart(at, 180) < 15);
  if (head >= COUNTS) out.push(most ? 'Into the wind, which blows straight down the pitch into the bowler’s face.' : 'Into the wind.');
  if (head <= -COUNTS) out.push(most ? 'With the wind straight behind.' : 'With the wind behind.');
  if (Math.abs(leg) >= COUNTS) out.push(`The cross-breeze from ${placeAt(at)} should help the ${leg > 0 ? 'outswinger' : 'inswinger'} to a ${bat}-hander and work against the ${leg > 0 ? 'inswinger' : 'outswinger'}.`);
  return out.join(' ') || `A breeze of ${mph(speed)} mph from the ${eight(from)}, slanting across the pitch: not enough either way to count on.`;
}

export const airWords = height => height >= HIGH ? `At ${Math.round(height).toLocaleString('en-GB')} m the air is about ${Math.round(thinner(height) * 100)}% thinner than at the coast, and thin air gives the ball less to swing on.` : '';

export const RINGED = 'Stands ring this field, so the breeze in the middle is likely to be weaker and less steady than the records say.';

// day: { 9: { from, speed, temp, damp }, … }. sea: { bearing, km } or nothing, and named: true where and when a source tells of a sea breeze. usual: the average of a month, which smooths a change out, and not the record of one day.
export function peakWords(day, bearing, sea, usual) {
  const on = HOURS.filter(h => day[h]), set = on.filter(h => day[h].from !== null), out = [], is = usual ? 'is' : 'was', does = (now, then) => usual ? `usually ${now}` : then, top = (list, f) => list.reduce((m, h) => m === null || f(h) > f(m) ? h : m, null);
  if (bearing !== null && set.length) {
    const across = h => Math.abs(day[h].speed * Math.sin((day[h].from - bearing) * rad)), h = top(set, across);
    if (across(h) >= COUNTS) out.push(`The cross-breeze ${is} strongest at about ${oclock(h)}, at ${mph(across(h))} mph.`);
  }
  // The breeze turns and freshens: 40 degrees round and at least 4 km/h stronger inside two hours, or four in the usual figures.
  const span = usual ? 4 : 2, turn = set.find(h => set.includes(h - span) && apart(day[h].from, day[h - span].from) >= 40 && day[h].speed >= day[h - span].speed + 4 && day[h].speed >= COUNTS);
  if (turn) {
    const to = eight(day[turn].from), when = `by about ${oclock(turn)}`, side = sea ? apart(day[turn].from, sea.bearing) : 180;
    // Where a source tells of it, any wind from the seaward half will do: the Fremantle Doctor comes from well to the south of the nearest shore.
    out.push(sea?.named && side < 90 ? `A sea breeze ${does('arrives', 'arrived')} ${when}, from the ${to}.`
      : sea && sea.km <= 40 && side <= 60 ? `The breeze ${does('turns', 'turned')} to come off the sea ${when}, from the ${to}.`
      : `The breeze ${does('turns', 'turned')} to the ${to} and ${usual ? 'freshens' : 'freshened'} ${when}.`);
  }
  const damp = on.filter(h => day[h].damp !== null);
  if (damp.length > 1) { const h = top(damp, h => day[h].damp); out.push(`The air ${is} dampest at about ${oclock(h)}, at ${Math.round(day[h].damp)}% humidity. Bowlers have always fancied damp air, but experiments have not found that it makes the ball swing.`); }
  return out.join(' ');
}

export const LABEL = 'Worked out from the pitch line and the weather records. It is about swing through the air with a newish ball. Nothing here says how the pitch plays.';

/* ---------- The panel ---------- */

let left = false; // the batsman chosen holds from ground to ground

// ends: [{ name: 'the Pavilion End', towards }] or none. day, height, sea: as above. bearing: of the pitch, or null. why: the key's entry on bowling into the wind, if it has one.
// enclosed: stands ring the field. go(minutes): the visitor pressed the strip at that time.
// Returns the box and two ways to move it: at(hour) for the words, and head(minutes) for the marker on the strip.
// instead: what stands in for the records of a match day that has none.
export function swingPanel({ ends, day, usual, instead, height, sea, bearing, why, enclosed, go }) {
  const box = el('section', '', 'swing'), rows = [], air = el('p', airWords(height ?? 0), 'swingAir'), top = el('div', '', 'swingTop'), chart = el('div', '', 'dayStrip');
  const read = Boolean(ends.length);
  let hour = 14, from = 0;
  top.append(el('h3', read ? 'Swing through the air' : 'The air through the day'));
  if (read) {
    const pick = el('div', '', 'pair'); pick.setAttribute('role', 'group'); pick.setAttribute('aria-label', 'Batsman');
    for (const [k, name] of [[false, 'Right-hander'], [true, 'Left-hander']]) { const b = button(name, '', () => { left = k; for (const x of pick.children) x.setAttribute('aria-pressed', String(x === b)); say(); draw(); }); b.setAttribute('aria-pressed', String(left === k)); pick.append(b); }
    top.append(pick);
  }
  const list = el('dl', '', 'fromEnds');
  for (const e of ends) { const dd = el('dd'), dt = el('dt', `From ${e.name}`); list.append(dt, dd); rows.push([e, dd, dt]); }
  const peaks = el('p', peakWords(day, bearing, sea, usual), 'peaks'), label = el('p', LABEL, 'swingLabel');
  let whose = null;
  if (read) {
    whose = el('div', '', 'pair'); whose.setAttribute('role', 'group'); whose.setAttribute('aria-label', 'Show the day from this end');
    ends.forEach((e, i) => { const b = button(e.name.replace(/^the /, '').replace(/^./, c => c.toUpperCase()), '', () => { from = i; for (const x of whose.children) x.setAttribute('aria-pressed', String(x === b)); draw(); }); b.setAttribute('aria-pressed', String(!i)); whose.append(b); });
  }
  box.append(top, ...(instead ? [el('p', instead)] : []), ...(enclosed ? [el('p', RINGED)] : []), ...(read ? [list] : []), ...(air.textContent ? [air] : []), ...(read ? [label] : []), ...(whose ? [whose] : []), chart, peaks);

  function say() {
    const x = day[hour];
    for (const [e, dd] of rows) {
      dd.replaceChildren(x ? endWords(e.towards, x.from, x.speed, left) : 'No wind is on file for this hour.');
      if (why && x && x.from !== null && x.speed >= COUNTS && windFrom(e.towards, x.from, x.speed, left).head >= COUNTS) { const small = el('small', ` ${why.text} `); small.append(...sources(why.sources)); dd.append(small); }
    }
    // What is the same from both ends is said once.
    const same = rows.length === 2 && rows[0][1].textContent === rows[1][1].textContent;
    if (rows.length) { rows[0][2].textContent = same ? 'From either end' : `From ${ends[0].name}`; rows[1][1].hidden = rows[1][2].hidden = same; }
    now();
  }

  /* The strip: three small charts over the hours, one measure each. */
  const S = 'http://www.w3.org/2000/svg', W = 330, L = 96, R = 52, one = (W - L - R) / (HOURS.length - 1), X = h => L + (h - FIRST) * one;
  let marker, values = [];
  const svg = (tag, more, text) => { const e = document.createElementNS(S, tag); for (const [k, v] of Object.entries(more)) e.setAttribute(k, v); if (text) e.textContent = text; return e; };

  function draw() {
    const tracks = [];
    if (read) tracks.push({ name: 'Cross-breeze', tall: 56, of: h => day[h] && day[h].from !== null ? windFrom(ends[from].towards, day[h].from, day[h].speed, left).leg : null, bars: true, says: v => Math.abs(v) < 1 ? 'none' : `${mph(Math.abs(v))} mph` });
    const warm = v => `${Math.round(v)}°`, some = k => HOURS.some(h => day[h]?.[k] != null);
    if (some('temp')) tracks.push({ name: 'Temperature', tall: 30, of: h => day[h]?.temp ?? null, says: warm, least: 3 });
    if (some('damp')) tracks.push({ name: 'Humidity', tall: 30, of: h => day[h]?.damp ?? null, says: v => `${Math.round(v)}%`, range: [0, 100] });
    chart.replaceChildren(); values = []; if (!tracks.length) return;
    const H = tracks.reduce((n, t) => n + t.tall + 8, 18), g = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `The hours of the day, 09:00 to 19:00: ${tracks.map(t => t.name.toLowerCase()).join(', ')}. The words below name the peaks.` }); let y = 4;
    const crest = (t, v) => HOURS.reduce((m, h) => v[h] !== null && (m === null || Math.abs(v[h]) > Math.abs(v[m])) ? h : m, null);
    for (const t of tracks) {
      const v = Object.fromEntries(HOURS.map(h => [h, t.of(h)])), on = HOURS.filter(h => v[h] !== null), peak = crest(t, v);
      g.append(svg('text', { x: 0, y: y + t.tall / 2 + (t.bars ? -10 : 4), class: 'name' }, t.name));
      if (t.bars) {
        const most = Math.max(COUNTS * 1.5, ...on.map(h => Math.abs(v[h]))), mid = y + t.tall / 2;
        g.append(svg('text', { x: 0, y: mid + 4, class: 'side' }, '▲ from leg'), svg('text', { x: 0, y: mid + 18, class: 'side' }, '▼ from off'), svg('line', { x1: X(FIRST) - 6, x2: X(LAST) + 6, y1: mid, y2: mid, class: 'base' }));
        for (const h of on) { const tall = Math.max(1, Math.abs(v[h]) / most * (t.tall / 2 - 1)); g.append(svg('rect', { x: X(h) - 4, y: v[h] > 0 ? mid - tall : mid, width: 8, height: tall, rx: 1.5, class: `${v[h] > 0 ? 'leg' : 'off'}${h === peak ? ' peak' : ''}` })); }
      } else {
        const mean = (Math.max(...on.map(h => v[h])) + Math.min(...on.map(h => v[h]))) / 2, half = Math.max(t.least ?? 0, (Math.max(...on.map(h => v[h])) - Math.min(...on.map(h => v[h]))) / 2 + 0.5), [lo, hi] = t.range ?? [mean - half, mean + half], Y = x => y + t.tall - 3 - (x - lo) / (hi - lo) * (t.tall - 6);
        g.append(svg('line', { x1: X(FIRST) - 6, x2: X(LAST) + 6, y1: y + t.tall, y2: y + t.tall, class: 'base' }));
        if (on.length) g.append(svg('path', { d: 'M' + on.map(h => `${X(h).toFixed(1)} ${Y(v[h]).toFixed(1)}`).join('L'), class: 'run' }), svg('circle', { cx: X(peak), cy: Y(v[peak]), r: 3.5, class: 'top' }));
      }
      const says = svg('text', { x: W, y: y + t.tall / 2 + 4, class: 'value' }); g.append(says); values.push([says, v, t]);
      y += t.tall + 8;
    }
    for (const h of [9, 12, 15, 18]) g.append(svg('text', { x: X(h), y: H - 3, class: 'hour' }, String(h).padStart(2, '0')));
    marker = svg('line', { y1: 0, y2: H - 14, class: 'marker' }); g.append(marker); chart.append(g);
    g.addEventListener('click', e => { const b = g.getBoundingClientRect(), h = FIRST + ((e.clientX - b.left) / b.width * W - L) / one; if (h > FIRST - 0.5) go?.(Math.round(h * 60)); });
    now();
  }
  let minutes = 14 * 60;
  function now() {
    if (!marker) return;
    const x = X(Math.max(FIRST, Math.min(LAST, minutes / 60))); marker.setAttribute('x1', x); marker.setAttribute('x2', x);
    for (const [e, v, t] of values) e.textContent = v[hour] === null ? '–' : t.says(v[hour]);
  }
  draw();
  return { box, at: h => { hour = h; say(); }, head: m => { minutes = m; now(); } };
}
