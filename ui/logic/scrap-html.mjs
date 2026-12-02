// ONE SCRAP, OPEN: the sheet's HTML. The words first; then two rows that open one at a time (its shelf, what it
// became), each ending in "Something else" so he can always type his own; then grow, check off, throw away. Pure.
import { escapeHtml as esc, pageHtml } from './markdown.mjs';
import { itemsOf } from './words.mjs';
import { ALL_SHELVES, placedBy } from './sort.mjs';
import { BECAME, becameLine, labelOf } from './became.mjs';
import { picto, ringIcon } from './icons.mjs';
import { stickerRowHtml } from './sticker-picker-html.mjs';

const KIND = { note: 'Note', list: 'List', page: 'Page' };

const dayWords = (iso) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export function headHtml(scrap, { reading = false } = {}) {
  return `<div class="sheet-head">
    <button type="button" class="icon-btn" data-act="close" aria-label="Back to the wall">${ringIcon('back', 26)}</button>
    <span class="kind">${picto(scrap.kind, { size: 26 })}${KIND[scrap.kind]}</span>
    <span class="spacer"></span>
    ${scrap.kind === 'page' ? `<button type="button" class="icon-btn" data-act="read" aria-pressed="${reading}" aria-label="${reading ? 'Write' : 'Read it as a page'}" title="${reading ? 'Write' : 'Read it as a page'}">${ringIcon('read', 26)}</button>` : ''}
    <button type="button" class="icon-btn" data-act="pin" aria-pressed="${scrap.pinned}" aria-label="${scrap.pinned ? 'Unpin' : 'Pin to the top'}" title="${scrap.pinned ? 'Unpin' : 'Pin to the top'}">${ringIcon('pin', 26)}</button>
  </div>`;
}

export function checklistHtml(text) {
  const items = itemsOf(text);
  if (!items.length) return '';
  return `<ul class="checklist">${items.map((i) => `<li class="${i.done ? 'done' : ''}"><button type="button" class="tick" data-tick="${i.index}" aria-pressed="${i.done}" aria-label="${i.done ? 'Untick' : 'Tick'} ${esc(i.text)}">${i.done ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.4l3 3 6-6.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</button><span>${esc(i.text)}</span></li>`).join('')}</ul>`;
}

export function wordsHtml(scrap, { reading = false } = {}) {
  if (reading && scrap.kind === 'page') return `<div class="page-read">${pageHtml(scrap.text) || '<p>Nothing written yet.</p>'}</div>`;
  return `${scrap.kind === 'list' ? checklistHtml(scrap.text) : ''}<label class="visually-hidden" for="words">Words</label>
    <textarea class="words" id="words" placeholder="Write as much or as little as you like.">${esc(scrap.text)}</textarea>`;
}

// open: 'sticker', 'shelf', 'became' or '' (which row shows its choices).
export function rowsHtml(scrap, open = '') {
  const shelfChoices = ALL_SHELVES.map((s) => `<button type="button" class="choice plain" data-shelf="${esc(s)}" aria-pressed="${s === scrap.shelf}">${esc(s)}</button>`).join('');
  const own = ALL_SHELVES.includes(scrap.shelf) ? '' : `<button type="button" class="choice plain" aria-pressed="true" data-shelf="${esc(scrap.shelf)}">${esc(scrap.shelf)}</button>`;
  const became = BECAME.map((b) => `<button type="button" class="choice" data-became="${esc(b.id)}" aria-pressed="${scrap.became.includes(b.id)}">${picto(b.id, { size: 30 })}${esc(b.label.replace(/^(A|An) /, ''))}</button>`).join('');
  const theirs = scrap.became.filter((w) => !BECAME.some((b) => b.id === w)).map((w) => `<button type="button" class="choice" data-became="${esc(w)}" aria-pressed="true">${picto('other', { size: 30 })}${esc(labelOf(w))}</button>`).join('');
  return `<div class="rows">
    ${stickerRowHtml(scrap, open === 'sticker')}
    <button type="button" class="row-btn" data-row="shelf" aria-expanded="${open === 'shelf'}"><span class="label">Shelf</span><span class="now">${esc(scrap.shelf || 'Ideas')}<small>${esc(placedBy(scrap))}</small></span>${ringIcon('shelf', 24)}</button>
    ${open === 'shelf' ? `<div class="row-panel"><div class="choices">${shelfChoices}${own}</div>
      <form class="own" data-own="shelf"><label class="visually-hidden" for="own-shelf">Something else</label><input id="own-shelf" placeholder="Something else: name a shelf" maxlength="40"><button type="submit">Move</button></form>
      ${scrap.sortedBy === 'app' ? '' : '<button type="button" class="big quiet" data-shelf="">Let STKRS sort it again</button>'}</div>` : ''}
    <button type="button" class="row-btn" data-row="became" aria-expanded="${open === 'became'}"><span class="label">Became</span><span class="now">${esc(becameLine(scrap) || 'Nothing yet')}<small>${esc(scrap.becameNote || 'What did this turn into? Pick one or more.')}</small></span>${ringIcon('grow', 24)}</button>
    ${open === 'became' ? `<div class="row-panel"><div class="choices">${became}${theirs}</div>
      <form class="own" data-own="became"><label class="visually-hidden" for="own-became">Something else</label><input id="own-became" placeholder="Something else: say what it became" maxlength="40"><button type="submit">Add</button></form>
      <form class="own" data-own="note"><label class="visually-hidden" for="became-note">Where it is</label><input id="became-note" placeholder="Where it lives now (a link, a file, a date)" maxlength="200" value="${esc(scrap.becameNote)}"><button type="submit">Keep</button></form></div>` : ''}
  </div>`;
}

export function actionsHtml(scrap, { armed = false } = {}) {
  return `<div class="big-actions">
    ${scrap.kind === 'page' ? '' : `<button type="button" class="big" data-act="grow">${picto('page', { size: 34 })}Grow into a page</button>`}
    ${scrap.movedOn ? `<button type="button" class="big" data-act="back">${ringIcon('undo', 34)}Bring it back</button>` : `<button type="button" class="big go" data-act="moved">${picto('moved', { size: 34 })}It moved on: check it off</button>`}
    <button type="button" class="big quiet${armed ? ' armed' : ''}" data-act="bin">${armed ? 'Press again to throw it away' : 'Throw away'}</button>
  </div>
  <p class="meta">Made ${esc(dayWords(scrap.made))} on ${esc(scrap.from === 'keep' ? 'Google Keep' : `your ${scrap.from === 'phone' ? 'phone' : 'Mac'}`)}${scrap.movedOn ? `. Checked off ${esc(dayWords(scrap.movedOn))}` : ''}. Kept as scraps/${esc(scrap.id)}.md</p>`;
}

export function scrapHtml(scrap, view = {}) {
  return `${headHtml(scrap, view)}<div class="sheet-body">${wordsHtml(scrap, view)}${rowsHtml(scrap, view.open ?? '')}${actionsHtml(scrap, view)}</div>`;
}
