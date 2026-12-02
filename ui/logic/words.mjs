// READING A SCRAP'S WORDS: its title, whether it is a list, its list items, and ticking one. Lists are plain markdown
// ("- [ ] milk", "- [x] eggs"), so they read the same in any other tool.

const ITEM = /^\s*[-*]\s+\[( |x|X)\]\s?(.*)$/;
const BULLET = /^\s*[-*]\s+(.*)$/;

// The first line with words, without markdown marks, at most `most` letters.
export function titleOf(text, most = 80) {
  const line = String(text ?? '').split('\n').map((l) => l.replace(/^#+\s*/, '').replace(ITEM, '$2').replace(BULLET, '$1').trim()).find(Boolean) ?? '';
  return line.length > most ? `${line.slice(0, most - 1).trimEnd()}…` : line;
}

// The words after the title, joined, for a card's preview.
export function restOf(text, most = 220) {
  const lines = String(text ?? '').split('\n').filter((l) => l.trim());
  const rest = lines.slice(1).join(' ').replace(/\s+/g, ' ').trim();
  return rest.length > most ? `${rest.slice(0, most - 1).trimEnd()}…` : rest;
}

// [{ index (its line), done, text }] for every checkbox line.
export function itemsOf(text) {
  return String(text ?? '').split('\n').flatMap((line, index) => {
    const m = ITEM.exec(line);
    return m ? [{ index, done: m[1] !== ' ', text: m[2].trim() }] : [];
  });
}

// note, list or page, from the words: a list when most lines are checkboxes, or when every line is a plain bullet
// ("- milk" lines with no title: notes from a call with a title and bullets stay notes); a page when it is long
// (more than 12 lines with words or 900 letters). A scrap he grew into a page stays a page, and one he made a list
// stays a list while it has a checkbox left (keep).
export function kindOf(text, keep = '') {
  if (keep === 'page') return 'page';
  if (keep === 'list' && itemsOf(text).length) return 'list';
  const lines = String(text ?? '').split('\n').filter((l) => l.trim());
  if (!lines.length) return 'note';
  const boxes = lines.filter((l) => ITEM.test(l)).length;
  const bullets = lines.filter((l) => BULLET.test(l)).length;
  if ((boxes >= 2 && boxes / lines.length >= 0.6) || (bullets >= 2 && bullets === lines.length)) return 'list';
  return lines.length > 12 || String(text).length > 900 ? 'page' : 'note';
}

// Plain bullets ("- milk") become checkboxes ("- [ ] milk"), so a typed list can be ticked.
export function asChecklist(text) {
  return String(text ?? '').split('\n').map((line) => (ITEM.test(line) ? line : line.replace(/^(\s*)[-*]\s+(.*)$/, '$1- [ ] $2'))).join('\n');
}

// The jot line's words when he turns List on: the first line is the title, every other line one thing to do
// ("- [ ] milk"). One line alone is the list's first item. Marks he typed himself are not doubled; a ticked one stays.
const asItem = (line) => {
  const m = ITEM.exec(line);
  return m ? `- [${m[1] === ' ' ? ' ' : 'x'}] ${m[2].trim()}` : `- [ ] ${line.replace(BULLET, '$1').trim()}`;
};
const bare = (line) => line.replace(ITEM, '$2').replace(BULLET, '$1').trim();
export function jotAsList(text) {
  const lines = String(text ?? '').split(/\r?\n/).filter((l) => bare(l));
  if (lines.length < 2) return lines.length ? asItem(lines[0]) : '';
  return [bare(lines[0]), ...lines.slice(1).map(asItem)].join('\n');
}

// The words with the item on line `index` ticked or unticked. Any other line is left exactly as it was.
export function toggleItem(text, index) {
  const lines = String(text ?? '').split('\n');
  const m = ITEM.exec(lines[index] ?? '');
  if (!m) return String(text ?? '');
  lines[index] = lines[index].replace(/\[( |x|X)\]/, m[1] === ' ' ? '[x]' : '[ ]');
  return lines.join('\n');
}

// "3 of 5" for a list's card, or '' when it has no items.
export function tally(text) {
  const items = itemsOf(text);
  return items.length ? `${items.filter((i) => i.done).length} of ${items.length}` : '';
}
