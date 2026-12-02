import { describe, expect, it } from 'vitest';
import {
  COLORS, DEFAULT_TEXTURE, DEFAULT_WALL, EDGES, SHAPES, TEXTURES, WALLS, colorOf, isColor, isEdge, isShape, isTexture, isWall,
  kindShape, lookOf, restick, shelfColor, stickerOf, tiltOf, unstick,
} from '../../ui/logic/stickers.mjs';
import { stickerRowHtml, stickerWords } from '../../ui/logic/sticker-picker-html.mjs';

const ID = '20261202-140812-x7k2';
const D = '2026-12-02T16:00:00.000Z';
const base = { id: ID, kind: 'note', shelf: 'Video', text: 'one line', sticker: '', color: '', edge: '', changed: '2026-12-02T14:00:00.000Z' };

describe('the choices', () => {
  it('every list has unique ids and a label', () => {
    for (const list of [SHAPES, COLORS, EDGES, WALLS, TEXTURES]) {
      expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
      expect(list.every((x) => x.label.length > 1)).toBe(true);
    }
    expect(SHAPES.map((s) => s.id)).toEqual(['pill', 'label', 'oval', 'ticket', 'cloud', 'tag']);
    expect(EDGES.map((e) => e.id)).toEqual(['white', 'dark', 'both', 'none']);
    expect(WALLS.map((w) => w.id)).toEqual(['paint', 'locker', 'notebook', 'cork', 'kraft', 'concrete']);
    expect(COLORS.every((c) => /^#[0-9A-F]{6}$/.test(c.bg) && /^#[0-9A-F]{6}$/.test(c.ink))).toBe(true);
  });
  it('the checks know their own and nothing else', () => {
    expect(isShape('cloud')).toBe(true);
    expect(isShape('star')).toBe(false);
    expect(isColor('teal')).toBe(true);
    expect(isColor('')).toBe(false);
    expect(isEdge('both')).toBe(true);
    expect(isEdge(undefined)).toBe(false);
    expect(isWall('cork')).toBe(true);
    expect(isWall('Cork')).toBe(false);
    expect(isTexture('grain')).toBe(true);
    expect(isTexture(null)).toBe(false);
  });
  it('colorOf finds a colour, white when it does not know it', () => {
    expect(colorOf('cobalt')).toEqual({ id: 'cobalt', label: 'Cobalt', bg: '#0A4FD6', ink: '#FFFFFF' });
    expect(colorOf('mauve').id).toBe('white');
    expect(colorOf().id).toBe('white');
  });
});

describe('chosen for him', () => {
  it('each known shelf has its colour; Pinned is berry blade', () => {
    expect(shelfColor('Clients & calls')).toBe('tangerine');
    expect(shelfColor('Shoots & looks')).toBe('mango');
    expect(shelfColor('Video')).toBe('cobalt');
    expect(shelfColor('Writing')).toBe('white');
    expect(shelfColor('Apps')).toBe('teal');
    expect(shelfColor('Lists & errands')).toBe('periwinkle');
    expect(shelfColor('Ideas')).toBe('salmon');
    expect(shelfColor('Pinned')).toBe('ink');
  });
  it('a shelf he named gets a steady spare colour; no shelf is Ideas', () => {
    expect(shelfColor('Zines')).toBe(shelfColor('Zines'));
    expect(['orchid', 'green', 'chartreuse', 'peach']).toContain(shelfColor('Zines'));
    expect(['orchid', 'green', 'chartreuse', 'peach']).toContain(shelfColor('x'.repeat(500)));
    const spread = new Set(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'].map(shelfColor));
    expect(spread.size).toBeGreaterThan(2);
    expect(shelfColor('')).toBe('salmon');
    expect(shelfColor(undefined)).toBe('salmon');
  });
  it('the shape follows the kind and the length', () => {
    expect(kindShape({ kind: 'list', text: 'x' })).toBe('ticket');
    expect(kindShape({ kind: 'page', text: 'x' })).toBe('tag');
    expect(kindShape({ kind: 'note', text: 'short' })).toBe('pill');
    expect(kindShape({ kind: 'note', text: 'x'.repeat(48) })).toBe('pill');
    expect(kindShape({ kind: 'note', text: 'x'.repeat(49) })).toBe('label');
    expect(kindShape({ kind: 'note', text: 'two\nlines' })).toBe('label');
    expect(kindShape({ kind: 'note', text: '   ' })).toBe('label');
    expect(kindShape({ kind: 'note' })).toBe('label');
    expect(kindShape({ kind: 'note', text: '  padded line  ' })).toBe('pill');
  });
});

describe('the sticker a scrap shows', () => {
  it('defaults when he has picked nothing', () => {
    expect(stickerOf(base)).toEqual({ shape: 'pill', color: 'cobalt', edge: 'white', auto: { shape: true, color: true, edge: true } });
  });
  it('his picks win, one part at a time', () => {
    expect(stickerOf({ ...base, sticker: 'cloud' })).toEqual({ shape: 'cloud', color: 'cobalt', edge: 'white', auto: { shape: false, color: true, edge: true } });
    expect(stickerOf({ ...base, color: 'salmon' }).auto).toEqual({ shape: true, color: false, edge: true });
    expect(stickerOf({ ...base, edge: 'none' })).toMatchObject({ edge: 'none', auto: { shape: true, color: true, edge: false } });
  });
  it('a broken pick falls back to the default', () => {
    expect(stickerOf({ ...base, sticker: 'star', color: 'gold', edge: 'glow' })).toMatchObject({ shape: 'pill', color: 'cobalt', edge: 'white' });
  });
});

describe('tilt', () => {
  it('is steady per id and stays within 2.4 degrees', () => {
    expect(tiltOf(ID)).toBe(tiltOf(ID));
    const all = Array.from({ length: 300 }, (_, i) => tiltOf(`id-${i}`));
    expect(Math.max(...all)).toBeLessThanOrEqual(2.4);
    expect(Math.min(...all)).toBeGreaterThanOrEqual(-2.4);
    expect(all.some((t) => t > 2)).toBe(true);
    expect(all.some((t) => t < -2)).toBe(true);
    expect(all.every((t) => Math.round(t * 10) === t * 10)).toBe(true);
  });
  it('known values, an empty id and no id', () => {
    expect(tiltOf('')).toBe(-1.7);
    expect(tiltOf(undefined)).toBe(-1.7);
    expect(tiltOf('a')).toBe(tiltOf('a'));
    expect(tiltOf('a')).not.toBe(tiltOf('b'));
  });
});

describe('restick and unstick', () => {
  it('sets one pick and the changed time', () => {
    expect(restick(base, 'shape', 'oval', D)).toEqual({ ...base, sticker: 'oval', changed: D });
    expect(restick(base, 'color', 'teal', D)).toEqual({ ...base, color: 'teal', changed: D });
    expect(restick(base, 'edge', 'dark', D)).toEqual({ ...base, edge: 'dark', changed: D });
  });
  it('an unknown value clears the pick; the same value changes nothing', () => {
    const picked = { ...base, color: 'teal' };
    expect(restick(picked, 'color', 'gold', D)).toEqual({ ...picked, color: '', changed: D });
    expect(restick(picked, 'color', 'teal', D)).toBe(picked);
    expect(restick(base, 'shape', 'star', D)).toBe(base);
    const bare = { id: ID, text: '' };
    expect(restick(bare, 'edge', '', D)).toBe(bare);
  });
  it('an unknown part changes nothing', () => {
    expect(restick(base, 'sticker', 'oval', D)).toBe(base);
    expect(restick(base, undefined, 'oval', D)).toBe(base);
  });
  it('unstick forgets all three, or nothing when there is nothing to forget', () => {
    expect(unstick({ ...base, sticker: 'oval', color: 'teal', edge: 'both' }, D)).toEqual({ ...base, changed: D });
    expect(unstick({ ...base, edge: 'dark' }, D)).toEqual({ ...base, changed: D });
    expect(unstick({ ...base, sticker: 'oval' }, D).sticker).toBe('');
    expect(unstick({ ...base, color: 'teal' }, D).color).toBe('');
    expect(unstick(base, D)).toBe(base);
  });
});

describe('the look on this device', () => {
  it('keeps good picks and replaces bad ones', () => {
    expect(lookOf({ wall: 'cork', texture: 'grain' })).toEqual({ wall: 'cork', texture: 'grain' });
    expect(lookOf({ wall: 'brick', texture: 'grain' })).toEqual({ wall: DEFAULT_WALL, texture: 'grain' });
    expect(lookOf({ wall: 'locker', texture: 'glitter' })).toEqual({ wall: 'locker', texture: DEFAULT_TEXTURE });
    expect(lookOf(null)).toEqual({ wall: 'paint', texture: 'halftone' });
    expect(lookOf('cork')).toEqual({ wall: 'paint', texture: 'halftone' });
  });
});

describe('the sticker row in an open scrap', () => {
  it('says what it is and that it was chosen for him', () => {
    expect(stickerWords(base)).toEqual({ words: 'Cobalt pill, white cut', small: 'Chosen for you from its shelf. Pick your own.' });
    expect(stickerWords({ ...base, edge: 'dark' })).toEqual({ words: 'Cobalt pill, ink line', small: 'Your pick.' });
    expect(stickerWords({ ...base, color: 'mango', sticker: 'ticket' }).words).toBe('Mango ticket, white cut');
    expect(stickerWords({ ...base, sticker: 'cloud' }).words).toBe('Cobalt scallop, white cut');
  });
  it('closed: only the row', () => {
    const html = stickerRowHtml(base, false);
    expect(html).toContain('data-row="sticker" aria-expanded="false"');
    expect(html).not.toContain('sticker-panel');
  });
  it('open: every shape, colour and edge, his current ones pressed, drawn in his other picks', () => {
    const html = stickerRowHtml({ ...base, color: 'salmon', edge: 'both' }, true);
    expect(html).toContain('aria-expanded="true"');
    expect((html.match(/data-shape=/g) ?? []).length).toBe(SHAPES.length);
    expect((html.match(/data-color=/g) ?? []).length).toBe(COLORS.length);
    expect((html.match(/data-edge=/g) ?? []).length).toBe(EDGES.length);
    expect(html).toContain('data-shape="pill" aria-pressed="true"');
    expect(html).toContain('data-shape="cloud" aria-pressed="false" aria-label="Scallop"><span class="sticker s-cloud c-salmon e-both">');
    expect(html).toContain('data-color="salmon" aria-pressed="true"');
    expect(html).toContain('data-edge="none" aria-pressed="false" aria-label="No edge"><span class="sticker s-pill c-salmon e-none">');
    expect(html).toContain('data-act="unstick"');
  });
  it('the way back to automatic shows only when he picked something', () => {
    expect(stickerRowHtml(base, true)).not.toContain('unstick');
    expect(stickerRowHtml({ ...base, sticker: 'oval' }, true)).toContain('unstick');
    expect(stickerRowHtml({ ...base, color: 'oval' }, true)).not.toContain('unstick');
  });
});
