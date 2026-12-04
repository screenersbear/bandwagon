// WRITING STRAIGHT INTO A CHECKLIST'S ITEMS (Starky, 2026-12-03: editing a list was "cumbersome", behind "Edit the
// words"). Each item in an open checklist is a line he types in; Return makes a new item under it, Backspace in an
// empty item takes it away, and the last row adds one more. Every change keeps the plain markdown ("- [ ] milk") and
// leaves every other line exactly as it was. Line numbers are the item's line in the words (itemsOf's `index`).

const ITEM = /^(\s*[-*]\s+\[( |x|X)\]\s?)(.*)$/;
const lines = (text) => String(text ?? '').split('\n');
const clean = (words) => String(words ?? '').replace(/[\r\n]+/g, ' ');

// The item on line `index` now says `words` (its box, ticked or not, stays).
export function setItemText(text, index, words) {
  const all = lines(text);
  const m = ITEM.exec(all[index] ?? '');
  if (!m) return String(text ?? '');
  all[index] = `${m[1].endsWith(' ') ? m[1] : `${m[1]} `}${clean(words)}`;
  return all.join('\n');
}

// A new empty item right under line `index` (or at the end when that line is not an item). { text, index }.
export function addItemAfter(text, index) {
  const all = lines(text);
  const at = ITEM.test(all[index] ?? '') ? index + 1 : all.length;
  all.splice(at, 0, '- [ ] ');
  return { text: all.join('\n'), index: at };
}

// A new item with these words at the end of the checklist (after its last item). { text, index }.
export function appendItem(text, words) {
  const all = lines(text);
  const last = all.reduce((at, line, i) => (ITEM.test(line) ? i : at), -1);
  const at = last === -1 ? (all.length === 1 && !all[0].trim() ? 0 : all.length) : last + 1;
  if (at === 0) all[0] = `- [ ] ${clean(words)}`;
  else all.splice(at, 0, `- [ ] ${clean(words)}`);
  return { text: all.join('\n'), index: at };
}

// Line `index` taken away, if it is an item. { text, index: the item before it, or -1 }.
export function dropItem(text, index) {
  const all = lines(text);
  if (!ITEM.test(all[index] ?? '')) return { text: String(text ?? ''), index: -1 };
  all.splice(index, 1);
  let before = -1;
  for (let i = index - 1; i >= 0; i -= 1) if (ITEM.test(all[i])) { before = i; break; }
  return { text: all.join('\n'), index: before };
}
