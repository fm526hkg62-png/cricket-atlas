// Small helpers for building the page.
export const el = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.append(text); if (cls) e.className = cls; return e; };
export const away = (text, url) => { const a = el('a', text); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; };
export const button = (text, cls, press) => { const b = el('button', text, cls); b.addEventListener('click', press); return b; };
// Links to the places a fact came from: "source", or "source 1, source 2".
export const sources = list => (list ?? []).filter(u => /^http/.test(u)).flatMap((u, i, all) => [...(i ? [', '] : []), away(all.length > 1 ? `source ${i + 1}` : 'source', u)]);
