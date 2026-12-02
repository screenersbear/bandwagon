// The wordmark: "bandwagon" drawn as stripes (his Letraset Stripes reference): each letter outlined in orange, aqua
// and mustard lines with the bar's own colour between them, so the name reads as a tape stripe. Plain SVG text in the
// Mac's rounded type, no font file.
const LAYERS = [['var(--orange)', 9], ['var(--ink)', 6.6], ['var(--aqua)', 4.6], ['var(--ink)', 2.6], ['var(--mustard)', 1.2]];

export function drawWordmark(el) {
  const text = '<text x="6" y="27">bandwagon</text>';
  const strokes = LAYERS.map(([color, width]) => `<g fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round">${text}</g>`).join('');
  el.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 172 36" aria-hidden="true" style="font: 800 26px var(--round); letter-spacing: 2.6px">${strokes}<g fill="var(--ink)">${text}</g></svg>`);
}
