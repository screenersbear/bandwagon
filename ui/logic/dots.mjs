// EVERY SCRAP IS A DOT (the Dots look, Starky's pick on 2026-12-02, after the Walter Marti-Süess card and the split
// circles grid). The colour is the shelf, the cut is the kind, and a pinned scrap has one ink hairline through it at
// 45 degrees. Pure data and SVG strings; the styles only place them.
//   a line (note)      a full dot
//   points             a thin ring with a small dot in its centre
//   a checklist (list) a thin ring with its left half filled
//   a page             a thick ring

export const INK = '#313D45';
export const PAPER = '#FAFAF7';

// One colour per shelf. A shelf Mother or he named gets the slate, and its name is always written beside it.
export const SHELF_DOTS = Object.freeze({
  'Clients & calls': '#A1062A',
  'Shoots & looks': '#FF8A3D',
  Video: '#0A4FD6',
  Writing: '#13803F',
  Apps: INK,
  'Lists & errands': '#FFD100',
  Ideas: '#14BFA0',
});
export const OWN_SHELF = '#6B7780';
// Mango is light on paper: its thin parts (a list's ring) are drawn a step darker so they still read on a phone.
const THIN = { '#FFD100': '#F2B600' };

export const dotColor = (shelf) => SHELF_DOTS[shelf] ?? (shelf ? OWN_SHELF : SHELF_DOTS.Ideas);

export const CUTS = Object.freeze({ note: 'full', points: 'dot', list: 'half', page: 'ring' });
export const cutOf = (kind) => CUTS[kind] ?? 'full';
export const KIND_WORDS = Object.freeze({ full: 'a line', dot: 'points', half: 'a checklist', ring: 'a page' });
// The four kinds in the order he reads them (the kind picker, the key): the stored word, its cut, its name.
export const KINDS_SHOWN = Object.freeze(['note', 'points', 'list', 'page'].map((kind) => ({ kind, cut: CUTS[kind], name: KIND_WORDS[CUTS[kind]] })));

const n = (v) => Number(v.toFixed(2));

// The shapes of one dot of size s at (x, y) (its top left), without the svg around it.
export function dotShapes({ color = INK, cut = 'full', pinned = false }, s, x = 0, y = 0) {
  const r = s / 2;
  const cx = n(x + r);
  const cy = n(y + r);
  let body;
  if (cut === 'half') {
    body = `<circle cx="${cx}" cy="${cy}" r="${n(r * 0.88)}" fill="none" stroke="${THIN[color] ?? color}" stroke-width="${n(s * 0.12)}"/>`
      + `<path d="M${cx} ${n(y)}A${n(r)} ${n(r)} 0 0 0 ${cx} ${n(y + s)}Z" fill="${color}"/>`;
  } else if (cut === 'dot') {
    body = `<circle cx="${cx}" cy="${cy}" r="${n(r * 0.88)}" fill="none" stroke="${THIN[color] ?? color}" stroke-width="${n(s * 0.12)}"/>`
      + `<circle cx="${cx}" cy="${cy}" r="${n(r * 0.42)}" fill="${color}"/>`;
  } else if (cut === 'ring') {
    body = `<circle cx="${cx}" cy="${cy}" r="${n(r * 0.72)}" fill="none" stroke="${color}" stroke-width="${n(s * 0.28)}"/>`;
  } else {
    body = `<circle cx="${cx}" cy="${cy}" r="${n(r)}" fill="${color}"/>`;
  }
  const hair = pinned
    ? `<line class="hair" x1="${n(x - s * 0.42)}" y1="${n(y + s * 1.42)}" x2="${n(x + s * 1.42)}" y2="${n(y - s * 0.42)}" stroke="${INK}" stroke-width="1"/>`
    : '';
  return body + hair;
}

// One dot on its own, size s pixels. look: { color, cut, pinned }.
export function dotSvg(look, s = 20) {
  return `<svg class="dot" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" aria-hidden="true">${dotShapes(look, s)}</svg>`;
}

// A scrap's dot look.
export const lookOfScrap = (scrap) => ({ color: dotColor(scrap.shelf), cut: cutOf(scrap.kind), pinned: !!scrap.pinned });

// An empty ring: a choice not taken yet ("what it became", a list item to do, the Keep import).
export function ringSvg(s = 20, color = INK, width = 1) {
  const r = s / 2;
  return `<svg class="dot" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" aria-hidden="true"><circle cx="${r}" cy="${r}" r="${n(r - width / 2)}" fill="none" stroke="${color}" stroke-width="${width}"/></svg>`;
}

