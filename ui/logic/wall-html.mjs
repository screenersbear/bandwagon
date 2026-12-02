// THE WALL'S HTML (STKRS): a round count sticker, then one strip of label-maker tape per shelf with its scraps stuck
// underneath as stickers. Each sticker's shape, colour and edge come from ui/logic/stickers.mjs. Pure strings, built
// from the scraps; ui/pages/wall.js puts them on the page and wires the presses; ui/styles/stickers.css draws them.
import { escapeHtml as esc } from './markdown.mjs';
import { itemsOf, restOf, tally, titleOf } from './words.mjs';
import { shelvesOf } from './sort.mjs';
import { becameLine } from './became.mjs';
import { picto } from './icons.mjs';
import { shelfColor, stickerOf, tiltOf } from './stickers.mjs';

const CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.4l3 3 6-6.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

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

// The classes that draw a sticker: its shape, colour and edge. Used on the wall and for the preview in the open scrap.
export function stickerClass(scrap) {
  const st = stickerOf(scrap);
  return `sticker s-${st.shape} c-${st.color} e-${st.edge}`;
}

// One sticker. A list shows its first items, tickable right there. A pinned one has a strip of tape across its top.
export function cardHtml(scrap, now) {
  const items = scrap.kind === 'list' ? itemsOf(scrap.text).slice(0, 5) : [];
  const rest = items.length ? '' : restOf(scrap.text);
  const foot = [scrap.kind === 'list' ? tally(scrap.text) : '', becameLine(scrap), whenWords(scrap.changed, now), scrap.from === 'phone' ? 'from your phone' : ''].filter(Boolean);
  const title = titleOf(scrap.text);
  return `<article class="card ${stickerClass(scrap)}" style="--tilt:${tiltOf(scrap.id)}deg" data-shelf="${esc(scrap.pinned ? 'Pinned' : scrap.shelf)}" data-id="${esc(scrap.id)}" tabindex="0" role="button" aria-label="Open: ${esc(title || 'empty scrap')}">
    <div class="st-cut"><div class="st-body">
    <h4 class="card-title">${esc(title || 'Empty scrap')}</h4>
    ${rest ? `<p class="card-rest">${esc(rest)}</p>` : ''}
    ${items.length ? `<ul class="items">${items.map((i) => `<li class="${i.done ? 'done' : ''}"><button type="button" class="tick" data-tick="${i.index}" aria-pressed="${i.done}" aria-label="${i.done ? 'Untick' : 'Tick'} ${esc(i.text)}">${i.done ? CHECK : ''}</button><span>${esc(i.text)}</span></li>`).join('')}</ul>` : ''}
    ${foot.length ? `<div class="card-foot">${foot.map(esc).join(' · ')}</div>` : ''}
    </div></div>${scrap.pinned ? '<span class="st-tape" aria-hidden="true"></span>' : ''}
  </article>`;
}

// The round count sticker at the top of the wall.
const countSticker = (n) => `<div class="count-sticker sticker s-oval c-tomato e-white" aria-hidden="true"><div class="st-cut"><div class="st-body"><b>${n}</b><small>loose</small></div></div></div>`;

// The whole wall. paired: false on a phone that is not paired yet (a note offers pairing).
export function wallHtml(scraps, { now = Date.now(), paired = true, searching = false } = {}) {
  const shelves = shelvesOf(scraps);
  const live = shelves.reduce((n, s) => n + s.scraps.length, 0);
  const note = paired ? '' : `<div class="paired-note">${picto('phone', { size: 30 })}<span>These scraps are only on this phone. Pair it with STKRS on your Mac and they go there by themselves.</span><button type="button" data-pair>Pair</button></div>`;
  if (!live) {
    return `${note}<div class="empty">${countSticker(0)}
      <p>${searching ? 'Nothing matches that. Try fewer words.' : 'The wall is bare. Type anything in the box above: a list, a line, half an idea. It sticks itself to the right shelf.'}</p></div>`;
  }
  const head = `<div class="wall-head">${countSticker(live)}
    <div class="wall-words"><h2>${live} loose ${live === 1 ? 'scrap' : 'scraps'}</h2><p>${searching ? 'Matching what you typed.' : 'Stuck up by shelf. Open one to grow it, restick it, or say what it became.'}</p></div></div>`;
  const shelvesHtml = shelves.map((s) => `<section class="shelf" data-shelf="${esc(s.shelf)}" aria-label="${esc(s.shelf)}">
    <div class="shelf-head"><h3 class="dymo c-${shelfColor(s.shelf)}" style="--tilt:${tiltOf(s.shelf) / 2}deg">${esc(s.shelf)}</h3><span class="count">${s.scraps.length}</span></div>
    <div class="cards">${s.scraps.map((x) => cardHtml(x, now)).join('')}</div></section>`).join('');
  return `${note}${head}<div class="shelves">${shelvesHtml}</div>`;
}
