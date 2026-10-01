import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('loads the real portfolio with local assets and no browser errors', async ({ page }) => {
  const errors: string[] = [];
  const failedRequests: string[] = [];
  const external: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('requestfailed', (request) => failedRequests.push(request.url()));
  page.on('request', (request) => { if (!request.url().startsWith('http://127.0.0.1') && !request.url().startsWith('data:') && !request.url().startsWith('blob:')) external.push(request.url()); });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Intelligence.');
  await expect(page.getByText('REAL-TIME RENDER', { exact: true })).toBeVisible();
  await expect(page.locator('#hero canvas')).toHaveCount(1);
  await expect(page.locator('.impact-stat')).toHaveCount(3);
  await page.getByRole('button', { name: 'Pause animations' }).click();
  for (const id of ['engineering', 'projects', 'intro', 'skills', 'experience', 'education', 'contact']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await expect(page.locator(`#${id} h2`).first()).toBeVisible();
  }
  expect(errors).toEqual([]);
  expect(failedRequests).toEqual([]);
  expect(external).toEqual([]);
});

test('filters work, expands implementation details, and keeps supplied project URLs', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pause animations' }).click();
  await expect(page.locator('.work-card')).toHaveCount(4);
  await page.getByRole('button', { name: 'AI & agents' }).click();
  await expect(page.locator('.work-card')).toHaveCount(2);
  await expect(page.getByRole('heading', { name: 'Raise — Requital', exact: true })).toHaveCount(0);
  const hr = page.locator('.work-card').filter({ has: page.getByRole('heading', { name: 'AI-Powered HR Intelligence Platform', exact: true }) });
  await hr.getByRole('button', { name: 'Under the hood' }).click();
  await expect(hr.locator('.project-details')).toBeVisible();
  await expect(hr.locator('.project-details')).toContainText('8.5s to 1.6s');
  await hr.getByRole('button', { name: 'Close details' }).click();
  await expect(hr.locator('.project-details')).toBeHidden();
  await page.getByRole('button', { name: 'Full-stack', exact: false }).click();
  await expect(page.locator('.work-card')).toHaveCount(2);
  await page.getByRole('button', { name: 'All work' }).click();
  await expect(page.getByText('Demo currently unavailable', { exact: true })).toBeVisible();
  const links = await page.locator('.work-card a[target="_blank"]').evaluateAll((elements) => elements.map((element) => (element as HTMLAnchorElement).href));
  expect(links).toEqual(['https://jd.pulsepharma.net/', 'https://nexus-frontend-three-amber.vercel.app/', 'https://raise-requital.vercel.app/', 'https://news-today-smoky.vercel.app/']);
  for (const link of await page.locator('a[target="_blank"]').all()) await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
});

test('profile terminal switches actual local content', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pause animations' }).click();
  const terminal = page.locator('.terminal-window');
  await terminal.getByRole('button', { name: 'stack', exact: true }).click();
  await expect(terminal.locator('.terminal-code')).toContainText('cat stack.json');
  await expect(terminal.locator('.terminal-code')).toContainText('Python / FastAPI / Node.js');
  await terminal.getByRole('button', { name: 'philosophy', exact: true }).click();
  await expect(terminal.locator('.terminal-code')).toContainText('Products, not just demos');
  await terminal.getByRole('button', { name: 'whoami', exact: true }).click();
  await expect(terminal.locator('.terminal-code')).toContainText('Manideekshith Etikala');
});

test('navigation, email copy, and downloadable resume work', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('link', { name: 'Explore my work' }).click();
  await expect.poll(() => page.locator('#projects').evaluate((element) => Math.round(element.getBoundingClientRect().top))).toBeGreaterThanOrEqual(80);
  await expect.poll(() => page.locator('#projects').evaluate((element) => Math.round(element.getBoundingClientRect().top))).toBeLessThan(110);
  await page.getByRole('button', { name: 'Pause animations' }).click();
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.getByRole('status')).toContainText('Email copied.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('manideekshithwork@gmail.com');
  const pendingDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download résumé' }).click();
  const download = await pendingDownload;
  expect(download.suggestedFilename()).toBe('Manideekshith-Etikala-Resume.txt');
  const content = await readFile((await download.path())!, 'utf8');
  for (const text of ['ManideekshithEtikala', 'Pulse Pharmaceuticals', '81%', '~98%', 'Expected June 2026', 'Yutki Hackathon', 'Anthropic']) expect(content).toContain(text);
  await expect(page.locator('a[href="tel:+918790810051"]')).toBeVisible();
});

test('clipboard denial has an honest, usable fallback', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('denied')) } }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Pause animations' }).click();
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.getByRole('status')).toContainText('Could not copy.');
  await expect(page.locator('.contact-email')).toHaveAttribute('href', 'mailto:manideekshithwork@gmail.com');
});

for (const width of [320, 390, 768, 1920, 3840]) {
  test(`responsive layout has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width >= 1920 ? 1080 : 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.getByText('REAL-TIME RENDER', { exact: true })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    for (const id of ['hero', 'engineering', 'projects', 'intro', 'skills', 'experience', 'education', 'contact']) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await expect(page.locator(`#${id}`).getByRole('heading').first()).toBeVisible();
    }
  });
}

test('mobile navigation supports toggle, Escape, and navigation close', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Open navigation' });
  await toggle.click();
  await expect(page.getByRole('navigation')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('navigation')).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.getByRole('navigation').getByRole('link', { name: 'About' }).click();
  await expect(page.getByRole('navigation')).toBeHidden();
  await expect(page).toHaveURL(/#intro$/);
  await expect(page.locator('#intro h2')).toBeInViewport();
});

test('WebGL failure preserves the portfolio and static core', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (...args: Parameters<typeof original>) {
      if (String(args[0]).includes('webgl')) return null;
      return original.apply(this, args);
    } as typeof original;
  });
  await page.goto('/');
  await expect(page.getByText('STATIC PREVIEW', { exact: true })).toBeVisible();
  await expect(page.locator('.core-fallback')).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Pause animations' }).click();
  await page.getByRole('button', { name: 'Full-stack', exact: false }).click();
  await expect(page.locator('.work-card')).toHaveCount(2);
});

test('context loss switches to the static fallback without blocking content', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('REAL-TIME RENDER', { exact: true })).toBeVisible();
  await page.evaluate(() => {
    const gl = document.querySelector<HTMLCanvasElement>('#hero canvas')!.getContext('webgl2')!;
    gl.getExtension('WEBGL_lose_context')!.loseContext();
  });
  await expect(page.getByText('STATIC PREVIEW', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
