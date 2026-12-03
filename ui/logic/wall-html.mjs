// THE WALL'S HTML (Dots, with whole notes as cards since 2026-12-02): on top the dot field, one dot per loose scrap
// with a few small words in its corner; then (below the jot line, which lives in index.html) the notes as cards, the
// pinned ones first, then the loose ones; the key to the dots at the foot. On the Mac the field sits in the left
// column with the shelves under it, and a shelf there shows only its own cards. Pure strings; ui/pages/wall.js puts
// them on the page, packs the cards into columns and wires the presses.
import { escapeHtml as esc } from './markdown.mjs';
import { ALL_SHELVES, byNewest } from './sort.mjs';
import { dotColor, dotSvg, fieldOf, fieldSvg, smallFieldOf } from './dots.mjs';
import { cardHtml } from './card-html.mjs';

// "5 min ago", "Yesterday", "Nov 28".
export function whenWords(iso, now = Date.now()) {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return '';
  const s = Math.max(0, (now - t) / 1000);
  if (s < 60) return 'Just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86_400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 2 * 86_400) return 'Yesterday';
  return new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export const wordCount = (text) => (String(text ?? '').match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;

// The live scraps by shelf: [{ shelf, scraps }], his shelves in their usual order, any shelf he or Mother named next,
// Ideas last. A pinned scrap stays on its own shelf, at the top of it.
export function groupsOf(scraps) {
  const live = (scraps ?? []).filter((s) => !s.movedOn).sort(byNewest);
  const groups = new Map(ALL_SHELVES.filter((s) => s !== 'Ideas').map((s) => [s, []]));
  for (const scrap of live) {
    const shelf = scrap.shelf || 'Ideas';
    if (shelf === 'Ideas') continue;
    if (!groups.has(shelf)) groups.set(shelf, []);
    groups.get(shelf).push(scrap);
  }
  groups.set('Ideas', live.filter((s) => (s.shelf || 'Ideas') === 'Ideas'));
  return [...groups].filter(([, list]) => list.length).map(([shelf, list]) => ({ shelf, scraps: list }));
}

const day = (now) => {
  const d = new Date(now);
  return [d.toLocaleDateString('en-GB', { weekday: 'long' }), d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })];
};

// The field and its corner: "12 loose", "3 pinned", the day. small: the phone's two-row field.
export function fieldHtml(scraps, now = Date.now(), { small = false } = {}) {
  const groups = groupsOf(scraps);
  const loose = groups.reduce((sum, g) => sum + g.scraps.length, 0);
  const pinned = groups.reduce((sum, g) => sum + g.scraps.filter((s) => s.pinned).length, 0);
  const [weekday, date] = day(now);
  return `<div class="field${small ? ' small' : ''}">${fieldSvg(small ? smallFieldOf(groups) : fieldOf(groups))}
    <p class="corner"><b>${loose ? `${loose} loose` : 'Nothing loose'}</b>${pinned ? `<span>${pinned} pinned</span>` : ''}<span>${weekday}</span><span>${date}</span></p></div>`;
}

// The key to the dots, at the foot of the wall and in Options.
export function keyHtml(s = 10) {
  const one = (look, words) => `<span>${dotSvg({ color: '#313D45', ...look }, s)}${words}</span>`;
  return `<p class="key">${one({ cut: 'full' }, 'a line')}${one({ cut: 'dot' }, 'points')}${one({ cut: 'half' }, 'a checklist')}${one({ cut: 'ring' }, 'a page')}${one({ cut: 'full', pinned: true }, 'pinned')}</p>`;
}

// The shelves with their dot and how many are loose. all: every shelf, even empty ones (Options). words: "3 loose".
// pick: the Mac's left column, where each shelf is a button that shows only its cards (on: the shelf shown now).
export function shelfListHtml(scraps, { all = false, s = 16, words = false, pick = false, on = '' } = {}) {
  const groups = groupsOf(scraps);
  const names = all ? [...new Set([...ALL_SHELVES.filter((x) => x !== 'Ideas'), ...groups.map((g) => g.shelf), 'Ideas'])] : groups.map((g) => g.shelf);
  const count = (shelf) => groups.find((g) => g.shelf === shelf)?.scraps.length ?? 0;
  const said = (c) => (words ? (c ? `${c} loose` : 'none loose') : c ? String(c) : '');
  const inner = (shelf) => `${dotSvg({ color: dotColor(shelf), cut: 'full' }, s)}<span>${esc(shelf)}</span><span class="m">${said(count(shelf))}</span>`;
  const row = (shelf) => (pick
    ? `<li><button type="button" class="shelf-pick" data-filter="${esc(shelf)}" aria-pressed="${shelf === on}">${inner(shelf)}</button></li>`
    : `<li>${inner(shelf)}</li>`);
  return `<ul class="shelf-list">${names.map(row).join('')}</ul>`;
}

// One group of cards under its small heading ("Pinned", "Loose"). wall.js packs them into columns.
const cardsHtml = (name, list, now) => `<section class="card-group" aria-label="${name}"><h3 class="sh">${name}</h3><div class="cards">${list.map((s) => cardHtml(s, now)).join('')}</div></section>`;

// The cards under the jot line. paired: false on a phone not paired yet. shelf: show only that shelf's cards.
export function wallHtml(scraps, { now = Date.now(), paired = true, searching = false, shelf = '' } = {}) {
  const live = (scraps ?? []).filter((s) => !s.movedOn && (!shelf || (s.shelf || 'Ideas') === shelf)).sort(byNewest);
  const note = paired ? '' : '<p class="paired-note">Only on this phone for now. <button type="button" class="text-btn" data-pair>Pair it with your Mac</button></p>';
  const only = shelf ? `<p class="wall-note">Only ${esc(shelf)}. <button type="button" class="text-btn" data-filter="">Show every shelf</button></p>` : '';
  if (!live.length) {
    const empty = searching ? 'Nothing matches that. Try fewer words.' : shelf ? 'Nothing loose on this shelf.' : 'Nothing loose. Type a thought above; it finds its own shelf.';
    return `${note}${only}<p class="wall-empty">${empty}</p>`;
  }
  const found = searching ? `<p class="wall-note">${live.length} ${live.length === 1 ? 'scrap matches' : 'scraps match'} what you typed.</p>` : '';
  const pinned = live.filter((s) => s.pinned);
  const loose = live.filter((s) => !s.pinned);
  return `${note}${only}${found}${pinned.length ? cardsHtml('Pinned', pinned, now) : ''}${loose.length ? cardsHtml('Loose', loose, now) : ''}${keyHtml()}`;
}
