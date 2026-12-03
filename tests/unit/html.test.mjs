import { describe, expect, it } from 'vitest';
import { fieldHtml, groupsOf, keyHtml, noteOf, rowHtml, shelfListHtml, wallHtml, whenWords, wordCount } from '../../ui/logic/wall-html.mjs';
import { END_X, MAP_W, ROW, endOf, routeMap, routeSvg, routesHtml } from '../../ui/logic/routes-html.mjs';
import { aboutLines, actionsHtml, becameHtml, checklistHtml, headHtml, moveHtml, scrapHtml, topHtml, wordsHtml } from '../../ui/logic/scrap-html.mjs';
import { macSettingsHtml, phoneSettingsHtml, stepHtml } from '../../ui/logic/settings-html.mjs';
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
  it('a row: its dot, its title (escaped), the short note, and words for VoiceOver', () => {
    const row = rowHtml(mk(1, { text: '<b>Reel</b> & more' }), NOW);
    expect(row).toContain('class="row" data-id="20261202-140001-aaaa" data-shelf="Video"');
    expect(row).toContain('<span class="t">&lt;b&gt;Reel&lt;/b&gt; &amp; more</span>');
    expect(row).toContain('<span class="m">today</span>');
    expect(row).toContain('aria-label="&lt;b&gt;Reel&lt;/b&gt; &amp; more. a line, today"');
    expect(row).toContain('fill="#0A4FD6"');
    expect(row).not.toContain('aria-current');
  });
  it('a pinned list row, an empty one, and the open one marked', () => {
    const list = rowHtml(mk(2, { kind: 'list', pinned: true, text: 'Kit\n- [x] tape\n- [ ] gels' }), NOW, '20261202-140002-aaaa');
    expect(list).toContain('aria-label="Kit. a list, pinned, 1 of 2"');
    expect(list).toContain('class="hair"');
    expect(list).toContain('aria-current="true"');
    const empty = rowHtml(mk(3, { text: '', changed: '2026-11-01T10:00:00.000Z' }), NOW);
    expect(empty).toContain('<span class="t">Empty scrap</span>');
    expect(empty).not.toContain('class="m"');
    expect(empty).toContain('aria-label="Empty scrap. a line"');
    expect(rowHtml(mk(4, { shelf: '' }), NOW)).toContain('data-shelf="Ideas"');
  });
  it('the note: progress, then what it became, then a page\'s length, then today', () => {
    expect(noteOf(mk(1, { kind: 'list', text: 'a\n- [x] b\n- [ ] c\n- [ ] d', became: ['video'] }), NOW)).toBe('1 of 3');
    expect(noteOf(mk(1, { kind: 'list', text: 'just a title', became: ['client job'] }), NOW)).toBe('to a client job');
    expect(noteOf(mk(1, { became: ['zine'] }), NOW)).toBe('to zine');
    expect(noteOf(mk(1, { kind: 'page', text: 'One two three' }), NOW)).toBe('3 words');
    expect(noteOf(mk(1, { kind: 'page', text: 'One' }), NOW)).toBe('1 word');
    expect(noteOf(mk(1, { changed: '2026-12-02T01:00:00.000Z' }), NOW)).toBe('today');
    expect(noteOf(mk(1, { changed: '2026-12-01T23:00:00.000Z' }), Date.parse('2026-12-02T23:00:00'))).toBe('');
    expect(noteOf({ ...mk(1), changed: 'nope', became: undefined })).toBe('');
  });
  it('counts words the way he would', () => {
    expect(wordCount("It's a still, from a film-that doesn't exist.")).toBe(8);
    expect(wordCount('')).toBe(0);
    expect(wordCount(undefined)).toBe(0);
    expect(wordCount('— ** 3 rolls')).toBe(2);
  });
  it('groups by shelf in his order, pinned first inside its shelf, Ideas last, moved-on left out', () => {
    const g = groupsOf([mk(1, { shelf: 'Ideas' }), mk(2, { shelf: 'Zines' }), mk(3), mk(4, { pinned: true, changed: '2026-11-01T00:00:00.000Z' }),
      mk(5, { shelf: 'Clients & calls' }), mk(6, { movedOn: '2026-12-01T00:00:00.000Z' }), mk(7, { shelf: '' })]);
    expect(g.map((x) => x.shelf)).toEqual(['Clients & calls', 'Video', 'Zines', 'Ideas']);
    expect(g[1].scraps.map((x) => x.id.slice(13, 15))).toEqual(['04', '03']);
    expect(g[3].scraps).toHaveLength(2);
    expect(groupsOf(undefined)).toEqual([]);
  });
  it('the field\'s corner: loose, pinned and the day', () => {
    const f = fieldHtml([mk(1, { pinned: true }), mk(2)], NOW);
    expect(f).toContain('<b>2 loose</b><span>1 pinned</span><span>Wednesday</span><span>2 December</span>');
    expect(f).toContain('class="field-dots"');
    expect(fieldHtml([], NOW)).toContain('<b>Nothing loose</b><span>Wednesday</span>');
    expect(fieldHtml([mk(1)], NOW)).not.toContain('pinned');
  });
  it('the key and the shelf list', () => {
    const key = keyHtml();
    expect(key.match(/<span>/g)).toHaveLength(4);
    expect(key).toContain('a line</span>');
    expect(key).toContain('pinned</span>');
    expect(keyHtml(12)).toContain('width="12"');
    const list = shelfListHtml([mk(1), mk(2), mk(3, { shelf: 'Writing' })]);
    expect(list).toContain('<span>Video</span><span class="m">2</span>');
    expect(list).not.toContain('Apps');
    const all = shelfListHtml([mk(1), mk(2, { shelf: 'Zines' })], { all: true, words: true, s: 20 });
    expect(all).toContain('<span>Apps</span><span class="m">none loose</span>');
    expect(all).toContain('<span>Video</span><span class="m">1 loose</span>');
    expect(all.indexOf('Zines')).toBeLessThan(all.indexOf('Ideas'));
    expect(all).toContain('width="20"');
    expect(shelfListHtml([], { all: true })).toContain('<span>Ideas</span><span class="m"></span>');
  });
  it('the rows, the pairing note and the empty states', () => {
    const wall = wallHtml([mk(1), mk(2, { shelf: 'Writing' })], { now: NOW });
    expect(wall).toContain('<h3 class="sh">Video</h3>');
    expect(wall.indexOf('Video')).toBeLessThan(wall.indexOf('Writing'));
    expect(wall).toContain('class="key"');
    expect(wall).not.toContain('paired-note');
    expect(wallHtml([mk(1)], { paired: false })).toContain('data-pair');
    expect(wallHtml([mk(1)], { searching: true })).toContain('1 scrap matches what you typed.');
    expect(wallHtml([mk(1), mk(2)], { searching: true })).toContain('2 scraps match what you typed.');
    expect(wallHtml([])).toContain('Nothing loose. Type a thought above');
    expect(wallHtml([], { searching: true })).toContain('Nothing matches that.');
    expect(wallHtml([mk(1)], { open: '20261202-140001-aaaa' })).toContain('aria-current="true"');
  });
});

