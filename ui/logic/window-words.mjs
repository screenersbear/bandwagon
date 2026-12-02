// The window's four buttons (taste.md, windowed mode): close, hide, compact, full screen, in that order, each in a ring.
// The compact glyph is the same in every one of his apps: an arrow dropping into a small box at the bottom left.
export const BUTTONS = ['close', 'hide', 'compact', 'full'];
export const ICONS = {
  close: 'M5.6 5.6 L10.4 10.4 M10.4 5.6 L5.6 10.4',
  hide: 'M5.2 8 H10.8',
  compact: 'M10.2 4.8l-3 3M7.2 5.8v2h2M4.6 8.4h2.4v2h-2.4v-2',
  full: 'M5.4 8.6 V10.6 H7.4 M8.6 5.4 H10.6 V7.4 M5.6 10.4 L7.6 8.4 M10.4 5.6 L8.4 7.6',
};
export const RING = 'M8 1.5 A6.5 6.5 0 1 1 7.99 1.5';

// What each button says (its tooltip and its name for VoiceOver), given whether the window is full screen or small.
export function wordsFor(id, { full = false, small = false } = {}) {
  if (id === 'close') return 'Close (Bandwagon stays in the menu bar)';
  if (id === 'hide') return 'Hide';
  if (id === 'compact') return small ? 'Back to the full window' : 'Small window';
  return full ? 'Leave full screen' : 'Full screen';
}

// The message the Mac app gets for a press: { window: "close" | "hide" | "full" } or { compact: true | false }.
export const messageFor = (id, small = false) => (id === 'compact' ? { compact: !small } : { window: id });

// A press on the bar that should move the window: on the bar's strip (y under the bar's height), not on a control.
// clicks 2: a double-click, which does what the Mac's own setting says ("zoom").
export function pressOnBar({ y, clicks, onControl, barHeight = 52 }) {
  if (onControl || y > barHeight) return null;
  return clicks === 2 ? { window: 'zoom' } : { drag: true };
}
