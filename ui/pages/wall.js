// The wall: every loose scrap, stuck up on its shelf. A press on a sticker opens it; a press on a list item ticks it there.
import { wallHtml } from '../logic/wall-html.mjs';
import { findIn } from '../logic/search.mjs';

// ctx: { scraps, query, paired, onOpen(id), onTick(id, line), onPair() }
export function renderWall(el, ctx) {
  const shown = ctx.query ? findIn(ctx.scraps, ctx.query) : ctx.scraps;
  el.innerHTML = wallHtml(shown, { paired: ctx.paired, searching: !!ctx.query });
  el.onclick = (event) => {
    const tick = event.target.closest('[data-tick]');
    const card = event.target.closest('.card');
    if (tick && card) return ctx.onTick(card.dataset.id, Number(tick.dataset.tick));
    if (event.target.closest('[data-pair]')) return ctx.onPair();
    if (card) ctx.onOpen(card.dataset.id);
  };
  el.onkeydown = (event) => {
    const card = event.target.closest?.('.card');
    if (card && event.target === card && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); ctx.onOpen(card.dataset.id); }
  };
}
