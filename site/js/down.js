// The door to the survey: the code of a ground comes with the first card that needs it, not with the site.
import { hasAerial } from './imagery.js';
import { SURVEYS, SPOTS } from './have.js';

let asked = null, code = null, set = null, waiting = null; // waiting: where a visitor is bound while the code is on its way

export const hasSurvey = id => hasAerial && SURVEYS.has(id);
export const hasSpots = id => SPOTS.has(id);
export const addGround = (map, list, events) => { set = [map, list, events]; };

const load = () => asked ??= import('./ground.js').then(m => { m.addGround(...set); return code = m; }).catch(e => { asked = null; throw e; });

// Everything a ground needs is fetched as soon as its card opens, so that it is here before the flight is over.
export const prepare = id => load().then(m => m.prepare(id));

export const down = () => Boolean(waiting || code?.down());
export async function enter(g, want = {}, jump = false) {
  if (code) return code.enter(g, want, jump);
  const mine = waiting = { want };
  try { await load(); } catch (e) { console.error(e); if (waiting === mine) { waiting = null; set[2].failed(); } return; }
  if (waiting !== mine) return;
  waiting = null;
  return code.enter(g, mine.want, jump);
}
export const leave = () => { waiting = null; code?.leave(); };
export const follow = want => { if (waiting) waiting.want = want; else code?.follow(want); };
export const where = () => waiting ? { ...waiting.want, view: waiting.want.view || 'light' } : code?.where() ?? {};
