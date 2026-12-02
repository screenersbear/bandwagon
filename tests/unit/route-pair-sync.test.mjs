import { describe, expect, it } from 'vitest';
import { COLORS, LABELS, STEP, TOP, pathOf, routeOf } from '../../ui/logic/route.mjs';
import { DATA_REPO, NEW_KEY_URL, SITE, looksLikeKey, masked, pairLink, readPair, validRepo } from '../../ui/logic/pair.mjs';
import { nextLookMs, planPull, syncLine } from '../../ui/logic/sync-plan.mjs';
import { tidy } from '../../ui/logic/scrap-format.mjs';

const mk = (n, shelf, became) => tidy({ id: `20261202-1400${String(n).padStart(2, '0')}-aaaa`, made: `2026-12-02T14:00:${String(n).padStart(2, '0')}.000Z`, shelf, became, text: `t${n}` });

describe('routeOf', () => {
  it('draws nothing for no routes', () => {
    const r = routeOf([]);
    expect(r.bands).toEqual([]);
    expect(r.height).toBe(TOP + 34);
    expect(routeOf(undefined).bands).toEqual([]);
  });
  it('one band per thing a scrap became, from its shelf to it, bending at 45 degrees', () => {
    const r = routeOf([mk(1, 'Video', ['video']), mk(2, 'Shoots & looks', ['video', 'zine']), mk(3, '', ['shoot'])], (s) => s.text.toUpperCase());
    expect(r.bands).toHaveLength(4);
    expect(r.left.map((l) => l.name)).toEqual(['Shoots & looks', 'Video', 'Ideas']);
    expect(r.right.map((l) => l.name)).toEqual(['shoot', 'video', 'zine']);
    for (const b of r.bands) {
      const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = b.points;
      expect(x0).toBe(0);
      expect(y0).toBe(y1);
      expect(y2).toBe(y3);
      expect(Math.abs(x2 - x1)).toBe(Math.abs(y2 - y1));
      expect(x3).toBe(r.width - LABELS);
      expect(x2).toBeLessThanOrEqual(x3);
    }
    expect(r.bands[0]).toMatchObject({ title: 'T2', from: 'Shoots & looks', to: 'video', color: COLORS[0] });
    expect(r.bands[1].color).toBe(COLORS[1]);
  });
  it('bands in one lane sit one step apart', () => {
    const r = routeOf([mk(1, 'Video', ['video']), mk(2, 'Video', ['video'])]);
    expect(r.bands[1].points[0][1] - r.bands[0].points[0][1]).toBe(STEP);
    expect(r.left[0].count).toBe(2);
    const late = tidy({ ...mk(9, 'Video', ['video']), made: '2026-12-01T00:00:00.000Z' });
    expect(routeOf([mk(1, 'Video', ['video']), late]).bands[0].id).toBe(late.id);
    expect(routeOf([late, mk(1, 'Video', ['video'])]).bands[0].id).toBe(late.id);
  });
  it('uses the id when no title is given, and an upward band', () => {
    const r = routeOf([mk(1, 'Lists & errands', ['shoot']), mk(2, 'Clients & calls', ['app change'])]);
    expect(r.bands[0].title).toBe(mk(2).id);
    const up = r.bands.find((b) => b.points[3][1] < b.points[0][1]);
    expect(up).toBeTruthy();
  });
  it('writes a path', () => {
    expect(pathOf([[0, 1], [2, 3]])).toBe('M0 1 L2 3');
  });
});

