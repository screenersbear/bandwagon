// The wall: the dot field (with the shelves under it on the Mac) and the notes as cards, packed into columns the way
// Keep does it (each card goes in the shortest column). A press on a card opens it; a press on a checklist's dot ticks
// it right there; a shelf in the left column shows only its cards, and pressing it again shows them all.
import { fieldHtml, shelfListHtml, wallHtml } from '../logic/wall-html.mjs';
import { columnsFor, shortestColumn } from '../logic/card-html.mjs';
import { findIn } from '../logic/search.mjs';

// Puts each group's cards into columns, shortest column first. Runs again when the window changes width.
export function packCards(el, phone) {
  for (const box of el.querySelectorAll('.cards')) {
    const cards = [...box.querySelectorAll('.card')];
    const count = columnsFor(box.clientWidth, phone);
    box.style.setProperty('--cols', count);
    const cols = Array.from({ length: count }, () => {
      const col = document.createElement('div');
      col.className = 'card-col';
      return col;
    });
    box.replaceChildren(...cols);
    for (const card of cards) cols[shortestColumn(cols.map((c) => c.offsetHeight))].append(card);
  }
}

// ctx: { scraps, shelf, small, onOpen(id), onFilter(shelf) }
export function renderSide(el, ctx) {
  el.innerHTML = `${fieldHtml(ctx.scraps, Date.now(), { small: ctx.small })}<div class="side-shelves"><h3 class="sh">Shelves</h3>${shelfListHtml(ctx.scraps, { pick: true, on: ctx.shelf })}</div>`;
  el.onclick = (event) => {
    const pick = event.target.closest('[data-filter]');
    if (pick) return ctx.onFilter(pick.dataset.filter === ctx.shelf ? '' : pick.dataset.filter);
    const dot = event.target.closest('[data-id]');
    return dot ? ctx.onOpen(dot.dataset.id) : undefined;
  };
}

// ctx: { scraps, query, shelf, paired, phone, onOpen(id), onTick(id, index), onFilter(shelf), onPair() }
export function renderWall(el, ctx) {
  const shown = ctx.query ? findIn(ctx.scraps, ctx.query) : ctx.scraps;
  el.innerHTML = wallHtml(shown, { paired: ctx.paired, searching: !!ctx.query, shelf: ctx.shelf });
  packCards(el, ctx.phone);
  el.onclick = (event) => {
    if (event.target.closest('[data-pair]')) return ctx.onPair();
    const all = event.target.closest('[data-filter]');
    if (all) return ctx.onFilter(all.dataset.filter);
    const tick = event.target.closest('[data-tick]');
    if (tick) return ctx.onTick(tick.dataset.id, Number(tick.dataset.tick));
    const card = event.target.closest('.card');
    return card ? ctx.onOpen(card.dataset.id) : undefined;
  };
}
