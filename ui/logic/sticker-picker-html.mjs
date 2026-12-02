// THE STICKER ROW in an open scrap: what it looks like now, and (when opened) a pick of shape, colour and edge, the way
// Keep let him pick a note's background. Each pick is drawn as a small sticker in the scrap's other picks, so he sees
// what he gets before he presses. Pure strings; ui/pages/scrap.js wires the presses (restick, unstick).
import { escapeHtml as esc } from './markdown.mjs';
import { COLORS, EDGES, SHAPES, stickerOf } from './stickers.mjs';
import { ringIcon } from './icons.mjs';

const mini = (st, text) => `<span class="sticker s-${st.shape} c-${st.color} e-${st.edge}"><span class="st-cut"><span class="st-body">${esc(text)}</span></span></span>`;
const labelOf = (list, id) => list.find((x) => x.id === id).label;
const allAuto = (st) => st.auto.shape && st.auto.color && st.auto.edge;

// The words under "Sticker": "Yellow pill, white cut", with "chosen for you" when he hasn't picked any part.
export function stickerWords(scrap) {
  const st = stickerOf(scrap);
  const words = `${labelOf(COLORS, st.color)} ${labelOf(SHAPES, st.shape).toLowerCase()}, ${labelOf(EDGES, st.edge).toLowerCase()}`;
  return { words, small: allAuto(st) ? 'Chosen for you from its shelf. Pick your own.' : 'Your pick.' };
}

export function stickerRowHtml(scrap, open) {
  const st = stickerOf(scrap);
  const said = stickerWords(scrap);
  const row = `<button type="button" class="row-btn" data-row="sticker" aria-expanded="${open}"><span class="label">Sticker</span><span class="now">${esc(said.words)}<small>${esc(said.small)}</small></span>${ringIcon('grow', 24)}</button>`;
  if (!open) return row;
  const shapes = SHAPES.map((s) => `<button type="button" class="pick pick-shape" data-shape="${s.id}" aria-pressed="${s.id === st.shape}" aria-label="${s.label}">${mini({ ...st, shape: s.id }, s.label)}</button>`).join('');
  const colors = COLORS.map((c) => `<button type="button" class="swatch c-${c.id}" data-color="${c.id}" aria-pressed="${c.id === st.color}" aria-label="${c.label}" title="${c.label}"></button>`).join('');
  const edges = EDGES.map((e) => `<button type="button" class="pick pick-edge" data-edge="${e.id}" aria-pressed="${e.id === st.edge}" aria-label="${e.label}">${mini({ ...st, shape: 'pill', edge: e.id }, e.label)}</button>`).join('');
  return `${row}<div class="row-panel sticker-panel">
    <p class="label">Shape</p><div class="picks">${shapes}</div>
    <p class="label">Colour</p><div class="picks swatches">${colors}</div>
    <p class="label">Edge</p><div class="picks">${edges}</div>
    ${allAuto(st) ? '' : '<button type="button" class="big quiet" data-act="unstick">Let STKRS choose again</button>'}</div>`;
}
