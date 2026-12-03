import { describe, expect, it } from 'vitest';
import {
  BIG, CORNER, CORNER_H, CUTS, FIELD_W, INK, KIND_WORDS, OWN_SHELF, SHELF_DOTS, cutOf, dotColor, dotShapes, dotSize, dotSvg, fieldOf, fieldSvg,
  KINDS_SHOWN, SMALL, lookOfScrap, ringSvg, smallFieldOf,
} from '../../ui/logic/dots.mjs';
import { icon, ICON_IDS } from '../../ui/logic/icons.mjs';

const scrap = (n, shelf, extra = {}) => ({ id: `20261202-1400${String(n).padStart(2, '0')}-aaaa`, shelf, kind: 'note', pinned: false, ...extra });
const group = (shelf, count, extra = {}) => ({ shelf, scraps: Array.from({ length: count }, (_, i) => scrap(i + 1, shelf, extra)) });

describe('colours and cuts', () => {
  it('each shelf has its colour from the handoff', () => {
    expect(SHELF_DOTS).toEqual({ 'Clients & calls': '#A1062A', 'Shoots & looks': '#FF8A3D', Video: '#0A4FD6', Writing: '#13803F',
      Apps: '#313D45', 'Lists & errands': '#FFD100', Ideas: '#14BFA0' });
    expect(dotColor('Video')).toBe('#0A4FD6');
    expect(dotColor('Zines')).toBe(OWN_SHELF);
    expect(dotColor('')).toBe('#14BFA0');
    expect(dotColor(undefined)).toBe('#14BFA0');
  });
  it('the cut is the kind', () => {
    expect(CUTS).toEqual({ note: 'full', points: 'dot', list: 'half', page: 'ring' });
    expect(cutOf('points')).toBe('dot');
    expect(cutOf('list')).toBe('half');
    expect(cutOf('page')).toBe('ring');
    expect(cutOf('note')).toBe('full');
    expect(cutOf('poster')).toBe('full');
    expect(KIND_WORDS).toEqual({ full: 'a line', dot: 'points', half: 'a checklist', ring: 'a page' });
  });
  it('a scrap\'s look', () => {
    expect(lookOfScrap({ shelf: 'Writing', kind: 'page', pinned: true })).toEqual({ color: '#13803F', cut: 'ring', pinned: true });
    expect(lookOfScrap({ shelf: 'Apps', kind: 'list' })).toEqual({ color: INK, cut: 'half', pinned: false });
  });
});

describe('drawing one dot', () => {
  it('a full dot fills its circle', () => {
    expect(dotShapes({ color: '#A1062A', cut: 'full' }, 52)).toBe('<circle cx="26" cy="26" r="26" fill="#A1062A"/>');
    expect(dotShapes({}, 20, 10, 5)).toBe('<circle cx="20" cy="15" r="10" fill="#313D45"/>');
  });
  it('a list is a thin ring with its left half filled, mango a step darker in the ring', () => {
    expect(dotShapes({ color: '#A1062A', cut: 'half' }, 52)).toBe('<circle cx="26" cy="26" r="22.88" fill="none" stroke="#A1062A" stroke-width="6.24"/><path d="M26 0A26 26 0 0 0 26 52Z" fill="#A1062A"/>');
    expect(dotShapes({ color: '#FFD100', cut: 'half' }, 20)).toContain('stroke="#F2B600"');
    expect(dotShapes({ color: '#FFD100', cut: 'half' }, 20)).toContain('fill="#FFD100"');
  });
  it('a page is a thick ring', () => {
    expect(dotShapes({ color: '#13803F', cut: 'ring' }, 52)).toBe('<circle cx="26" cy="26" r="18.72" fill="none" stroke="#13803F" stroke-width="14.56"/>');
  });
  it('pinned adds one ink hairline at 45 degrees, past the dot on both sides', () => {
    const pinned = dotShapes({ color: '#A1062A', cut: 'full', pinned: true }, 52);
    expect(pinned).toContain('<line class="hair" x1="-21.84" y1="73.84" x2="73.84" y2="-21.84" stroke="#313D45" stroke-width="1"/>');
    expect(dotShapes({ cut: 'full', pinned: false }, 52)).not.toContain('line');
  });
  it('wrapped in an svg, and an empty ring', () => {
    expect(dotSvg({ color: '#0A4FD6', cut: 'full' })).toBe('<svg class="dot" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#0A4FD6"/></svg>');
    expect(dotSvg({ cut: 'full' }, 96)).toContain('width="96"');
    expect(ringSvg()).toBe('<svg class="dot" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9.5" fill="none" stroke="#313D45" stroke-width="1"/></svg>');
    expect(ringSvg(18, '#A1062A', 1.5)).toContain('r="8.25" fill="none" stroke="#A1062A" stroke-width="1.5"');
  });
});

