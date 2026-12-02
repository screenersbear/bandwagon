import { describe, expect, it } from 'vitest';
import { cardHtml, stickerClass, wallHtml, whenWords } from '../../ui/logic/wall-html.mjs';
import { routesHtml, routesSvg } from '../../ui/logic/routes-html.mjs';
import { actionsHtml, checklistHtml, headHtml, rowsHtml, scrapHtml, wordsHtml } from '../../ui/logic/scrap-html.mjs';
import { lookHtml, macSettingsHtml, phoneSettingsHtml } from '../../ui/logic/settings-html.mjs';
import { picto, ringIcon } from '../../ui/logic/icons.mjs';
import { BUTTONS, ICONS, messageFor, pressOnBar, wordsFor } from '../../ui/logic/window-words.mjs';
import { tidy } from '../../ui/logic/scrap-format.mjs';

const NOW = Date.parse('2026-12-02T15:00:00Z');
const mk = (n, extra = {}) => tidy({ id: `20261202-1400${String(n).padStart(2, '0')}-aaaa`, made: '2026-12-01T10:00:00.000Z', changed: '2026-12-02T14:59:30.000Z', shelf: 'Video', text: `Reel ${n}\nmore words`, ...extra });

describe('whenWords', () => {
  it('reads like a person', () => {
    expect(whenWords('2026-12-02T14:59:30Z', NOW)).toBe('Just now');
    expect(whenWords('2026-12-02T14:50:00Z', NOW)).toBe('10 min ago');
    expect(whenWords('2026-12-02T10:00:00Z', NOW)).toBe('5 h ago');
    expect(whenWords('2026-12-01T10:00:00Z', NOW)).toBe('Yesterday');
    expect(whenWords('2026-11-20T10:00:00Z', NOW)).toBe('Nov 20');
    expect(whenWords('nope', NOW)).toBe('');
    expect(whenWords('2030-01-01T00:00:00Z', NOW)).toBe('Just now');
    expect(whenWords(new Date().toISOString())).toBe('Just now');
  });
});

describe('the wall', () => {
  it('a card escapes words and shows where it came from', () => {
    const html = cardHtml(mk(1, { text: '<b>hi</b>\nrest', from: 'phone', became: ['video'] }), NOW);
    expect(html).toContain('&lt;b&gt;hi&lt;/b&gt;');
    expect(html).toContain('from your phone');
    expect(html).toContain('Became a video');
    expect(html).toContain('<p class="card-rest">rest</p>');
  });
  it('a list card has tick buttons and a tally', () => {
    const html = cardHtml(mk(2, { kind: 'list', text: '- [ ] a\n- [x] b' }), NOW);
    expect(html).toContain('data-tick="0" aria-pressed="false"');
    expect(html).toContain('data-tick="1" aria-pressed="true"');
    expect(html).toContain('1 of 2');
    expect(html).not.toContain('card-rest');
  });
  it('a pinned card and an empty one', () => {
    expect(cardHtml(mk(3, { pinned: true }), NOW)).toContain('data-shelf="Pinned"');
    expect(cardHtml(mk(4, { text: '' }), NOW)).toContain('Empty scrap');
  });
  it('a card is a sticker: shape, colour, edge and a steady tilt', () => {
    const html = cardHtml(mk(5, { text: 'one line', color: 'salmon', edge: 'dark' }), NOW);
    expect(html).toContain('class="card sticker s-pill c-salmon e-dark"');
    expect(html).toMatch(/style="--tilt:-?\d(\.\d)?deg"/);
    expect(html).toContain('<div class="st-cut"><div class="st-body">');
    expect(cardHtml(mk(5), NOW)).toContain('s-label c-cobalt e-white');
    expect(cardHtml(mk(6, { pinned: true }), NOW)).toContain('class="st-tape"');
    expect(cardHtml(mk(6), NOW)).not.toContain('st-tape');
    expect(stickerClass(mk(1, { kind: 'list', sticker: 'cloud' }))).toBe('sticker s-cloud c-cobalt e-white');
  });
  it('a card with nothing to say underneath has no foot', () => {
    expect(cardHtml({ ...mk(7), changed: 'never' }, NOW)).not.toContain('card-foot');
    expect(cardHtml(mk(7), NOW)).toContain('card-foot');
  });
  it('shelf titles with their marks, the pairing note and empty states', () => {
    const html = wallHtml([mk(1), mk(2, { movedOn: '2026-12-02T00:00:00.000Z' })], { now: NOW, paired: false });
    expect(html).toContain('data-pair');
    expect(html).toContain('<svg class="shelf-mark c-cobalt"');
    expect(html).toContain('<h3>Video</h3><span class="count">1</span>');
    expect(html).not.toContain('wall-note');
    expect(wallHtml([mk(1), mk(2)], { now: NOW, searching: true })).toContain('2 scraps match what you typed.');
    expect(wallHtml([], { searching: true })).toContain('Nothing matches');
    expect(wallHtml([mk(1)], { searching: true })).toContain('1 scrap matches what you typed.');
    expect(wallHtml([])).toContain('<svg class="mark"');
    expect(wallHtml([])).toContain('The wall is bare');
  });
});

