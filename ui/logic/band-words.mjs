// THE BAND'S WORDS: the band at the top of the page (the STKY rulebook's main band) carries the view's name as its
// title and, under it, a label line: the count on the left, a hairline, the day on the right. Pure.
const loose = (scraps) => scraps.filter((s) => !s.movedOn).length;
const became = (scraps) => scraps.filter((s) => s.became.length).length;

export function bandWords(view, scraps = [], now = new Date()) {
  const date = Number.isNaN(now.getTime()) ? '' : now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  if (view === 'routes') {
    const n = became(scraps);
    return { title: 'Routes', place: n ? `${n} became something` : 'Nothing has a route yet', date };
  }
  const n = loose(scraps);
  return { title: 'The wall', place: n ? `${n} loose` : 'Nothing loose', date };
}
