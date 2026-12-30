// Photo credits and the full-screen viewer with zoom.
const $ = id => document.getElementById(id);

function link(text, href) {
  const a = document.createElement('a');
  a.textContent = text; a.href = href; a.target = '_blank'; a.rel = 'noopener';
  return a;
}

// "Caption. Photo: Author, licence, source."
export function creditFor(g) {
  const out = document.createDocumentFragment();
  if (g.photo_caption) out.append(g.photo_caption + ' ');
  out.append(`Photo: ${g.photo_author}, `, g.photo_licence_url ? link(g.photo_licence, g.photo_licence_url) : g.photo_licence, ', ', link('source', g.photo_source_url));
  return out;
}

const view = { scale: 1, x: 0, y: 0 };
const touches = new Map();
let pinch = null, lastTap = 0;

const stage = () => $('stage'), image = () => $('stage').firstElementChild;

function draw() {
  const { clientWidth: w, clientHeight: h } = stage();
  view.scale = Math.min(8, Math.max(1, view.scale));
  view.x = Math.min(0, Math.max(w - w * view.scale, view.x));
  view.y = Math.min(0, Math.max(h - h * view.scale, view.y));
  image().style.transform = `translate(${view.x}px,${view.y}px) scale(${view.scale})`;
}

// Zoom while the point under (px, py) stays still.
function zoom(factor, px = stage().clientWidth / 2, py = stage().clientHeight / 2) {
  const next = Math.min(8, Math.max(1, view.scale * factor)), k = next / view.scale;
  view.x = px - (px - view.x) * k; view.y = py - (py - view.y) * k; view.scale = next;
  draw();
}

export function openViewer(g, folder = 'img/photos/') {
  image().src = folder + g.photo_file;
  image().alt = g.photo_caption || g.name;
  $('viewerCredit').replaceChildren(`${g.name}. `, creditFor(g));
  Object.assign(view, { scale: 1, x: 0, y: 0 });
  touches.clear(); pinch = null;
  $('viewer').showModal();
  draw();
}

function spread() {
  const [a, b] = [...touches.values()];
  return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

$('stage').addEventListener('pointerdown', e => {
  stage().setPointerCapture(e.pointerId);
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  pinch = touches.size === 2 ? spread() : null;
  if (touches.size === 1) {
    if (e.timeStamp - lastTap < 300) { zoom(view.scale > 1.05 ? 0 : 2.5, e.clientX, e.clientY); lastTap = 0; } else lastTap = e.timeStamp;
  }
});
$('stage').addEventListener('pointermove', e => {
  const t = touches.get(e.pointerId); if (!t) return;
  const dx = e.clientX - t.x, dy = e.clientY - t.y;
  t.x = e.clientX; t.y = e.clientY;
  if (touches.size === 1) { view.x += dx; view.y += dy; draw(); }
  else if (touches.size === 2 && pinch) {
    const now = spread();
    view.x += now.x - pinch.x; view.y += now.y - pinch.y;
    zoom(now.d / pinch.d, now.x, now.y); pinch = now;
  }
  if (Math.hypot(dx, dy) > 6) lastTap = 0;
});
for (const type of ['pointerup', 'pointercancel']) $('stage').addEventListener(type, e => { touches.delete(e.pointerId); pinch = null; });
$('stage').addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY / 400), e.clientX, e.clientY); }, { passive: false });
$('zoomIn').addEventListener('click', () => zoom(1.6));
$('zoomOut').addEventListener('click', () => zoom(1 / 1.6));
$('viewerClose').addEventListener('click', () => $('viewer').close());
$('viewer').addEventListener('close', () => { image().removeAttribute('src'); });
addEventListener('resize', () => $('viewer').open && draw());