describe('pair', () => {
  const key = `github_pat_${'A1_b'.repeat(15)}`;
  it('knows a key and a repo', () => {
    expect(looksLikeKey(key)).toBe(true);
    expect(looksLikeKey(` ${key} `)).toBe(true);
    expect(looksLikeKey(`ghp_${'a'.repeat(36)}`)).toBe(true);
    expect(looksLikeKey('github_pat_short')).toBe(false);
    expect(looksLikeKey(`${key} extra`)).toBe(false);
    expect(looksLikeKey(42)).toBe(false);
    expect(validRepo(DATA_REPO)).toBe(true);
    expect(validRepo('nope')).toBe(false);
    expect(validRepo(null)).toBe(false);
  });
  it('makes a link and reads it back', () => {
    const link = pairLink({ key });
    expect(link.startsWith(`${SITE}#pair=`)).toBe(true);
    expect(link.split('#pair=')[1]).not.toMatch(/[+/=]/);
    expect(readPair(link.slice(link.indexOf('#')))).toEqual({ key, repo: DATA_REPO });
    expect(readPair(`#x=1&${link.slice(link.indexOf('#') + 1)}`)).toEqual({ key, repo: DATA_REPO });
    expect(pairLink({ key, repo: 'a/b', site: 'https://s/' })).toMatch(/^https:\/\/s\/#pair=/);
  });
  it('refuses bad links and keys', () => {
    expect(pairLink({ key: 'nope' })).toBe(null);
    expect(pairLink({ key, repo: 'bad' })).toBe(null);
    expect(readPair('')).toBe(null);
    expect(readPair(null)).toBe(null);
    expect(readPair('#pair=%%%')).toBe(null);
    expect(readPair('#pair=bm90IGpzb24')).toBe(null);
    expect(readPair(`#pair=${btoa(JSON.stringify({ k: 'bad', r: DATA_REPO }))}`)).toBe(null);
  });
  it('masks a key', () => {
    expect(masked(key)).toBe(`${key.slice(0, 13)}…${key.slice(-4)}`);
    expect(masked('x')).toBe('');
  });
  it('the new key page is filled in for one repo, write access, the right owner', () => {
    expect(NEW_KEY_URL).toContain('target_name=screenersbear');
    expect(NEW_KEY_URL).toContain('contents=write');
  });
});

describe('sync plan', () => {
  const id1 = '20261202-140000-aaaa';
  const id2 = '20261202-140001-aaaa';
  const id3 = '20261202-140002-aaaa';
  it('fetches new and changed, drops gone, keeps dirty', () => {
    const tree = [{ path: `scraps/${id1}.md`, sha: 'b', type: 'blob' }, { path: `scraps/${id2}.md`, sha: 'c', type: 'blob' }, { path: 'README.md', sha: 'r', type: 'blob' },
      { path: 'scraps', sha: 't', type: 'tree' }, null];
    const got = planPull(tree, { [id1]: 'a', [id2]: 'c', [id3]: 'z', gone: 'y' }, new Set(['gone']));
    expect(got.fetch).toEqual([{ id: id1, sha: 'b' }]);
    expect(got.gone).toEqual([id3]);
    expect(got.shas).toEqual({ [id1]: 'b', [id2]: 'c' });
  });
  it('defaults', () => {
    expect(planPull(undefined)).toEqual({ fetch: [], gone: [], shas: {} });
  });
  it('looks soon after a change and slower when quiet', () => {
    expect(nextLookMs(0)).toBe(4000);
    expect(nextLookMs(1)).toBe(8000);
    expect(nextLookMs(3)).toBe(32_000);
    expect(nextLookMs(9)).toBe(60_000);
    expect(nextLookMs(-2)).toBe(4000);
    expect(nextLookMs('x')).toBe(4000);
  });
  it('says where sync is', () => {
    const now = 1_000_000;
    expect(syncLine({ error: 'Broken.' })).toBe('Broken.');
    expect(syncLine({ online: false, waiting: 2 })).toMatch(/^Offline. 2 will send/);
    expect(syncLine({ online: false })).toMatch(/wait here/);
    expect(syncLine({ waiting: 1 })).toBe('Sending 1…');
    expect(syncLine({})).toBe('Not synced yet.');
    expect(syncLine({ lastAt: now - 3000, now })).toBe('Synced just now.');
    expect(syncLine({ lastAt: now - 30_000, now })).toBe('Synced 30 seconds ago.');
    expect(syncLine({ lastAt: now - 300_000, now })).toBe('Synced 5 min ago.');
    expect(syncLine({ lastAt: now + 5000, now })).toBe('Synced just now.');
    expect(syncLine({ lastAt: Date.now() })).toBe('Synced just now.');
  });
});

describe('pairing, exactly', () => {
  const key = `github_pat_${'A'.repeat(50)}`;
  it('keys: both kinds, trimmed, nothing extra', () => {
    expect(looksLikeKey(`  ${key}  `)).toBe(true);
    expect(looksLikeKey(`x${key}`)).toBe(false);
    expect(looksLikeKey(`${key}!`)).toBe(false);
    expect(looksLikeKey(`github_pat_${'A'.repeat(49)}`)).toBe(false);
    expect(looksLikeKey(`ghp_${'a'.repeat(30)}`)).toBe(true);
    expect(looksLikeKey(`ghp_${'a'.repeat(29)}`)).toBe(false);
    expect(looksLikeKey(42)).toBe(false);
  });
  it('repos: owner/name only', () => {
    expect(validRepo('a/b')).toBe(true);
    expect(validRepo('x a/b')).toBe(false);
    expect(validRepo('a/b c')).toBe(false);
    expect(validRepo('a')).toBe(false);
    expect(validRepo(null)).toBe(false);
  });
  it('the link round-trips, trimmed, with no padding', () => {
    const link = pairLink({ key: ` ${key} `, repo: 'o/r', site: 'S' });
    expect(link.startsWith('S#pair=')).toBe(true);
    expect(link.slice(7)).toMatch(/^[A-Za-z0-9_-]+$/);
    for (const repo of ['o/r', 'oo/r', 'ooo/r', 'a~>?/b'.replace(/[~>?]/g, '_')]) expect(pairLink({ key, repo, site: '' }).slice(6)).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(readPair(link.slice(1))).toEqual({ key, repo: 'o/r' });
    expect(readPair(`#x=1&${link.slice(link.indexOf('pair='))}`)).toEqual({ key, repo: 'o/r' });
    expect(readPair(`#xpair=${link.split('pair=')[1]}`)).toBe(null);
    expect(pairLink({ key, repo: 'bad' })).toBe(null);
    expect(pairLink({ key: 'bad' })).toBe(null);
    expect(pairLink({ key }).startsWith(`${SITE}#pair=`)).toBe(true);
    expect(readPair(pairLink({ key }).slice(SITE.length))).toEqual({ key, repo: DATA_REPO });
    expect(readPair(`#pair=${btoa(JSON.stringify({ k: ` ${key}`, r: 'o/r' })).replace(/=+$/, '')}`)).toEqual({ key, repo: 'o/r' });
    expect(readPair(`#pair=${btoa(JSON.stringify({ k: key, r: 'bad' })).replace(/=+$/, '')}`)).toBe(null);
    expect(readPair('#pair=!!!')).toBe(null);
  });
  it('the site and the repo are his', () => {
    const got = readPair(`#pair=${pairLink({ key, repo: 'o/r' }).split('pair=')[1]}`);
    expect(got.repo).toBe('o/r');
    expect(DATA_REPO).toBe('screenersbear/bandwagon-scraps');
    expect(SITE).toBe('https://screenersbear.github.io/bandwagon/');
  });
});
