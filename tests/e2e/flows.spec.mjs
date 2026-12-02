// THE REAL JOBS, start to finish: jot on the Mac, grow it, say what it became, see the route; jot on the phone and
// watch it go up to (a stand-in for) GitHub; the Mac's scraps come down to the phone. GitHub is faked in the browser,
// so no test ever reaches the real one.
import { test, expect } from '@playwright/test';
import { pairLink } from '../../ui/logic/pair.mjs';
import { watch } from './_helpers.mjs';

const KEY = `github_pat_${'A'.repeat(70)}`;
const REPO = 'screenersbear/bandwagon-scraps';
const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');

test('on the Mac: jot, open, became a video, check off, see the route', async ({ page, baseURL }) => {
  const problems = watch(page, new URL(baseURL).origin);
  await page.goto('/');
  await page.locator('#capture-text').fill('Chef portraits at the market\nbefore the stalls open');
  await page.locator('#capture .capture-go').click();
  const card = page.locator('.card', { hasText: 'Chef portraits at the market' });
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute('data-shelf', 'Shoots & looks');
  await card.click();
  await page.locator('[data-row="became"]').click();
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
  const fromMac = 'id: 20261202-130000-macc\nmade: 2026-12-02T13:00:00.000Z\nchanged: 2026-12-02T13:00:00.000Z\nkind: note\nshelf: Video\nsorted_by: app\nfrom: mac\n---\nReel cut from the Mac';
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
        body: JSON.stringify({ tree: [{ path: 'scraps/20261202-130000-macc.md', sha: 'mac1', type: 'blob' }] }) });
    }
    if (url.includes('/git/blobs/mac1')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ content: b64(fromMac) }) });
    return route.fulfill({ status: 404, body: '{}' });
  });
  const link = pairLink({ key: KEY, repo: REPO, site: `${baseURL}/?phone` });
  await page.goto(link.replace(`${baseURL}`, ''));
  await expect(page.locator('.card', { hasText: 'Reel cut from the Mac' })).toBeVisible({ timeout: 10_000 });
  await page.locator('#capture-text').fill('Rooftop shoot at dusk');
  await page.locator('#capture .capture-go').click();
  await expect(page.locator('.card', { hasText: 'Rooftop shoot at dusk' })).toBeVisible();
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
  await expect(page.locator('.card', { hasText: 'Only here for now' })).toBeVisible();
  await page.reload();
  await expect(page.locator('.card', { hasText: 'Only here for now' })).toBeVisible();
  expect(calls).toBe(0);
});

test('stickers: restick a scrap, then change the wall and the print', async ({ page, baseURL }) => {
  const problems = watch(page, new URL(baseURL).origin);
  await page.goto('/');
  await page.locator('#capture-text').fill('Rent the smoke machine');
  await page.locator('#capture .capture-go').click();
  const card = page.locator('.card', { hasText: 'Rent the smoke machine' });
  await expect(card).toHaveClass(/s-pill/);
  await expect(card).toHaveClass(/e-white/);
  await card.click();
  await page.locator('[data-row="sticker"]').click();
  await page.locator('[data-shape="cloud"]').click();
  await page.locator('[data-color="lime"]').click();
  await page.locator('[data-edge="dark"]').click();
  await expect(page.locator('[data-edge="dark"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(card).toHaveClass(/sticker s-cloud c-lime e-dark/);
  await page.locator('[data-act="unstick"]').click();
  await expect(card).toHaveClass(/sticker s-pill c-\w+ e-white/);
  await page.locator('[data-act="close"]').click();
  await page.locator('#settings-btn').click();
  await page.locator('[data-wall="cork"]').click();
  await page.locator('[data-texture="grain"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-wall', 'cork');
  await expect(page.locator('html')).toHaveAttribute('data-texture', 'grain');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-wall', 'cork');
  expect(problems).toEqual([]);
});
