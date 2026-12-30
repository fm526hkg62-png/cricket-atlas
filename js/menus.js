// The menus over the lists. Each one offers only what the other choices leave, so no two of them lead to an empty list.
const $ = id => document.getElementById(id);
const picks = { country: '', year: '', visitor: '', host: '' };
const TOUR = { year: t => String(t.year), visitor: t => t.visitor, host: t => t.host };

// The West Indies can be picked whole or by one of its countries.
const inCountry = g => !picks.country || g.team_area === picks.country || g.country === picks.country;
const onTour = (t, except) => Object.keys(TOUR).every(k => k === except || !picks[k] || TOUR[k](t) === picks[k]);

export const pickGrounds = list => list.filter(inCountry);
export const pickTours = list => list.filter(t => onTour(t));
export const picked = view => (view === 'grounds' ? ['country'] : Object.keys(TOUR)).some(k => picks[k]);
export function clearPicks(view) { for (const k of view === 'grounds' ? ['country'] : Object.keys(TOUR)) picks[k] = ''; }

// A choice stays on its menu even when the year slider leaves nothing of it.
function fill(key, first, names, groups = []) {
  const box = $('pick-' + key), known = [names, ...groups.map(g => g.names)].flat(), all = [...known];
  if (picks[key] && !known.includes(picks[key])) { names = [...names, picks[key]]; all.push(picks[key]); }
  const now = all.join('|');
  if (box.dataset.now !== now) {
    box.replaceChildren(new Option(first, ''), ...names.map(n => new Option(n, n)), ...groups.filter(g => g.names.length).map(g => {
      const group = document.createElement('optgroup'); group.label = g.label; group.append(...g.names.map(n => new Option(n, n))); return group;
    }));
    box.dataset.now = now;
  }
  box.value = picks[key];
}

const names = (list, of) => [...new Set(list.map(of))].sort((a, b) => a.localeCompare(b));

export function fillGrounds(list) {
  fill('country', 'All', names(list, g => g.team_area), [{ label: 'In the West Indies', names: names(list.filter(g => g.team_area === 'West Indies'), g => g.country) }]);
}

export function fillTours(list) {
  for (const k of Object.keys(TOUR)) { const all = names(list.filter(t => onTour(t, k)), TOUR[k]); fill(k, 'All', k === 'year' ? all.reverse() : all); }
}

export function addMenus(changed) {
  for (const k of Object.keys(picks)) $('pick-' + k).addEventListener('change', e => { picks[k] = e.target.value; changed(k, picks[k]); });
}
