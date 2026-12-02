// The wordmark: STKRS printed on a yellow pill sticker with a white die-cut, stuck on the bar at a slant. Drawn with
// the same sticker classes as every note (ui/styles/stickers.css), so it is plain text, no image or font file.
export function drawWordmark(el) {
  el.insertAdjacentHTML('beforeend', '<span class="sticker s-pill c-yellow e-white" aria-hidden="true"><span class="st-cut"><span class="st-body">STKRS</span></span></span>');
}
