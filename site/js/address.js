// The page's address says what is open, so any view can be shared and the back button steps back through them.
const KEYS = ['tour', 'stop', 'ground', 'stats', 'view', 'day', 'time', 'with', 'spot', 'shapes'];
const DOWN = KEYS.slice(4, 9); // what is open in the survey of a ground
// Grounds that turned out to be another ground on the list: links shared before still open.
const MOVED = {
  'palmerston-north-showgrounds': 'fitzherbert-park-palmerston-north',
  'town-emerald-hill': 'asylum-ground-yarra-bend',
  'winget-ground-gloucester': 'wagon-works-ground-gloucester',
  'army-sports-ground-rawalpindi': 'pindi-club-ground-rawalpindi',
  'centennial-park-marton': 'marton-park-marton',
  'central-provinces-gymkhana-ground-nagpur': 'vidarbha-cricket-association-ground-nagpur',
  'amar-singh-club-ground-srinagar': 'sher-i-kashmir-stadium-srinagar',
};

export function address(open) {
  const url = new URL(location.href);
  for (const k of KEYS) url.searchParams.delete(k);
  // A ground opened from a tour has its own address; the tour is kept beside it for the back button.
  if (open.ground) { url.searchParams.set('ground', open.ground); for (const k of DOWN) if (open[k]) url.searchParams.set(k, open[k]); }
  else if (open.tour) { url.searchParams.set('tour', open.tour); if (open.stop) url.searchParams.set('stop', open.stop); }
  else if (open.shapes) url.searchParams.set('shapes', open.shapes);
  else if (open.stats) url.searchParams.set('stats', open.stats);
  url.hash = '';
  return url.href;
}

export function opened() {
  if (history.state?.atlas) return history.state;
  const q = new URLSearchParams(location.search), stop = parseInt(q.get('stop'), 10), ground = q.get('ground') ?? '';
  return { atlas: true, tour: q.get('tour') ?? '', stop: stop > 0 ? stop : 0, ground: MOVED[ground] ?? ground, stats: q.has('stats') ? q.get('stats') === 'hosts' ? 'hosts' : 'tours' : '', shapes: q.has('shapes') ? q.get('shapes') === 'country' ? 'country' : 'size' : '', ...Object.fromEntries(DOWN.map(k => [k, q.get(k) ?? ''])) };
}

const same = (a, b) => KEYS.every(k => (a?.[k] || '') === (b?.[k] || ''));
let later = 0;
const stateOf = open => ({ atlas: true, tour: open.tour || '', stop: open.stop || 0, ground: open.ground || '', stats: open.stats || '', shapes: open.shapes || '', ...Object.fromEntries(DOWN.map(k => [k, open[k] || ''])) });

export function record(open) {
  clearTimeout(later);
  const state = stateOf(open);
  if (!same(state, opened())) history.pushState(state, '', address(state));
}

// Stops pass quickly during a film, and Safari refuses more than 100 address changes in 30 seconds.
export function amend(open) {
  clearTimeout(later);
  later = setTimeout(() => { const state = stateOf(open); history.replaceState(state, '', address(state)); }, 400);
}

export async function share(title, open, said) {
  const url = address(open);
  if (navigator.share && matchMedia('(pointer:coarse)').matches) {
    try { await navigator.share({ title, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); said('Link copied'); } catch { prompt('Copy this link', url); }
}
