import { describe, expect, it } from 'vitest';
import { asChecklist, itemsOf, kindOf, restOf, tally, titleOf, toggleItem } from '../../ui/logic/words.mjs';

describe('titleOf', () => {
  it('takes the first line with words, without marks', () => {
    expect(titleOf('\n\n## Big idea\nmore')).toBe('Big idea');
    expect(titleOf('- [ ] milk\n- eggs')).toBe('milk');
    expect(titleOf('* bullet')).toBe('bullet');
  });
  it('is empty for no words', () => {
    expect(titleOf('')).toBe('');
    expect(titleOf(null)).toBe('');
    expect(titleOf('   \n ')).toBe('');
  });
  it('shortens long lines', () => {
    const t = titleOf('a'.repeat(100), 10);
    expect(t).toHaveLength(10);
    expect(t.endsWith('…')).toBe(true);
    expect(titleOf('a'.repeat(80))).toHaveLength(80);
  });
});

describe('restOf', () => {
  it('joins the lines after the title', () => {
    expect(restOf('Title\none\n\ntwo   three')).toBe('one two three');
    expect(restOf('only')).toBe('');
    expect(restOf(undefined)).toBe('');
  });
  it('shortens', () => {
    expect(restOf(`t\n${'b'.repeat(300)}`, 20)).toHaveLength(20);
    expect(restOf(`t\n${'b'.repeat(220)}`)).toHaveLength(220);
  });
});

describe('items', () => {
  const list = 'Groceries\n- [ ] milk\n- [x] eggs\n* [X] bread\nnot an item';
  it('finds checkboxes with their lines', () => {
    expect(itemsOf(list)).toEqual([{ index: 1, done: false, text: 'milk' }, { index: 2, done: true, text: 'eggs' }, { index: 3, done: true, text: 'bread' }]);
    expect(itemsOf('')).toEqual([]);
    expect(itemsOf(null)).toEqual([]);
  });
  it('ticks and unticks one line only', () => {
    expect(toggleItem(list, 1)).toBe('Groceries\n- [x] milk\n- [x] eggs\n* [X] bread\nnot an item');
    expect(toggleItem(list, 2)).toContain('- [ ] eggs');
    expect(toggleItem(list, 3)).toContain('* [ ] bread');
    expect(toggleItem(list, 4)).toBe(list);
    expect(toggleItem(list, 99)).toBe(list);
    expect(toggleItem(null, 0)).toBe('');
  });
  it('counts done', () => {
    expect(tally(list)).toBe('2 of 3');
    expect(tally('no list')).toBe('');
  });
  it('turns bullets into checkboxes', () => {
    expect(asChecklist('- milk\n  * eggs\n- [x] done\ntext')).toBe('- [ ] milk\n  - [ ] eggs\n- [x] done\ntext');
    expect(asChecklist(null)).toBe('');
  });
});

describe('kindOf', () => {
  it('a few words are a note', () => {
    expect(kindOf('one line')).toBe('note');
    expect(kindOf('')).toBe('note');
    expect(kindOf(null)).toBe('note');
  });
  it('checkboxes or bare bullets are a list', () => {
    expect(kindOf('- [ ] a\n- [x] b')).toBe('list');
    expect(kindOf('- a\n- b\n- c')).toBe('list');
    expect(kindOf('Title\n- [ ] a\n- [ ] b')).toBe('list');
  });
  it('a title with plain bullets stays a note', () => {
    expect(kindOf('Call with Nadia\n- usage 1 year\n- 3 looks')).toBe('note');
    expect(kindOf('- one bullet')).toBe('note');
    expect(kindOf('a\nb\nc\n- [ ] d\n- [ ] e')).toBe('note');
  });
  it('long words are a page', () => {
    expect(kindOf(Array.from({ length: 13 }, (_, i) => `line ${i}`).join('\n'))).toBe('page');
    expect(kindOf('x'.repeat(901))).toBe('page');
    expect(kindOf(Array.from({ length: 12 }, (_, i) => `line ${i}`).join('\n'))).toBe('note');
  });
  it('a page stays a page', () => {
    expect(kindOf('short', 'page')).toBe('page');
    expect(kindOf('short', 'list')).toBe('note');
  });
});
