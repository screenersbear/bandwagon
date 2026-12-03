// A NOTE AS A CARD ON THE WALL (Starky, 2026-12-02: "part of the appeal of google keep is that you could see most of a
// note or all of it at a glance"). White, a 1px ink edge, 10px corners. Top to bottom: its dot and shelf name, the
// title, the contents, one small grey line at the foot. A checklist shows every item, and its dots tick right on the
// wall; points show every bullet; a page shows its opening lines; a line shows its words. Very long notes are cut
// and the foot says what is left. Pure strings and numbers; ui/pages/wall.js packs the cards into columns.
import { escapeHtml as esc } from './markdown.mjs';
import { itemsOf, pointsOf, titleOf } from './words.mjs';
import { labelOf } from './became.mjs';
import { dotColor, dotSvg, KIND_WORDS, lookOfScrap, ringSvg } from './dots.mjs';

export const MOST_ITEMS = 12; // a checklist or points show this many, then "and 9 more"
export const MOST_LINES = 8; // a page or a line shows this many lines of words
export const MOST_LETTERS = 420; // and at most this many letters of them

const wordsIn = (text) => (String(text ?? '').match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;
const sameDay = (a, b) => a.toDateString() === b.toDateString();
const plain = (line) => line.replace(/^#+\s*/, '').replace(/^>\s?/, '').replace(/[*_`]/g, '').trim();

// The words after the title, as plain lines (no markdown marks), at most MOST_LINES of them and MOST_LETTERS long.
export function openingOf(text) {
  const lines = String(text ?? '').split('\n').map(plain).filter(Boolean).slice(1);
  const kept = [];
  let letters = 0;
  for (const line of lines.slice(0, MOST_LINES)) {
    if (letters + line.length > MOST_LETTERS) {
      kept.push(`${line.slice(0, Math.max(0, MOST_LETTERS - letters)).trimEnd()}…`);
      return { lines: kept, cut: true };
    }
    kept.push(line);
    letters += line.length;
  }
  return { lines: kept, cut: lines.length > MOST_LINES };
}

// The small grey line at the foot, or '' when there is nothing to say.
export function footOf(scrap, now = Date.now()) {
  const more = (count) => (count > MOST_ITEMS ? `, and ${count - MOST_ITEMS} more` : '');
  if (scrap.kind === 'list') {
    const items = itemsOf(scrap.text);
    if (items.length) return `${items.filter((i) => i.done).length} of ${items.length} done${more(items.length)}`;
  }
  if (scrap.kind === 'points') {
    const points = pointsOf(scrap.text).length;
    if (points) return `${points} ${points === 1 ? 'point' : 'points'}${more(points)}`;
  }
  if (scrap.kind === 'page') {
    const words = wordsIn(scrap.text);
    return `${words} ${words === 1 ? 'word' : 'words'}`;
  }
  if (scrap.became?.length) return `to ${labelOf(scrap.became[0]).toLowerCase()}`;
  const t = Date.parse(scrap.changed);
  return !Number.isNaN(t) && sameDay(new Date(t), new Date(now)) ? 'today' : '';
}

// A checklist's items: each a button that ticks it right there (a thin ring to do, a full dot done).
function checklistOf(scrap) {
  const color = dotColor(scrap.shelf);
  return `<ul class="card-items">${itemsOf(scrap.text).slice(0, MOST_ITEMS).map((i) => `<li><button type="button" class="tick${i.done ? ' done' : ''}" data-tick="${i.index}" data-id="${esc(scrap.id)}" aria-pressed="${i.done}" aria-label="${i.done ? 'Not done' : 'Done'}: ${esc(i.text)}">${i.done ? dotSvg({ color, cut: 'full' }, 10) : ringSvg(10, color, 1.5)}<span>${esc(i.text)}</span></button></li>`).join('')}</ul>`;
}

const pointsList = (scrap) => `<ul class="card-points">${pointsOf(scrap.text).slice(0, MOST_ITEMS).map((p) => `<li>${esc(p.text)}</li>`).join('')}</ul>`;

function bodyOf(scrap) {
  const { lines } = openingOf(scrap.text);
  return lines.length ? `<p class="card-body">${lines.map(esc).join('<br>')}</p>` : '';
}

export function contentsOf(scrap) {
  if (scrap.kind === 'list' && itemsOf(scrap.text).length) return checklistOf(scrap);
  if (scrap.kind === 'points' && pointsOf(scrap.text).length) return pointsList(scrap);
  return bodyOf(scrap);
}

// One card. The title is the button that opens the note; a press anywhere else on the card (not a tick) opens it too.
export function cardHtml(scrap, now = Date.now()) {
  const title = titleOf(scrap.text) || 'Empty scrap';
  const look = lookOfScrap(scrap);
  const foot = footOf(scrap, now);
  const shelf = scrap.shelf || 'Ideas';
  const said = `${title}. ${KIND_WORDS[look.cut]}, ${shelf}${scrap.pinned ? ', pinned' : ''}${foot ? `, ${foot}` : ''}`;
  return `<article class="card" data-id="${esc(scrap.id)}" data-shelf="${esc(shelf)}">`
    + `<p class="card-top">${dotSvg(look, 14)}<span>${esc(shelf)}</span></p>`
    + `<h3 class="card-title"><button type="button" class="card-open" data-open="${esc(scrap.id)}" aria-label="${esc(said)}">${esc(title)}</button></h3>`
    + `${contentsOf(scrap)}${foot ? `<p class="card-foot">${esc(foot)}</p>` : ''}</article>`;
}

// How many columns of cards: 2 on a phone; on the Mac 3, more as the window widens (one per 260px), 2 when narrow.
export function columnsFor(width, phone = false) {
  if (phone) return 2;
  const w = Number(width) || 0;
  if (w < 560) return 2;
  return Math.max(3, Math.min(6, Math.floor(w / 260)));
}

// Keep-style packing: the next card goes in the shortest column (the leftmost when two are level).
export function shortestColumn(heights) {
  if (!heights?.length) return 0;
  return heights.reduce((best, h, i) => (h < heights[best] ? i : best), 0);
}