describe('routes', () => {
  const moved = (n, extra) => mk(n, { movedOn: `2026-11-${String(10 + n).padStart(2, '0')}T10:00:00.000Z`, ...extra });
  it('nothing moved on yet', () => {
    expect(routesHtml([mk(1)])).toContain('Nothing has moved on yet.');
    expect(routesHtml(undefined)).toContain('Nothing has moved on yet.');
    expect(routeMap([])).toEqual({ height: 0, rows: [], ends: [] });
    expect(routeSvg(routeMap([]))).toBe('');
  });
  it('where a scrap went: the first thing it became, or done', () => {
    expect(endOf(mk(1, { became: ['video', 'post'] }))).toBe('video');
    expect(endOf(mk(1))).toBe('done');
    expect(endOf({})).toBe('done');
  });
  it('the map: shelves down the left in his order, ends down the right in the became order, done last', () => {
    const m = routeMap([moved(1, { shelf: 'Writing', became: ['newsletter'] }), moved(2, { shelf: 'Clients & calls', became: ['client job'] }),
      moved(3, { shelf: 'Clients & calls' }), moved(4, { shelf: 'Zines', became: ['zine'], kind: 'list' }), moved(5, { shelf: 'Clients & calls', became: ['shoot'] }), mk(6)]);
    expect(m.rows.map((r) => r.shelf)).toEqual(['Clients & calls', 'Writing', 'Zines']);
    expect(m.rows.map((r) => r.y)).toEqual([40, 40 + ROW, 40 + 2 * ROW]);
    expect(m.ends.map((e) => [e.end, e.label, e.count])).toEqual([['shoot', 'Shoot', 1], ['newsletter', 'Newsletter', 1], ['client job', 'Client job', 1], ['zine', 'Zine', 1], ['done', 'Done', 1]]);
    expect(m.height).toBe(40 + 4 * ROW + 40);
    expect(m.rows[0].dots.map((d) => d.x)).toEqual([11, 31, 51]);
    expect(m.rows[2].dots[0]).toMatchObject({ cut: 'half', end: 'zine' });
  });
  it('shelves and ends he named sort by name after the known ones; a scrap with no shelf goes with the ideas', () => {
    const m = routeMap([moved(1, { shelf: 'Zines', became: ['zine'] }), moved(2, { shelf: 'Apples', became: ['mural'] }), moved(3, { shelf: '' }),
      moved(4, { shelf: 'Video', became: ['zine'] }), moved(5, { shelf: 'Video', became: ['app change'] })]);
    expect(m.rows.map((r) => r.shelf)).toEqual(['Video', 'Ideas', 'Apples', 'Zines']);
    expect(m.ends.map((e) => e.end)).toEqual(['app change', 'mural', 'zine', 'done']);
    expect(m.rows[0].dots.map((d) => d.end)).toEqual(['zine', 'app change']);
  });
  it('more than eleven on one shelf: the rest are counted in words', () => {
    const many = Array.from({ length: 14 }, (_, i) => moved(i + 1, { shelf: 'Video' }));
    const m = routeMap(many);
    expect(m.rows[0].dots).toHaveLength(11);
    expect(m.rows[0].more).toBe(3);
    expect(routeSvg(m)).toContain('VIDEO +3</text>');
  });
  it('the svg: a line from each dot to its ring, the count in the ring, the name under it', () => {
    const svg = routeSvg(routeMap([moved(1, { shelf: 'Writing', became: ['newsletter'] }), moved(2, { shelf: 'Video', became: ['newsletter'] })]));
    expect(svg).toContain(`viewBox="0 0 ${MAP_W} 150"`);
    expect(svg).toContain(`<line x1="11" y1="40" x2="${END_X}" y2="40"/>`);
    expect(svg).toContain(`<line x1="11" y1="110" x2="${END_X}" y2="40"/>`);
    expect(svg).toContain(`<text class="count" x="${END_X}" y="44">2</text>`);
    expect(svg).toContain('>Newsletter</text>');
    expect(svg).toContain('>WRITING</text>');
  });
  it('the sum and the latest, newest first', () => {
    const html = routesHtml([moved(1, { text: 'Old one', became: ['video'] }), moved(5, { text: 'New <one>' }), mk(3)]);
    expect(html).toContain('<b>2 moved on</b> since 11 November');
    expect(html.indexOf('New &lt;one&gt;')).toBeLessThan(html.indexOf('Old one'));
    expect(html).toContain('<span class="m">video</span>');
    expect(html).toContain('<span class="m">done</span>');
    expect(html).toContain('aria-label="Old one, video"');
    const lots = routesHtml(Array.from({ length: 10 }, (_, i) => moved(i + 1)));
    expect(lots.match(/route-row/g)).toHaveLength(8);
    expect(routesHtml([moved(1, { text: '' })])).toContain('Empty scrap');
  });
});

