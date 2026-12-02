// THE WALL'S HTML (Dots): on top the dot field, one dot per loose scrap with a few small words in its corner; then
// (below the jot line, which lives in index.html) the scraps as rows grouped under their shelf's name, and the key to
// the dots at the foot. On the Mac the field sits in the left column with the shelves listed under it. Pure strings;
// ui/pages/wall.js puts them on the page and wires the presses.
import { escapeHtml as esc } from './markdown.mjs';
import { tally, titleOf } from './words.mjs';
import { ALL_SHELVES, byNewest } from './sort.mjs';
import { labelOf } from './became.mjs';
import { dotColor, dotSvg, fieldOf, fieldSvg, KIND_WORDS, lookOfScrap } from './dots.mjs';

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

const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
export const wordCount = (text) => (String(text ?? '').match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;

// The short grey note at the right of a row: a list's progress, what it became, a page's length, or "today".
export function noteOf(scrap, now = Date.now()) {
  if (scrap.kind === 'list' && tally(scrap.text)) return tally(scrap.text);
  if (scrap.became?.length) return `to ${labelOf(scrap.became[0]).toLowerCase()}`;
  if (scrap.kind === 'page') {
    const words = wordCount(scrap.text);
    return `${words} ${words === 1 ? 'word' : 'words'}`;
  }
  const t = Date.parse(scrap.changed);
  return !Number.isNaN(t) && sameDay(new Date(t), new Date(now)) ? 'today' : '';
}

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

// The field and its corner: "12 loose", "3 pinned", the day.
export function fieldHtml(scraps, now = Date.now()) {
  const groups = groupsOf(scraps);
  const loose = groups.reduce((sum, g) => sum + g.scraps.length, 0);
  const pinned = groups.reduce((sum, g) => sum + g.scraps.filter((s) => s.pinned).length, 0);
  const [weekday, date] = day(now);
  return `<div class="field">${fieldSvg(fieldOf(groups))}
    <p class="corner"><b>${loose ? `${loose} loose` : 'Nothing loose'}</b>${pinned ? `<span>${pinned} pinned</span>` : ''}<span>${weekday}</span><span>${date}</span></p></div>`;
}

// One scrap as a row: its dot, its title, the short note.
export function rowHtml(scrap, now = Date.now(), open = '') {
  const title = titleOf(scrap.text) || 'Empty scrap';
  const note = noteOf(scrap, now);
  const look = lookOfScrap(scrap);
  const said = `${title}. ${KIND_WORDS[look.cut]}${scrap.pinned ? ', pinned' : ''}${note ? `, ${note}` : ''}`;
  return `<button type="button" class="row" data-id="${esc(scrap.id)}" data-shelf="${esc(scrap.shelf || 'Ideas')}"${open === scrap.id ? ' aria-current="true"' : ''} aria-label="${esc(said)}">${dotSvg(look, 20)}<span class="t">${esc(title)}</span>${note ? `<span class="m">${esc(note)}</span>` : ''}</button>`;
}

// The key to the dots, at the foot of the wall and in Options.
export function keyHtml(s = 10) {
  const one = (look, words) => `<span>${dotSvg({ color: '#313D45', ...look }, s)}${words}</span>`;
  return `<p class="key">${one({ cut: 'full' }, 'a line')}${one({ cut: 'half' }, 'a list')}${one({ cut: 'ring' }, 'a page')}${one({ cut: 'full', pinned: true }, 'pinned')}</p>`;
}

// The shelves with their dot and how many are loose (the Mac's left column). counts: the live scraps.
export function shelfListHtml(scraps, { all = false, s = 16, words = false } = {}) {
  const groups = groupsOf(scraps);
  const names = all ? [...new Set([...ALL_SHELVES.filter((x) => x !== 'Ideas'), ...groups.map((g) => g.shelf), 'Ideas'])] : groups.map((g) => g.shelf);
  const count = (shelf) => groups.find((g) => g.shelf === shelf)?.scraps.length ?? 0;
  const said = (c) => (words ? (c ? `${c} loose` : 'none loose') : c ? String(c) : '');
  return `<ul class="shelf-list">${names.map((shelf) => `<li>${dotSvg({ color: dotColor(shelf), cut: 'full' }, s)}<span>${esc(shelf)}</span><span class="m">${said(count(shelf))}</span></li>`).join('')}</ul>`;
}

// The rows under the jot line. paired: false on a phone not paired yet. open: the id of the scrap open beside it.
export function wallHtml(scraps, { now = Date.now(), paired = true, searching = false, open = '' } = {}) {
  const groups = groupsOf(scraps);
  const live = groups.reduce((sum, g) => sum + g.scraps.length, 0);
  const note = paired ? '' : '<p class="paired-note">Only on this phone for now. <button type="button" class="text-btn" data-pair>Pair it with your Mac</button></p>';
  if (!live) return `${note}<p class="wall-empty">${searching ? 'Nothing matches that. Try fewer words.' : 'Nothing loose. Type a thought above; it finds its own shelf.'}</p>`;
  const found = searching ? `<p class="wall-note">${live} ${live === 1 ? 'scrap matches' : 'scraps match'} what you typed.</p>` : '';
  const shelves = groups.map((g) => `<section class="shelf" aria-label="${esc(g.shelf)}"><h3 class="sh">${esc(g.shelf)}</h3>${g.scraps.map((s) => rowHtml(s, now, open)).join('')}</section>`).join('');
  return `${note}${found}${shelves}${keyHtml()}`;
}
