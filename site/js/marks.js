// The fingerprint of a ground: its outline, its pitch line and a north tick, every ground at one scale.
import { bearing, plane, step } from './geo.js';
const NS = 'http://www.w3.org/2000/svg', HALF = 125; // metres from the middle to the side of the drawing

let asked;
// Every surveyed outline, loaded the first time it is wanted.
export const shapes = () => asked ??= fetch(new URL('../data/shapes.json', import.meta.url)).then(r => r.ok ? r.json() : {}).catch(e => { console.error(e); asked = null; return {}; });

// The outline of one ground from its own survey, as shapes.json has it: in metres round the pitch, the pitch line running up the page.
export function outline({ boundary, pitch, centre }) {
  if (!boundary) return null;
  const { to } = plane(pitch?.centre ?? centre), turn = pitch?.bearing ?? 0;
  return { ring: boundary.ring.map(p => { const q = to(p); return step(bearing(q) - turn, Math.hypot(...q)); }), pitch: Boolean(pitch), bearing: pitch?.bearing ?? null };
}

// The outline with north at the top, in metres round the pitch.
export const northUp = s => s.ring.map(([x, y]) => step(s.bearing ?? 0, y, step((s.bearing ?? 0) + 90, x)));

export function fingerprint(s, half = HALF) {
  const svg = document.createElementNS(NS, 'svg'), add = (tag, more) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(more)) e.setAttribute(k, v); svg.append(e); }, ring = northUp(s);
  const xs = ring.map(p => p[0]), ys = ring.map(p => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  svg.setAttribute('viewBox', `${-half} ${-half} ${half * 2} ${half * 2}`); svg.setAttribute('class', 'print'); svg.setAttribute('aria-hidden', 'true');
  const at = ([x, y]) => `${(x - cx).toFixed(1)} ${(cy - y).toFixed(1)}`, top = Math.max(...ys) - cy;
  add('path', { class: 'edge', d: `M${ring.map(at).join('L')}Z` });
  add('path', { class: 'north', d: `M0 ${(-top - 5).toFixed(1)}v-14` });
  if (s.pitch) add('path', { class: 'pitch', d: `M${at(step(s.bearing, 10.06))}L${at(step(s.bearing + 180, 10.06))}` });
  return svg;
}