describe('routes', () => {
  it('no routes yet', () => {
    expect(routesSvg([mk(1)])).toBe('');
    const html = routesHtml([mk(1)], NOW);
    expect(html).toContain('open it and say so');
    expect(html).not.toContain('Moved on');
  });
  it('bands, lanes and the moved-on list', () => {
    const list = [mk(1, { became: ['video'] }), mk(2, { became: ['zine'], movedOn: '2026-12-02T12:00:00.000Z' }), mk(3, { movedOn: '2026-12-02T13:00:00.000Z' })];
    const html = routesHtml(list, NOW);
    expect(html).toContain('2 scraps have become something');
    expect(html).toContain('Became something, still loose');
    expect((html.match(/class="band /g) ?? []).length).toBe(2);
    expect(html).toContain('>video<');
    expect(html).toContain('>zine<');
    expect(html.indexOf('Reel 3')).toBeLessThan(html.indexOf('Reel 2', html.indexOf('Moved on')));
    expect(routesHtml([mk(1, { became: ['video'] })])).toContain('1 scrap has');
    const loose = routesHtml([mk(1, { became: ['video'], changed: '2026-12-02T10:00:00.000Z' }), mk(2, { became: ['zine'], changed: '2026-12-02T12:00:00.000Z' }), mk(5, { became: ['shoot'], changed: '2026-12-02T11:00:00.000Z' })], NOW);
    expect(loose).toContain('Became something, still loose');
    const listed = loose.slice(loose.indexOf('still loose'));
    expect(listed.indexOf('Reel 2')).toBeLessThan(listed.indexOf('Reel 5'));
    expect(listed.indexOf('Reel 5')).toBeLessThan(listed.indexOf('Reel 1'));
    expect(loose).not.toContain('Moved on');
    const three = [mk(1, { movedOn: '2026-12-02T10:00:00.000Z' }), mk(2, { movedOn: '2026-12-02T12:00:00.000Z' }), mk(3, { movedOn: '2026-12-02T11:00:00.000Z' })];
    const order = routesHtml(three, NOW);
    expect(order.indexOf('Reel 2')).toBeLessThan(order.indexOf('Reel 3'));
    expect(order.indexOf('Reel 3')).toBeLessThan(order.indexOf('Reel 1'));
    expect(routesHtml([mk(4, { text: '', movedOn: '2026-12-02T10:00:00.000Z' })], NOW)).toContain('Empty scrap');
  });
});

describe('one scrap', () => {
  it('the head shows kind, pin and read for pages', () => {
    expect(headHtml(mk(1))).not.toContain('data-act="read"');
    expect(headHtml(mk(1, { kind: 'page' }), { reading: true })).toContain('aria-label="Write"');
    expect(headHtml(mk(1, { kind: 'page' }))).toContain('Read it as a page');
    expect(headHtml(mk(1, { pinned: true }))).toContain('aria-label="Unpin"');
  });
  it('words: textarea, checklist, or a read page', () => {
    expect(wordsHtml(mk(1))).toContain('<textarea');
    expect(wordsHtml(mk(1, { kind: 'list', text: '- [ ] a' }))).toContain('class="checklist"');
    expect(wordsHtml(mk(1, { kind: 'page', text: '# T' }), { reading: true })).toContain('<h2>T</h2>');
    expect(wordsHtml(mk(1, { kind: 'page', text: '' }), { reading: true })).toContain('Nothing written yet');
    expect(checklistHtml('no items')).toBe('');
    expect(checklistHtml('- [x] done')).toContain('class="done"');
  });
  it('rows open one at a time and end in something else', () => {
    const closed = rowsHtml(mk(1));
    expect(closed).toContain('Nothing yet');
    expect(closed).not.toContain('row-panel');
    const shelf = rowsHtml(mk(1, { shelf: 'Zines', sortedBy: 'you' }), 'shelf');
    expect(shelf).toContain('Something else: name a shelf');
    expect(shelf).toContain('data-shelf="Zines"');
    expect(shelf).toContain('Let STKRS sort it again');
    expect(rowsHtml(mk(1), 'shelf')).not.toContain('sort it again');
    const became = rowsHtml(mk(1, { became: ['video', 'zine'], becameNote: 'on youtube' }), 'became');
    expect(became).toContain('data-became="video" aria-pressed="true"');
    expect(became).toContain('data-became="zine" aria-pressed="true"');
    expect(became).toContain('Something else: say what it became');
    expect(became).toContain('value="on youtube"');
    expect(rowsHtml(mk(1, { shelf: '' }))).toContain('>Ideas<');
    expect(closed).toContain('data-row="sticker" aria-expanded="false"');
    expect(rowsHtml(mk(1), 'sticker')).toContain('sticker-panel');
  });
  it('actions: grow, check off or bring back, and throw away twice', () => {
    expect(actionsHtml(mk(1))).toContain('Grow into a page');
    expect(actionsHtml(mk(1, { kind: 'page' }))).not.toContain('Grow into a page');
    expect(actionsHtml(mk(1, { movedOn: '2026-12-02T00:00:00.000Z' }))).toContain('Bring it back');
    expect(actionsHtml(mk(1), { armed: true })).toContain('Press again');
    expect(actionsHtml(mk(1, { from: 'keep' }))).toContain('on Google Keep');
    expect(actionsHtml(mk(1, { from: 'phone' }))).toContain('on your phone');
    expect(actionsHtml(mk(1))).toContain('on your Mac');
    expect(scrapHtml(mk(1))).toContain('sheet-body');
    expect(scrapHtml(mk(1), { open: 'became' })).toContain('row-panel');
  });
});

describe('settings', () => {
  it('the Mac: make a key, paste it, then the code', () => {
    const first = macSettingsHtml({ folder: '/x', mother: false, line: '' });
    expect(first).toContain('Make a phone key on GitHub');
    expect(first).toContain('not on this Mac yet');
    expect(macSettingsHtml({ folder: '/x', pairError: 'Nope <x>' })).toContain('Nope &lt;x&gt;');
    const code = macSettingsHtml({ folder: '/x', mother: true, line: 'Syncing.', pairLink: 'https://l', qr: '<svg id="q"></svg>' });
    expect(code).toContain('<svg id="q">');
    expect(code).toContain('Connected');
    expect(code).toContain('Syncing.');
  });
  it('the wall block, on both, with his picks pressed', () => {
    const mac = macSettingsHtml({ folder: '/x', look: { wall: 'cork', texture: 'grain' } });
    expect(mac).toContain('data-wall="cork" aria-pressed="true"');
    expect(mac).toContain('data-wall="paint" aria-pressed="false"');
    expect(mac).toContain('data-texture="grain" aria-pressed="true"');
    expect(mac).toContain('<span class="wall-swatch w-locker"></span>Locker');
    expect(phoneSettingsHtml({ paired: false })).toContain('data-wall="paint" aria-pressed="true"');
    expect(lookHtml({ wall: 'nope' })).toContain('data-texture="halftone" aria-pressed="true"');
  });
  it('the phone: pair, or sync now', () => {
    expect(phoneSettingsHtml({ paired: false })).toContain('Paste the link from your Mac');
    expect(phoneSettingsHtml({ paired: true, line: 'Synced.', standalone: true })).toContain('Sync now');
    expect(phoneSettingsHtml({ paired: true, line: '', standalone: true })).not.toContain('Add to Home Screen');
    expect(phoneSettingsHtml({ paired: false, standalone: false })).toContain('Add to Home Screen');
  });
});

describe('icons and the window bar', () => {
  it('pictograms in circles, with a name when asked', () => {
    expect(picto('video')).toContain('aria-hidden="true"');
    expect(picto('video', { label: 'A "video"' })).toContain('aria-label="A video"');
    expect(picto('nothing-known')).toContain('M12 6v12');
    expect(picto('page', { size: 40 })).toContain('width="40"');
    expect(ringIcon('nothing')).toContain('M8 4.8v6.4');
    expect(ringIcon('back', 10)).toContain('width="10"');
  });
  it('the four buttons', () => {
    expect(BUTTONS).toEqual(['close', 'hide', 'compact', 'full']);
    expect(Object.keys(ICONS)).toEqual(BUTTONS);
    expect(wordsFor('close')).toBe('Close (STKRS stays in the menu bar)');
    expect(wordsFor('hide')).toBe('Hide');
    expect(wordsFor('compact')).toBe('Small window');
    expect(wordsFor('compact', { small: true })).toBe('Back to the full window');
    expect(wordsFor('full')).toBe('Full screen');
    expect(wordsFor('full', { full: true })).toBe('Leave full screen');
    expect(wordsFor('full', undefined)).toBe('Full screen');
    expect(messageFor('compact')).toEqual({ compact: true });
    expect(messageFor('compact', true)).toEqual({ compact: false });
    expect(messageFor('close')).toEqual({ window: 'close' });
    expect(pressOnBar({ y: 10, clicks: 1, onControl: false })).toEqual({ drag: true });
    expect(pressOnBar({ y: 10, clicks: 2, onControl: false })).toEqual({ window: 'zoom' });
    expect(pressOnBar({ y: 10, clicks: 1, onControl: true })).toBe(null);
    expect(pressOnBar({ y: 60, clicks: 1, onControl: false })).toBe(null);
    expect(pressOnBar({ y: 60, clicks: 1, onControl: false, barHeight: 70 })).toEqual({ drag: true });
  });
});
