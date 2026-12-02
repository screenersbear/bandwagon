import { describe, expect, it } from 'vitest';
import { bandWords } from '../../ui/logic/band-words.mjs';
import { bandMark, MARK, stkrsMark } from '../../ui/logic/icons.mjs';

const NOW = new Date('2026-12-02T15:00:00Z');
const s = (extra = {}) => ({ movedOn: '', became: [], ...extra });

describe('the band', () => {
  it('the wall: the count of loose scraps and the day', () => {
    expect(bandWords('wall', [s(), s(), s({ movedOn: '2026-12-01T00:00:00Z' })], NOW)).toEqual({ title: 'The wall', place: '2 loose', date: 'Wed, Dec 2' });
    expect(bandWords('wall', [s()], NOW).place).toBe('1 loose');
  });
  it('nothing loose, no scraps given, and a bad date', () => {
    expect(bandWords('wall', [], NOW).place).toBe('Nothing loose');
    expect(bandWords('wall', undefined, NOW).place).toBe('Nothing loose');
    expect(bandWords('wall', [s()], new Date('nope')).date).toBe('');
    expect(typeof bandWords('wall').date).toBe('string');
  });
  it('routes: how many became something', () => {
    expect(bandWords('routes', [s({ became: ['video'] }), s(), s({ became: ['shoot'], movedOn: 'x' })], NOW)).toEqual({ title: 'Routes', place: '2 became something', date: 'Wed, Dec 2' });
    expect(bandWords('routes', [s()], NOW).place).toBe('Nothing has a route yet');
  });
  it('a view it does not know is the wall', () => {
    expect(bandWords('elsewhere', [], NOW).title).toBe('The wall');
  });
});

describe('the STKRS mark', () => {
  it('is a square sticker with its corner peeled, in the colours asked for', () => {
    const svg = stkrsMark(40, { body: '#FFD100', flap: '#313D45' });
    expect(svg).toContain('width="40" height="40"');
    expect(svg).toContain(`<path d="${MARK.body}" fill="#FFD100"/>`);
    expect(svg).toContain(`<path d="${MARK.flap}" fill="#313D45"/>`);
    expect(svg).toContain('aria-hidden="true"');
  });
  it('defaults, and a name when asked', () => {
    expect(stkrsMark()).toContain('width="24"');
    expect(stkrsMark()).toContain('fill="currentColor"');
    expect(stkrsMark(24, { label: 'The "STKRS" mark' })).toContain('role="img" aria-label="The STKRS mark"');
  });
  it('rises from the band turned to a peak', () => {
    expect(bandMark()).toContain('viewBox="0 0 80 40"');
    expect(bandMark()).toContain('rotate(-135)');
    expect(bandMark()).toContain('fill="#FAFAF7"');
    expect(bandMark({ body: '#fff', flap: '#000' })).toContain('fill="#000"');
  });
});
