// STICKERS ON A WALL (Starky, 2026-12-02, with 8 sticker references): every note is a sticker. He can pick its shape,
// its colour and its edge, the way Keep let him pick a note's background; anything he leaves alone is chosen for him
// from the note's shelf and kind. Shapes are the soft ones that hold text and grow with it. The wall behind them and
// the print texture on them are his choice per device. Pure data and rules: ui/styles/stickers.css draws them.

// Shapes that fit words and stretch: wider for a line, taller for a list.
export const SHAPES = [
  { id: 'pill', label: 'Pill' },
  { id: 'label', label: 'Label' },
  { id: 'oval', label: 'Oval' },
  { id: 'ticket', label: 'Ticket' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'badge', label: 'Badge' },
];

// Flat print colours from the references. ink: the words' colour on it.
export const COLORS = [
  { id: 'yellow', label: 'Yellow', bg: '#F2C230', ink: '#161616' },
  { id: 'tomato', label: 'Tomato', bg: '#E8432B', ink: '#FFF8EC' },
  { id: 'orange', label: 'Orange', bg: '#F08A24', ink: '#161616' },
  { id: 'pink', label: 'Pink', bg: '#F6A8E2', ink: '#161616' },
  { id: 'lime', label: 'Lime', bg: '#D6F25A', ink: '#161616' },
  { id: 'green', label: 'Green', bg: '#1F4D33', ink: '#F4EFE4' },
  { id: 'cobalt', label: 'Cobalt', bg: '#2343C4', ink: '#FFF8EC' },
  { id: 'sky', label: 'Sky', bg: '#6E9FE0', ink: '#161616' },
  { id: 'brown', label: 'Brown', bg: '#4A2C2A', ink: '#F4EFE4' },
  { id: 'cream', label: 'Cream', bg: '#F1ECE1', ink: '#161616' },
  { id: 'white', label: 'White', bg: '#FFFFFF', ink: '#161616' },
  { id: 'black', label: 'Black', bg: '#161616', ink: '#F4EFE4' },
];

// The cut around a sticker: a thick white die-cut, a thin dark line, the two together, or the bare print.
export const EDGES = [
  { id: 'white', label: 'White cut' },
  { id: 'dark', label: 'Dark line' },
  { id: 'both', label: 'White cut, dark line' },
  { id: 'none', label: 'No edge' },
];

export const WALLS = [
  { id: 'paint', label: 'Painted wall' },
  { id: 'locker', label: 'Locker' },
  { id: 'notebook', label: 'Notebook' },
  { id: 'cork', label: 'Corkboard' },
  { id: 'kraft', label: 'Cardboard' },
  { id: 'concrete', label: 'Concrete' },
];
export const DEFAULT_WALL = 'paint';

export const TEXTURES = [
  { id: 'halftone', label: 'Halftone print' },
  { id: 'grain', label: 'Paper grain' },
  { id: 'none', label: 'Smooth' },
];
export const DEFAULT_TEXTURE = 'halftone';

const has = (list, id) => list.some((x) => x.id === id);
export const isShape = (id) => has(SHAPES, id);
export const isColor = (id) => has(COLORS, id);
export const isEdge = (id) => has(EDGES, id);
export const isWall = (id) => has(WALLS, id);
export const isTexture = (id) => has(TEXTURES, id);
export const colorOf = (id) => COLORS.find((c) => c.id === id) ?? COLORS.find((c) => c.id === 'cream');

// Chosen for him when he hasn't picked: a colour per shelf, so the wall reads at a glance.
const SHELF_COLORS = {
  'Clients & calls': 'tomato', 'Shoots & looks': 'yellow', Video: 'cobalt', Writing: 'cream', Apps: 'lime',
  'Lists & errands': 'white', Ideas: 'green', Pinned: 'black',
};
// A shelf he named himself gets a steady colour of its own from its name.
const SPARE = ['orange', 'pink', 'sky', 'brown', 'black'];
const hash = (text) => [...String(text ?? '')].reduce((h, ch) => (h * 31 + ch.codePointAt(0)) >>> 0, 7);

export function shelfColor(shelf) {
  if (SHELF_COLORS[shelf]) return SHELF_COLORS[shelf];
  return shelf ? SPARE[hash(shelf) % SPARE.length] : SHELF_COLORS.Ideas;
}

// A short line is a pill; a list a ticket; a page a badge; anything else a label.
export function kindShape(scrap) {
  if (scrap.kind === 'list') return 'ticket';
  if (scrap.kind === 'page') return 'badge';
  const words = String(scrap.text ?? '').trim();
  return words && !words.includes('\n') && words.length <= 48 ? 'pill' : 'label';
}

// The sticker a scrap shows: his picks, then the defaults. auto: which parts were chosen for him.
export function stickerOf(scrap) {
  const shape = isShape(scrap.sticker) ? scrap.sticker : kindShape(scrap);
  const color = isColor(scrap.color) ? scrap.color : shelfColor(scrap.shelf);
  const edge = isEdge(scrap.edge) ? scrap.edge : 'white';
  return { shape, color, edge, auto: { shape: !isShape(scrap.sticker), color: !isColor(scrap.color), edge: !isEdge(scrap.edge) } };
}

// A slight, steady tilt per sticker (the same every time it is drawn), as if pressed on by hand: -2.4 to 2.4 degrees.
export function tiltOf(id) {
  return Math.round(((hash(id) % 49) - 24)) / 10;
}

// One pick changed. Unknown values clear the pick, so it goes back to the default.
export function restick(scrap, part, value, date) {
  const field = { shape: 'sticker', color: 'color', edge: 'edge' }[part];
  if (!field) return scrap;
  const ok = { sticker: isShape, color: isColor, edge: isEdge }[field](value);
  const next = ok ? value : '';
  if ((scrap[field] ?? '') === next) return scrap;
  return { ...scrap, [field]: next, changed: date };
}

// The wall and the print texture he picked on this device (kept in the browser, not in his notes). Anything unknown
// falls back to the defaults, so a stale or hand-edited value never breaks the page.
export function lookOf(saved) {
  const wall = isWall(saved?.wall) ? saved.wall : DEFAULT_WALL;
  const texture = isTexture(saved?.texture) ? saved.texture : DEFAULT_TEXTURE;
  return { wall, texture };
}

// Back to automatic: forget all three picks, so the sticker follows its shelf and kind again.
export function unstick(scrap, date) {
  if (!scrap.sticker && !scrap.color && !scrap.edge) return scrap;
  return { ...scrap, sticker: '', color: '', edge: '', changed: date };
}