describe('one scrap', () => {
  it('the head: back and its shelf', () => {
    expect(headHtml(mk(1))).toContain('<span class="sh">Video</span>');
    expect(headHtml(mk(1, { shelf: '' }))).toContain('<span class="sh">Ideas</span>');
    expect(headHtml(mk(1))).toContain('data-act="close" aria-label="Back to the wall"');
  });
  it('the small words beside the big dot', () => {
    expect(aboutLines(mk(1, { kind: 'list', pinned: true, from: 'phone', text: 'a\n- [x] b\n- [ ] c' }))).toEqual(['A list, pinned', '1 of 2 done', 'From your phone', '1 December']);
    expect(aboutLines(mk(1, { kind: 'page', text: 'a b c', from: 'keep', movedOn: '2026-12-02T00:00:00.000Z' }))).toEqual(['A page, moved on', '3 words', 'From Google Keep', '1 December']);
    expect(aboutLines(mk(1, { kind: 'list', text: 'no items' }))).toEqual(['A list', 'From your Mac', '1 December']);
    const top = topHtml(mk(1, { pinned: true }));
    expect(top).toContain('<b>A line, pinned</b><span>From your Mac</span><span class="dim">1 December</span>');
    expect(top).toContain('width="96"');
  });
  it('a list\'s items are dots: a ring to do, a full dot done', () => {
    const list = checklistHtml(mk(1, { kind: 'list', shelf: 'Clients & calls', text: 'T\n- [ ] ask <tax>\n- [x] usage' }));
    expect(list).toContain('data-tick="1" aria-pressed="false" aria-label="Done: ask &lt;tax&gt;"');
    expect(list).toContain('data-tick="2" aria-pressed="true" aria-label="Not done: usage"');
    expect(list).toContain('<li class="done">');
    expect(list).toContain('stroke="#A1062A" stroke-width="1.5"');
    expect(list).toContain('r="9" fill="#A1062A"');
    expect(checklistHtml(mk(1, { text: 'none' }))).toBe('');
  });
  it('the words: a box for a line, the items and a box for a list, a page to read or write', () => {
    expect(wordsHtml(mk(1, { text: 'a <b>' }))).toContain('<textarea class="words" id="words"');
    expect(wordsHtml(mk(1, { text: 'a <b>' }))).toContain('a &lt;b&gt;</textarea>');
    expect(wordsHtml(mk(1, { text: 'a' }))).not.toContain('scrap-title');
    const list = wordsHtml(mk(1, { kind: 'list', text: 'Kit\n- [ ] tape' }));
    expect(list).toContain('<h2 class="scrap-title">Kit</h2>');
    expect(list).toContain('<details class="edit"><summary>Edit the words</summary>');
    const page = mk(1, { kind: 'page', text: '\n# Manifesto\n\nOne **line**.' });
    expect(wordsHtml(page, { reading: true })).toBe('<h2 class="scrap-title">Manifesto</h2><div class="page-read"><p>One <strong>line</strong>.</p></div>');
    expect(wordsHtml(mk(1, { kind: 'page', text: 'Only a title' }), { reading: true })).toContain('Nothing written under the title yet.');
    expect(wordsHtml(page, { reading: false })).toContain('<textarea');
    expect(wordsHtml(mk(1, { kind: 'list', text: '' }))).toContain('Empty scrap');
  });
  it('what it became: this scrap, then a ring for each answer, the chosen ones full and bold', () => {
    const html = becameHtml(mk(1, { kind: 'list', shelf: 'Clients & calls', became: ['client job', 'zine'], becameNote: 'Job <42>' }));
    expect(html).toContain('<span>This list</span>');
    expect(html).toContain('data-became="client job" aria-pressed="true"');
    expect(html).toContain('data-became="shoot" aria-pressed="false"');
    expect(html).toContain('<span>Client job</span>');
    expect(html).toContain('<span>Full page</span>');
    expect(html).toContain('data-became="zine" aria-pressed="true"');
    expect(html).toContain('value="Job &lt;42&gt;"');
    expect(html.match(/class="stop"/g)).toHaveLength(8);
    expect(becameHtml(mk(1, { kind: 'page' }))).toContain('<span>This page</span>');
    expect(becameHtml(mk(1))).toContain('<span>This line</span>');
    expect(becameHtml(mk(1, { pinned: true }))).not.toContain('class="hair"');
  });
  it('move: the shelves as dots, his own shelf included, and the rules can take it back', () => {
    const own = moveHtml(mk(1, { shelf: 'Zines', sortedBy: 'you' }));
    expect(own).toContain('data-shelf="Zines" aria-pressed="true"');
    expect(own).toContain('data-shelf="Video" aria-pressed="false"');
    expect(own).toContain('Let STKRS sort it again');
    expect(own).toContain('You put it here.');
    const app = moveHtml(mk(1, { text: 'Reel edit' }));
    expect(app).not.toContain('Let STKRS sort it again');
    expect(app).not.toContain('Zines');
    expect(moveHtml(mk(1, { shelf: '' }))).toContain('data-shelf="Ideas" aria-pressed="true"');
  });
  it('the ring buttons: pin, grow or read, move, done or back, bin twice', () => {
    const a = actionsHtml(mk(1));
    expect(a).toContain('data-act="pin" aria-label="Pin"');
    expect(a).toContain('data-act="grow" aria-label="Grow"');
    expect(a).toContain('data-act="move" aria-label="Move" aria-expanded="false"');
    expect(a).toContain('data-act="moved" aria-label="Done"');
    expect(a).toContain('data-act="bin" aria-label="Bin">');
    expect(actionsHtml(mk(1, { pinned: true }))).toContain('aria-label="Unpin"');
    expect(actionsHtml(mk(1, { kind: 'page' }))).toContain('data-act="read" aria-label="Read"');
    expect(actionsHtml(mk(1, { kind: 'page' }), { reading: true })).toContain('data-act="read" aria-label="Write"');
    expect(actionsHtml(mk(1, { movedOn: '2026-12-01T00:00:00.000Z' }))).toContain('data-act="back" aria-label="Back"');
    expect(actionsHtml(mk(1), { armed: true })).toContain('aria-label="Sure?" data-armed="true"');
    expect(actionsHtml(mk(1), { open: 'move' })).toContain('aria-expanded="true"');
  });
  it('the whole sheet', () => {
    const s = scrapHtml(mk(1));
    expect(s).toContain('Kept as stkrs/scraps/20261202-140001-aaaa.md');
    expect(s).not.toContain('move-panel');
    expect(scrapHtml(mk(1), { open: 'move' })).toContain('move-panel');
    expect(s.indexOf('sheet-body')).toBeLessThan(s.indexOf('class="acts"'));
  });
});

