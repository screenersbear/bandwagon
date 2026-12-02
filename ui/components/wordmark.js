// The wordmark: the STKRS mark (ui/logic/icons.mjs) and the name in thin, widely spaced capitals. Plain text in
// Figtree, so it needs no picture.
import { stkrsMark } from '../logic/icons.mjs';

export function drawWordmark(el) {
  el.insertAdjacentHTML('beforeend', `${stkrsMark(20)}<span aria-hidden="true">STKRS</span>`);
}
