// The wall of shapes: every surveyed field on one page at one scale.
import { fingerprint, northUp, shapes } from './marks.js';

const $ = id => document.getElementById(id);
const el = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
const area = s => { const r = northUp(s); let sum = 0; r.forEach(([x, y], i) => { const [a, b] = r[(i + 1) % r.length]; sum += x * b - a * y; }); return Math.abs(sum) / 2; };

let grounds, told, sort = '';
export const wall = () => sort;

export function addWall(list, events) {
  grounds = list; told = events;
  $('wallClose').addEventListener('click', () => told.close());
  $('wallSort').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.sort !== sort) { drawWall(b.dataset.sort); told.changed(); } });
  $('wallAll').addEventListener('click', e => { const b = e.target.closest('button'); if (b) told.open(b.dataset.id); });
}

export function closeWall() { if (!sort) return; sort = ''; $('wall').hidden = true; document.body.classList.remove('walled'); }

export async function drawWall(by) {
  sort = by === 'country' ? 'country' : 'size';
  $('wall').hidden = false; document.body.classList.add('walled');
  for (const b of $('wallSort').children) b.setAttribute('aria-pressed', String(b.dataset.sort === sort));
  const all = await shapes(), mine = sort;
  if (!mine) return;
  const list = grounds.filter(g => all[g.id]).map(g => ({ g, s: all[g.id], size: area(all[g.id]) })), out = document.createDocumentFragment();
  $('wallSays').textContent = `${list.length} field${list.length === 1 ? '' : 's'} surveyed so far, each drawn to the same scale with north at the top and its 22-yard pitch where that is known.`;
  const card = ({ g, s, size }) => {
    const li = el('li'), b = el('button'); b.dataset.id = g.id;
    b.append(fingerprint(s, 105), el('span', g.name_original || g.name_current), el('small', `${g.town.split(',')[0]}, ${(size / 4046.856).toFixed(1)} acres`)); li.append(b); return li;
  };
  const row = items => { const ul = el('ul'); ul.append(...items.map(card)); return ul; };
  if (mine === 'size') out.append(row(list.sort((a, b) => a.size - b.size)));
  else for (const c of [...new Set(list.map(x => x.g.team_area))].sort()) out.append(el('h3', c), row(list.filter(x => x.g.team_area === c).sort((a, b) => a.size - b.size)));
  $('wallAll').replaceChildren(out);
}
