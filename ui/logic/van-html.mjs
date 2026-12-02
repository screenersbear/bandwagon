// THE VAN'S HTML: the porthole with the count, then one bench per shelf with its scraps as cards. Pure strings, built
// from the scraps; ui/pages/van.js puts them on the page and wires the presses.
import { escapeHtml as esc } from './markdown.mjs';
import { itemsOf, restOf, tally, titleOf } from './words.mjs';
import { shelvesOf } from './sort.mjs';
import { becameLine } from './became.mjs';
import { picto, ringIcon } from './icons.mjs';

const KIND = { note: 'Note', list: 'List', page: 'Page' };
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

// One card. A list shows its first items, tickable right there.
export function cardHtml(scrap, now) {
  const items = scrap.kind === 'list' ? itemsOf(scrap.text).slice(0, 5) : [];
  const rest = items.length ? '' : restOf(scrap.text);
  const foot = [scrap.kind === 'list' ? tally(scrap.text) : '', becameLine(scrap), whenWords(scrap.changed, now), scrap.from === 'phone' ? 'from your phone' : ''].filter(Boolean);
  return `<article class="card" data-shelf="${esc(scrap.pinned ? 'Pinned' : scrap.shelf)}" data-id="${esc(scrap.id)}" tabindex="0" role="button" aria-label="Open: ${esc(titleOf(scrap.text) || 'empty scrap')}">
    <div class="card-top"><h4 class="card-title">${esc(titleOf(scrap.text) || 'Empty scrap')}</h4>${picto(scrap.pinned ? 'pin' : scrap.kind, { size: 26, label: scrap.pinned ? 'Pinned' : KIND[scrap.kind] })}</div>
    ${rest ? `<p class="card-rest">${esc(rest)}</p>` : ''}
    ${items.length ? `<ul class="items">${items.map((i) => `<li class="${i.done ? 'done' : ''}"><button type="button" class="tick" data-tick="${i.index}" aria-pressed="${i.done}" aria-label="${i.done ? 'Untick' : 'Tick'} ${esc(i.text)}">${i.done ? CHECK : ''}</button><span>${esc(i.text)}</span></li>`).join('')}</ul>` : ''}
    <div class="card-foot">${foot.map(esc).join(' · ')}</div>
  </article>`;
}

// The whole van. paired: false on a phone that is not paired yet (a note offers pairing).
export function vanHtml(scraps, { now = Date.now(), paired = true, searching = false } = {}) {
  const shelves = shelvesOf(scraps);
  const live = shelves.reduce((n, s) => n + s.scraps.length, 0);
  const note = paired ? '' : `<div class="paired-note">${picto('phone', { size: 30 })}<span>These scraps are only on this phone. Pair it with Bandwagon on your Mac and they go there by themselves.</span><button type="button" data-pair>Pair</button></div>`;
  if (!live) {
    return `${note}<div class="empty"><div class="porthole-ring"><span class="porthole-count">0</span></div>
      <p>${searching ? 'Nothing matches that. Try fewer words.' : 'Nothing loose yet. Type anything in the box above: a list, a line, half an idea. It sorts itself.'}</p></div>`;
  }
  const head = `<div class="porthole"><div class="porthole-ring" aria-hidden="true"><span class="porthole-count">${live}</span></div>
    <div class="porthole-words"><h2>${live} loose ${live === 1 ? 'scrap' : 'scraps'}</h2><p>${searching ? 'Matching what you typed.' : 'Sorted onto shelves for you. Open one to grow it, pin it, or say what it became.'}</p></div></div>`;
  const benches = shelves.map((s) => `<section class="bench" data-shelf="${esc(s.shelf)}" aria-label="${esc(s.shelf)}">
    <div class="bench-head"><span class="tape" aria-hidden="true"></span><h3>${esc(s.shelf)}</h3><span class="count">${s.scraps.length}</span></div>
    <div class="cards">${s.scraps.map((x) => cardHtml(x, now)).join('')}</div></section>`).join('');
  return `${note}${head}${benches}`;
}

export const ADD_ICON = ringIcon('add', 26);