// THE DOT FIELD at the top of the wall: one dot per loose scrap, clustered by shelf, drawn from the real scraps.
// The field is FIELD_W wide (the phone's column and the Mac's left column). The small words sit in its bottom right
// corner (CORNER wide, CORNER_H tall); when the last dots reach into that corner, the field grows to make room. Dots in a cluster sit a little closer than their size, so touching dots overprint. Past about 20 scraps
// the dots shrink so the field stays one block. groups: [{ shelf, scraps }] (ui/logic/sort.mjs shelvesOf).
export const FIELD_W = 350;
export const CORNER = 84;
export const CORNER_H = 66;
export const BIG = 52;

export function dotSize(count) {
  if (count <= 20) return BIG;
  return Math.max(14, Math.round(BIG * Math.sqrt(20 / count)));
}

const hash = (text) => [...text].reduce((h, ch) => (h * 31 + ch.codePointAt(0)) >>> 0, 7);

// { size, height, dots: [{ id, x, y, color, cut, pinned }] }. Pinned scraps sit in their own shelf's cluster.
export function fieldOf(groups) {
  const byShelf = new Map();
  for (const g of groups ?? []) {
    for (const s of g.scraps) {
      const shelf = s.shelf || 'Ideas';
      if (!byShelf.has(shelf)) byShelf.set(shelf, []);
      byShelf.get(shelf).push(s);
    }
  }
  const count = [...byShelf.values()].reduce((sum, list) => sum + list.length, 0);
  const size = dotSize(count);
  const step = size * 0.92;
  const perLine = Math.max(2, Math.min(4, Math.floor((FIELD_W - CORNER - size) / step) + 1));
  const gap = size * 0.3;
  const dots = [];
  let x = 0;
  let rowTop = 0;
  let rowBottom = 0;
  for (const [shelf, list] of byShelf) {
    const across = Math.min(list.length, perLine);
    const width = (across - 1) * step + size;
    if (x > 0 && x + width > FIELD_W) {
      x = 0;
      rowTop = rowBottom + gap * 0.5;
    }
    const drop = ((hash(shelf) % 5) / 10) * size; // a small, steady offset per shelf, so clusters don't line up
    list.forEach((scrap, i) => {
      const line = Math.floor(i / perLine);
      const at = i % perLine;
      const dx = x + at * step + (line % 2) * step * 0.5;
      const dy = rowTop + drop + line * step * 0.86;
      dots.push({ id: scrap.id, x: n(dx), y: n(dy), ...lookOfScrap({ ...scrap, shelf }) });
      rowBottom = Math.max(rowBottom, dy + size);
    });
    x += width + gap + (list.length > perLine ? step * 0.5 : 0);
  }
  const inCorner = dots.some((d) => d.x + size > FIELD_W - CORNER && d.y + size > rowBottom - CORNER_H);
  return { size, height: n(rowBottom + (inCorner ? CORNER_H : 0)), dots };
}

// The field as one svg (decoration: the rows below say the same in words).
export function fieldSvg(field) {
  const h = Math.max(field.height, 64);
  const dots = field.dots.map((d) => `<g class="fd" data-id="${d.id}">${dotShapes(d, field.size, d.x, d.y)}</g>`).join('');
  return `<svg class="field-dots" viewBox="0 0 ${FIELD_W} ${n(h)}" width="${FIELD_W}" height="${n(h)}" aria-hidden="true">${dots}</svg>`;
}

// THE PHONE'S SMALL FIELD (cards start higher): two rows of dots, 34px or smaller, so it stays about 80px tall.
// Dots run left to right by shelf, a small gap between shelves, and shrink until every dot fits in the two rows
// beside the corner words.
export const SMALL = 34;
function flow(list, size) {
  const step = size * 0.91;
  const room = FIELD_W - CORNER;
  const dots = [];
  let x = 0;
  let row = 0;
  let shelf = null;
  for (const d of list) {
    if (shelf !== null && d.shelf !== shelf) x += size * 0.3;
    shelf = d.shelf;
    if (x + size > room) { x = 0; row += 1; }
    dots.push({ ...d, x: n(x), y: n(row * (size + 8)) });
    x += step;
  }
  return { rows: row + 1, dots };
}
export function smallFieldOf(groups) {
  const list = (groups ?? []).flatMap((g) => g.scraps.map((s) => ({ id: s.id, shelf: s.shelf || 'Ideas', ...lookOfScrap({ ...s, shelf: s.shelf || 'Ideas' }) })));
  let size = SMALL;
  let laid = flow(list, size);
  while (laid.rows > 2 && size > 10) {
    size -= 2;
    laid = flow(list, size);
  }
  return { size, height: n(laid.rows * size + (laid.rows - 1) * 8), dots: laid.dots.map(({ shelf, ...d }) => d) };
}