describe('the dot field', () => {
  it('dots are big until about 20, then shrink, never below 14', () => {
    expect(BIG).toBe(52);
    expect(dotSize(0)).toBe(52);
    expect(dotSize(20)).toBe(52);
    expect(dotSize(21)).toBe(51);
    expect(dotSize(80)).toBe(26);
    expect(dotSize(10_000)).toBe(14);
  });
  it('an empty wall is an empty field', () => {
    expect(fieldOf([])).toEqual({ size: 52, height: 0, dots: [] });
    expect(fieldOf(undefined)).toEqual({ size: 52, height: 0, dots: [] });
    expect(fieldSvg(fieldOf([]))).toBe(`<svg class="field-dots" viewBox="0 0 ${FIELD_W} 64" width="${FIELD_W}" height="64" aria-hidden="true"></svg>`);
  });
  it('one dot per scrap, clustered by shelf, touching dots overlap a little', () => {
    const f = fieldOf([group('Clients & calls', 2), group('Video', 1)]);
    expect(f.dots.map((d) => d.color)).toEqual(['#A1062A', '#A1062A', '#0A4FD6']);
    const [a, b, c] = f.dots;
    expect(b.x - a.x).toBeCloseTo(52 * 0.92, 1);
    expect(b.y).toBe(a.y);
    expect(c.x).toBeGreaterThan(b.x + 52);
    expect(f.dots.map((d) => d.id)).toEqual([group('x', 2).scraps[0].id, group('x', 2).scraps[1].id, group('x', 1).scraps[0].id]);
  });
  it('a shelf with more than four wraps onto a staggered second line', () => {
    const f = fieldOf([group('Writing', 6)]);
    expect(f.dots[4].y).toBeGreaterThan(f.dots[0].y);
    expect(f.dots[4].x).toBeCloseTo(f.dots[0].x + 52 * 0.92 * 0.5, 1);
  });
  it('clusters wrap to a new row when they run out of width', () => {
    const f = fieldOf([group('Clients & calls', 3), group('Shoots & looks', 3), group('Video', 3)]);
    expect(f.dots.every((d) => d.x + f.size <= FIELD_W + 0.01)).toBe(true);
    expect(f.dots[3].y).toBeLessThan(f.dots[0].y + f.size);
    expect(f.dots[6].y).toBeGreaterThan(f.dots[0].y + f.size);
    expect(f.dots[6].x).toBe(0);
  });
  it('the field grows when the last dots reach into the corner words', () => {
    const roomy = fieldOf([group('Ideas', 1)]);
    expect(roomy.height).toBe(roomy.dots[0].y + 52);
    const wide = fieldOf([group('Ideas', 4), group('Apps', 2)]);
    const bottom = Math.max(...wide.dots.map((d) => d.y + wide.size));
    expect(wide.height).toBeCloseTo(bottom + CORNER_H, 1);
    expect(CORNER).toBe(84);
  });
  it('pinned scraps keep their own shelf\'s cluster and a hairline; a scrap with no shelf goes with the ideas', () => {
    const f = fieldOf([{ shelf: 'Video', scraps: [scrap(1, 'Video', { pinned: true, kind: 'list' }), scrap(2, '')] }]);
    expect(f.dots[0]).toMatchObject({ color: '#0A4FD6', cut: 'half', pinned: true });
    expect(f.dots[1]).toMatchObject({ color: '#14BFA0', cut: 'full', pinned: false });
    const svg = fieldSvg(f);
    expect(svg).toContain(`<g class="fd" data-id="${f.dots[0].id}">`);
    expect(svg).toContain('class="hair"');
    expect(svg).toContain(`viewBox="0 0 ${FIELD_W} ${f.height}"`);
  });
  it('the same scraps always draw the same field', () => {
    const groups = [group('Clients & calls', 2), group('Writing', 3), group('Ideas', 2)];
    expect(fieldOf(groups)).toEqual(fieldOf(groups));
    expect(fieldOf(groups).dots.every((d) => d.x >= 0 && d.y >= 0)).toBe(true);
  });
});

