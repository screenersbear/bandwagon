// THE PICTOGRAMS (his sign-tower reference): bold white figures in black circles, one per kind of scrap and per
// thing a scrap became. Plus the thin ring icons his controls use everywhere else. All inline SVG: no image files.

const P = {
  // kinds of scrap
  note: '<path d="M7 6.5h10v7.5l-3.5 3.5H7z" fill="#FAFAF7"/><path d="M13.5 17.5V14H17" stroke="#313D45" stroke-width="1.4" fill="none"/>',
  list: '<circle cx="7.6" cy="8" r="1.4" fill="#FAFAF7"/><circle cx="7.6" cy="12" r="1.4" fill="#FAFAF7"/><circle cx="7.6" cy="16" r="1.4" fill="#FAFAF7"/><path d="M10.5 8h6.5M10.5 12h6.5M10.5 16h6.5" stroke="#FAFAF7" stroke-width="2.2" stroke-linecap="round"/>',
  page: '<path d="M7.5 5.5h6l3 3v10h-9z" fill="#FAFAF7"/><path d="M9.5 11h5M9.5 13.5h5M9.5 16h3.2" stroke="#313D45" stroke-width="1.3" stroke-linecap="round"/>',
  pin: '<path d="M9 5.5h6l-1 4.5 2.5 2.5h-9L10 10z" fill="#FAFAF7"/><path d="M12 12.5v6" stroke="#FAFAF7" stroke-width="2.2" stroke-linecap="round"/>',
  // what it became
  shoot: '<path d="M5.5 9h3l1.5-2h4l1.5 2h3v8.5h-13z" fill="#FAFAF7"/><circle cx="12" cy="13" r="2.6" fill="#313D45"/><circle cx="12" cy="13" r="1.3" fill="#FAFAF7"/>',
  video: '<rect x="5" y="8" width="10" height="8" rx="1.2" fill="#FAFAF7"/><path d="M15.5 11l4-2.2v6.4l-4-2.2z" fill="#FAFAF7"/>',
  newsletter: '<rect x="5" y="7.5" width="14" height="9.5" rx="1" fill="#FAFAF7"/><path d="M5.6 8.2 12 13l6.4-4.8" stroke="#313D45" stroke-width="1.5" fill="none" stroke-linejoin="round"/>',
  post: '<path d="M6 7h12v8h-7l-3.5 3v-3H6z" fill="#FAFAF7"/>',
  'client job': '<rect x="5.5" y="9" width="13" height="8.5" rx="1.2" fill="#FAFAF7"/><path d="M9.5 9V7.2h5V9" stroke="#FAFAF7" stroke-width="1.8" fill="none"/><path d="M5.5 12.5h13" stroke="#313D45" stroke-width="1.3"/>',
  'app change': '<rect x="8" y="5" width="8" height="14" rx="1.6" fill="#FAFAF7"/><path d="M10.5 9.5l-1.3 1.5 1.3 1.5M13.5 9.5l1.3 1.5-1.3 1.5" stroke="#313D45" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  other: '<path d="M12 6v12M6.8 9l10.4 6M6.8 15l10.4-6" stroke="#FAFAF7" stroke-width="2.4" stroke-linecap="round"/>',
  moved: '<path d="M7 12.5l3.2 3.2L17.2 8.5" stroke="#FAFAF7" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  phone: '<rect x="8.5" y="5" width="7" height="14" rx="1.6" fill="#FAFAF7"/><circle cx="12" cy="16.6" r=".9" fill="#313D45"/>',
  mother: '<circle cx="12" cy="12" r="6" stroke="#FAFAF7" stroke-width="1.6" fill="none"/><circle cx="12" cy="12" r="3.2" stroke="#FAFAF7" stroke-width="1.6" fill="none"/><circle cx="12" cy="12" r="1" fill="#FAFAF7"/>',
};
P.page_result = P.page;

// A pictogram in its black circle. id: a kind, a "became" id, or anything else (then the asterisk for "something else").
export function picto(id, { size = 28, label = '' } = {}) {
  const body = P[id] ?? P.other;
  const named = label ? `role="img" aria-label="${label.replace(/"/g, '')}"` : 'aria-hidden="true"';
  return `<svg class="picto" viewBox="0 0 24 24" width="${size}" height="${size}" ${named}><circle cx="12" cy="12" r="11.5" fill="#313D45"/>${body}</svg>`;
}

// The thin ring icons for controls (one even stroke, round caps, as in all his apps).
const R = {
  back: 'M10 4.5 6.5 8l3.5 3.5',
  close: 'M5.6 5.6 10.4 10.4M10.4 5.6 5.6 10.4',
  add: 'M8 4.8v6.4M4.8 8h6.4',
  search: 'M7.2 4.6a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 1 1 0-5.2M9.1 9.6l2 2',
  grow: 'M9 4.8h2.2V7M7 11.2H4.8V9M11.2 4.8 8.6 7.4M4.8 11.2l2.6-2.6',
  check: 'M5 8.3l2 2 4-4.4',
  pin: 'M6.2 4.8h3.6l-.6 2.6 1.4 1.4H5.4l1.4-1.4zM8 8.8v2.8',
  shelf: 'M4.6 6.2h6.8M4.6 9.8h6.8M5.4 6.2v5M10.6 6.2v5',
  read: 'M4.8 5.4h6.4M4.8 8h6.4M4.8 10.6h3.6',
  bin: 'M5.4 6h5.2l-.5 5.2H5.9zM4.6 6h6.8M7 4.8h2',
  undo: 'M6 6.4H9.2a2 2 0 0 1 0 4H6.6M7.6 4.9 6 6.4l1.6 1.5',
  gear: 'M4.6 6.2h6.8M4.6 9.8h6.8M6.4 5v2.4M9.6 8.6V11',
};
const RING = 'M8 1.5A6.5 6.5 0 1 1 7.99 1.5';

export function ringIcon(id, size = 22) {
  return `<svg class="ring" viewBox="0 0 16 16" width="${size}" height="${size}" aria-hidden="true"><path d="${RING}"/><path d="${R[id] ?? R.add}"/></svg>`;
}

// THE STKRS MARK, built from the shape kit on its 24 grid: a square sticker (radius 2) whose bottom right corner has
// peeled back as a triangle, half a square. body: the sticker's colour; flap: the peeled corner (the colour behind it).
export const MARK = { body: 'M2 0H22a2 2 0 0 1 2 2V14L14 24H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2Z', flap: 'M14 14H24L14 24Z' };

export function stkrsMark(size = 24, { body = '#FFD100', flap = 'currentColor', label = '' } = {}) {
  const named = label ? `role="img" aria-label="${label.replace(/"/g, '')}"` : 'aria-hidden="true"';
  return `<svg class="mark" viewBox="0 0 24 24" width="${size}" height="${size}" ${named}><path d="${MARK.body}" fill="${body}"/><path d="${MARK.flap}" fill="${flap}"/></svg>`;
}

// The mark as it rises from the band's bottom edge: turned so its peeled corner points up, like a peak (as Ref's
// board does in its band), scaled so the half above the edge fills 80 × 40.
export function bandMark({ body = '#FAFAF7', flap = '#313D45' } = {}) {
  return `<svg class="mark" viewBox="0 0 80 40" width="80" height="40" aria-hidden="true"><g transform="translate(40 40) rotate(-135) scale(2.357) translate(-12 -12)"><path d="${MARK.body}" fill="${body}"/><path d="${MARK.flap}" fill="${flap}"/></g></svg>`;
}
