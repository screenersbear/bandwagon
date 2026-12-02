// THE ROUTES: the path from loose scrap to finished work, drawn as stripe bands (his Olivetti poster). Every scrap
// that became something is one band per thing it became: it leaves its shelf's lane on the left, bends at 45 degrees,
// and arrives at what it became on the right. Bands in a bundle stay evenly apart through the bend. Pure geometry:
// ui/pages/routes.js draws it.
import { ALL_SHELVES } from './sort.mjs';
import { BECAME } from './became.mjs';

export const STEP = 14; // from one band's middle to the next
export const GAP = 34; // between two lanes
export const TOP = 40;
export const LABELS = 170; // room on the right for what it became
const LEAN = Math.SQRT2 - 1; // shifts each band's bend so a bundle keeps its width on the diagonal
export const COLORS = ['orange', 'aqua', 'mustard', 'red'];

const order = (list, known) => (name) => {
  const at = known.indexOf(name);
  return at < 0 ? known.length + list.indexOf(name) : at;
};

// Lanes down one side: [{ name, y (where its first band runs), count }], given the names in use and how many bands each.
function lanes(counts, rank) {
  const names = [...counts.keys()].sort((a, b) => rank(a) - rank(b));
  let y = TOP;
  return names.map((name) => {
    const lane = { name, y, count: counts.get(name) };
    y += lane.count * STEP + GAP;
    return lane;
  });
}

// scraps -> { width, height, bands: [{ key, id, title, from, to, color, points: [[x, y] x4] }], left: lanes, right: lanes }.
// titleOf: the scrap's title (passed in so this file stays geometry).
export function routeOf(scraps, titleOf = (s) => s.id) {
  const pairs = (scraps ?? []).flatMap((s) => s.became.map((to) => ({ scrap: s, from: s.shelf || 'Ideas', to })));
  const fromNames = [...new Set(pairs.map((p) => p.from))];
  const toNames = [...new Set(pairs.map((p) => p.to))];
  const fromRank = order(fromNames, ALL_SHELVES);
  const toRank = order(toNames, BECAME.map((b) => b.id));
  pairs.sort((a, b) => fromRank(a.from) - fromRank(b.from) || toRank(a.to) - toRank(b.to) || (a.scrap.made < b.scrap.made ? -1 : 1));
  const count = (key) => pairs.reduce((m, p) => m.set(p[key], (m.get(p[key]) ?? 0) + 1), new Map());
  const left = lanes(count('from'), fromRank);
  const right = lanes(count('to'), toRank);
  const usedL = new Map();
  const usedR = new Map();
  const slot = (list, used, name) => {
    const lane = list.find((l) => l.name === name);
    const n = used.get(name) ?? 0;
    used.set(name, n + 1);
    return lane.y + n * STEP;
  };
  const placed = pairs.map((p) => ({ ...p, yL: slot(left, usedL, p.from), yR: slot(right, usedR, p.to) }));
  const most = Math.max(0, ...placed.map((p) => Math.abs(p.yR - p.yL)));
  const spread = placed.length * STEP * LEAN;
  const startX = 150 + spread;
  const width = Math.ceil(startX + most + spread + 40 + LABELS);
  const bands = placed.map((p, i) => {
    const dy = p.yR - p.yL;
    const xs = dy >= 0 ? startX - i * STEP * LEAN : startX - spread + i * STEP * LEAN;
    return { key: `${p.scrap.id}:${p.to}`, id: p.scrap.id, title: titleOf(p.scrap), from: p.from, to: p.to, color: COLORS[i % COLORS.length],
      points: [[0, p.yL], [Math.round(xs), p.yL], [Math.round(xs + Math.abs(dy)), p.yR], [width - LABELS, p.yR]] };
  });
  const bottom = Math.max(TOP, ...[...left, ...right].map((l) => l.y + l.count * STEP));
  return { width, height: bottom + GAP, bands, left, right };
}

// "M0 40 L150 40 ..." for an SVG path.
export const pathOf = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