describe('line icons', () => {
  it('each icon is one even line on a 24 grid; an unknown one is the plus', () => {
    expect(ICON_IDS).toEqual(['search', 'options', 'add', 'back', 'pin', 'grow', 'write', 'move', 'done', 'undo', 'bin']);
    expect(icon('search')).toBe('<svg class="icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="5.5"/><line x1="15" y1="15" x2="19.5" y2="19.5"/></svg>');
    expect(icon('nope')).toBe(icon('add'));
    expect(icon('done', 18)).toContain('width="18" height="18"');
    for (const id of ICON_IDS) expect(icon(id)).toMatch(/^<svg class="icon".*<\/svg>$/);
  });
});

describe('points and the small field', () => {
  it('a points dot is a thin ring with a small full dot in the middle', () => {
    expect(dotShapes({ color: '#0A4FD6', cut: 'dot' }, 20)).toBe('<circle cx="10" cy="10" r="8.8" fill="none" stroke="#0A4FD6" stroke-width="2.4"/><circle cx="10" cy="10" r="4.2" fill="#0A4FD6"/>');
    expect(dotShapes({ color: '#FFD100', cut: 'dot' }, 10)).toContain('stroke="#F2B600"');
    expect(dotShapes({ color: '#FFD100', cut: 'dot' }, 10)).toContain('r="2.1" fill="#FFD100"');
  });
  it('the four kinds in order, each with its cut and its name', () => {
    expect(KINDS_SHOWN.map((k) => [k.kind, k.cut, k.name])).toEqual([
      ['note', 'full', 'a line'], ['points', 'dot', 'points'], ['list', 'half', 'a checklist'], ['page', 'ring', 'a page']]);
    expect(Object.isFrozen(KINDS_SHOWN)).toBe(true);
  });
  it('the small field: a few dots sit in one row at 34px', () => {
    const f = smallFieldOf([group('Video', 3)]);
    expect(f.size).toBe(SMALL);
    expect(f.height).toBe(34);
    expect(f.dots.map((d) => [d.x, d.y])).toEqual([[0, 0], [30.94, 0], [61.88, 0]]);
    expect(f.dots[0]).toEqual({ id: '20261202-140001-aaaa', color: '#0A4FD6', cut: 'full', pinned: false, x: 0, y: 0 });
  });
  it('the small field: a gap between shelves, and a second row when the first is full', () => {
    const two = smallFieldOf([group('Video', 1), group('Writing', 1)]);
    expect(two.dots[1].x).toBe(41.14); // 30.94 + a 10.2 gap
    const f = smallFieldOf([group('Ideas', 10)]);
    expect(f.size).toBe(34);
    expect(f.height).toBe(76);
    expect(f.dots.filter((d) => d.y === 0)).toHaveLength(8);
    expect(f.dots[8]).toMatchObject({ x: 0, y: 42 });
  });
  it('the small field: many dots shrink until two rows hold them, but never below 10px', () => {
    const f = smallFieldOf([group('Ideas', 30)]);
    expect(f.size).toBeLessThan(34);
    expect(new Set(f.dots.map((d) => d.y)).size).toBe(2);
    expect(f.height).toBe(f.size * 2 + 8);
    const lots = smallFieldOf([group('Ideas', 400)]);
    expect(lots.size).toBe(10);
  });
  it('the small field: nothing, or bad input, is an empty row; a scrap with no shelf is an idea', () => {
    expect(smallFieldOf([])).toEqual({ size: 34, height: 34, dots: [] });
    expect(smallFieldOf(undefined)).toEqual({ size: 34, height: 34, dots: [] });
    expect(smallFieldOf([{ shelf: '', scraps: [scrap(1, '')] }]).dots[0].color).toBe('#14BFA0');
  });
});
