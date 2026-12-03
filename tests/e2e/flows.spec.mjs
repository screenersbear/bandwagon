// THE REAL JOBS, start to finish: jot on the Mac, grow it, say what it became, see the route; jot on the phone and
// watch it go up to (a stand-in for) GitHub; the Mac's scraps come down to the phone. GitHub is faked in the browser,
// so no test ever reaches the real one.
import { test, expect } from '@playwright/test';
import { pairLink } from '../../ui/logic/pair.mjs';
import { watch } from './_helpers.mjs';

const KEY = `github_pat_${'A'.repeat(70)}`;
const REPO = 'screenersbear/rounds-data';
const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');

test('on the Mac: jot, open, became a video, check off, see the route', async ({ page, baseURL }) => {
  const problems = watch(page, new URL(baseURL).origin);
  await page.goto('/');
  await page.locator('#capture-text').fill('Chef portraits at the market\nbefore the stalls open');
  await page.locator('#capture .capture-go').click();
  const card = page.locator('#view-wall .row', { hasText: 'Chef portraits at the market' });
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute('data-shelf', 'Shoots & looks');
  await card.click();
  await page.locator('[data-became="video"]').click();
  await expect(page.locator('[data-became="video"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-act="moved"]').click();
  await page.locator('.tab[data-view="routes"]').click();
  await expect(page.locator('#view-routes')).toContainText('Chef portraits at the market');
  expect(problems).toEqual([]);
});

test('on the phone: a scrap goes up by itself, and the Mac\'s come down', async ({ page, baseURL }) => {
  const problems = watch(page, new URL(baseURL).origin);
  const sent = [];
  const fromMac = '---\nid: 20261202-130000-macc\nmade: 2026-12-02T13:00:00.000Z\nchanged: 2026-12-02T13:00:00.000Z\nkind: note\nshelf: Video\nsorted_by: app\nfrom: mac\n---\nReel cut from the Mac';
  await page.route('https://api.github.com/**', async (route) => {
    const req = route.request();
    const url = req.url();
    expect(req.headers().authorization).toBe(`Bearer ${KEY}`);
    if (req.method() === 'PUT') {
      sent.push(JSON.parse(req.postData()));
      return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ content: { sha: `s${sent.length}` } }) });
    }
    if (url.includes('/git/trees/main')) {
      return route.fulfill({ status: 200, contentType: 'application/json', headers: { etag: '"t1"' },
        body: JSON.stringify({ tree: [{ path: 'stkrs/scraps/20261202-130000-macc.md', sha: 'mac1', type: 'blob' }] }) });
    }
    if (url.includes('/git/blobs/mac1')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ content: b64(fromMac) }) });
    return route.fulfill({ status: 404, body: '{}' });
  });
  const link = pairLink({ key: KEY, repo: REPO, site: `${baseURL}/?phone` });
  await page.goto(link.replace(`${baseURL}`, ''));
  await expect(page.locator('#view-wall .row', { hasText: 'Reel cut from the Mac' })).toBeVisible({ timeout: 10_000 });
  await page.locator('#capture-text').fill('Rooftop shoot at dusk');
  await page.locator('#capture .capture-go').click();
  await expect(page.locator('#view-wall .row', { hasText: 'Rooftop shoot at dusk' })).toBeVisible();
  await expect.poll(() => sent.length, { timeout: 10_000 }).toBeGreaterThan(0);
  const body = Buffer.from(sent[0].content, 'base64').toString('utf8');
  expect(body).toContain('Rooftop shoot at dusk');
  expect(body).toContain('from: phone');
  expect(problems).toEqual([]);
});

test('on the phone, unpaired: scraps stay on the phone and nothing is sent', async ({ page }) => {
  let calls = 0;
  await page.route('https://api.github.com/**', (route) => { calls += 1; return route.abort(); });
  await page.goto('/?phone');
  await page.locator('#capture-text').fill('Only here for now');
  await page.locator('#capture .capture-go').click();
  await expect(page.locator('#view-wall .row', { hasText: 'Only here for now' })).toBeVisible();
  await page.reload();
  await expect(page.locator('#view-wall .row', { hasText: 'Only here for now' })).toBeVisible();
  expect(calls).toBe(0);
});

test('List on the jot line: the first line is the title, the rest become things to tick', async ({ page, baseURL }) => {
  const problems = watch(page, new URL(baseURL).origin);
  await page.goto('/');
  const list = page.locator('#capture .jot-list');
  await expect(list).toHaveAttribute('aria-pressed', 'false');
  await list.click();
  await expect(list).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#capture-text')).toHaveAttribute('placeholder', 'A title, then one thing per line');
  await page.locator('#capture-text').pressSequentially('Rooftop kit');
  await page.locator('#capture-text').press('Enter');
  await page.locator('#capture-text').pressSequentially('haze');
  await page.locator('#capture-text').press('Enter');
  await page.locator('#capture-text').pressSequentially('sandbags');
  await expect(page.locator('#capture-text')).toHaveValue('Rooftop kit\nhaze\nsandbags');
  await page.locator('#capture-text').press('ControlOrMeta+Enter');
  const row = page.locator('#view-wall .row', { hasText: 'Rooftop kit' });
  await expect(row.locator('.m')).toHaveText('0 of 2');
  await expect(list).toHaveAttribute('aria-pressed', 'false');
  await row.click();
  await expect(page.locator('.sheet .tick')).toHaveCount(2);
  expect(problems).toEqual([]);
});

test('dots: a list ticks, a scrap pins and moves, and the field follows', async ({ page, baseURL }) => {
  const problems = watch(page, new URL(baseURL).origin);
  await page.goto('/');
  const before = await page.locator('.field-dots .fd').count();
  await page.locator('#capture-text').fill('Smoke machine list\n- [ ] fluid\n- [ ] fan');
  await page.locator('#capture .capture-go').click();
  const row = page.locator('#view-wall .row', { hasText: 'Smoke machine list' });
  await expect(row.locator('.m')).toHaveText('0 of 2');
  await expect(page.locator('.field-dots .fd')).toHaveCount(before + 1);
  await row.click();
  await page.locator('.tick', { hasText: 'fluid' }).click();
  await expect(page.locator('.tick', { hasText: 'fluid' })).toHaveAttribute('aria-pressed', 'true');
  await expect(row.locator('.m')).toHaveText('1 of 2');
  await page.locator('[data-act="pin"]').click();
  await expect(row.locator('.hair')).toHaveCount(1);
  await page.locator('[data-act="move"]').click();
  await page.locator('.sheet [data-shelf="Video"]').click();
  await expect(page.locator('.sheet-head .sh')).toHaveText('Video');
  await expect(row).toHaveAttribute('data-shelf', 'Video');
  await page.locator('[data-act="close"]').click();
  await expect(row).not.toHaveAttribute('aria-current', 'true');
  await page.locator('#settings-btn').click();
  await expect(page.locator('.options')).toContainText('How to read a dot');
  expect(problems).toEqual([]);
});
