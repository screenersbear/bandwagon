// The wall: the dot field (with the shelves under it on the Mac) and the scraps as rows by shelf. A press on a row or
// a dot opens that scrap.
import { fieldHtml, shelfListHtml, wallHtml } from '../logic/wall-html.mjs';
import { findIn } from '../logic/search.mjs';

const opener = (onOpen) => (event) => {
  const hit = event.target.closest('[data-id]');
  if (hit) onOpen(hit.dataset.id);
};

// ctx: { scraps, onOpen(id) }
export function renderSide(el, ctx) {
  el.innerHTML = `${fieldHtml(ctx.scraps)}<div class="side-shelves"><h3 class="sh">Shelves</h3>${shelfListHtml(ctx.scraps)}</div>`;
  el.onclick = opener(ctx.onOpen);
}

// ctx: { scraps, query, open, paired, onOpen(id), onPair() }
export function renderWall(el, ctx) {
  const shown = ctx.query ? findIn(ctx.scraps, ctx.query) : ctx.scraps;
  el.innerHTML = wallHtml(shown, { paired: ctx.paired, searching: !!ctx.query, open: ctx.open });
  el.onclick = (event) => {
    if (event.target.closest('[data-pair]')) return ctx.onPair();
    return opener(ctx.onOpen)(event);
  };
}