describe('options', () => {
  it('two dots joined by a line when in step', () => {
    expect(stepHtml('In step <now>', true)).toContain('<span class="join"></span>');
    expect(stepHtml('In step <now>', true)).toContain('In step &lt;now&gt;');
    expect(stepHtml('x', false)).toContain('<span class="join off"></span>');
    expect(stepHtml('x', false)).toContain('r="9.5" fill="none"');
  });
  it('the Mac: shelves, make a key, paste it, then the code', () => {
    const first = macSettingsHtml({ scraps: [mk(1)], folder: '/x', mother: false, line: '' });
    expect(first).toContain('Make a phone key on GitHub');
    expect(first).toContain('not on this Mac yet');
    expect(first).toContain('<span>Video</span><span class="m">1 loose</span>');
    expect(first).toContain('Your phone sends scraps to your private notes');
    expect(first).toContain('How to read a dot');
    expect(first).toContain('id="keep-files"');
    expect(macSettingsHtml({ scraps: [], folder: '/x', pairError: 'Nope <x>' })).toContain('Nope &lt;x&gt;');
    const code = macSettingsHtml({ scraps: [], folder: '/a<b', mother: true, line: 'Syncing.', pairLink: 'https://l', qr: '<svg id="q"></svg>' });
    expect(code).toContain('<svg id="q">');
    expect(code).toContain('Connected');
    expect(code).toContain('Syncing.');
    expect(code).toContain('<code>/a&lt;b</code>');
    expect(code).not.toContain('Make a phone key');
  });
  it('the phone: pair, or sync now', () => {
    expect(phoneSettingsHtml({ scraps: [], paired: false })).toContain('Paste the link from your Mac');
    expect(phoneSettingsHtml({ scraps: [], paired: false })).toContain('Not paired yet');
    const paired = phoneSettingsHtml({ scraps: [], paired: true, line: 'Synced.', standalone: true });
    expect(paired).toContain('Sync now');
    expect(paired).toContain('Synced.');
    expect(phoneSettingsHtml({ scraps: [], paired: true, line: '', standalone: true })).toContain('In step with your Mac');
    expect(phoneSettingsHtml({ scraps: [], paired: true, line: '', standalone: true })).not.toContain('Add to Home Screen');
    expect(phoneSettingsHtml({ scraps: [], paired: false, standalone: false })).toContain('Add to Home Screen');
  });
});

describe('icons and the window bar', () => {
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
