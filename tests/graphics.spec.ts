import { expect, test } from '@playwright/test';

type InstrumentedWindow = Window & { __gpuDraws: number };

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    (window as InstrumentedWindow).__gpuDraws = 0;
    const prototype = WebGL2RenderingContext.prototype;
    for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'] as const) {
      const original = prototype[name];
      Object.defineProperty(prototype, name, {
        value: function (this: WebGL2RenderingContext, ...args: unknown[]) {
          (window as InstrumentedWindow).__gpuDraws++;
          return Reflect.apply(original, this, args);
        }, configurable: true,
      });
    }
  });
});

test('graphics pause offscreen, on manual pause, and in hidden tabs', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('REAL-TIME RENDER', { exact: true })).toBeVisible();
  const draws = () => page.evaluate(() => (window as InstrumentedWindow).__gpuDraws);
  const active = await draws();
  await expect.poll(draws).toBeGreaterThan(active + 50);
  await page.getByRole('button', { name: 'Pause animations' }).click();
  await page.waitForTimeout(600);
  const paused = await draws();
  await page.waitForTimeout(400);
  expect(await draws()).toBe(paused);
  await page.getByRole('button', { name: 'Enable animations' }).click();
  await expect.poll(draws).toBeGreaterThan(paused + 50);
  await page.locator('#projects').evaluate((element) => element.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(600);
  const offscreen = await draws();
  await page.waitForTimeout(400);
  expect(await draws()).toBe(offscreen);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(draws).toBeGreaterThan(offscreen + 50);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(600);
  const hidden = await draws();
  await page.waitForTimeout(400);
  expect(await draws()).toBe(hidden);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect.poll(draws).toBeGreaterThan(hidden + 50);
});

test('reduced motion renders a crisp still without continuous GPU work', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByText('REAL-TIME RENDER', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reduced motion enabled by your device' })).toBeDisabled();
  await page.waitForTimeout(600);
  const before = await page.evaluate(() => (window as InstrumentedWindow).__gpuDraws);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => (window as InstrumentedWindow).__gpuDraws)).toBe(before);
  expect(await page.evaluate(() => document.documentElement.classList.contains('lenis'))).toBe(false);
});

test('the additional workflow canvas also stops when paused and hidden', async ({ page }) => {
  await page.goto('/');
  await page.locator('.engineering-track').evaluate((element) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 108));
  await expect(page.getByText('INTERACTIVE MODEL', { exact: true })).toBeVisible();
  const draws = () => page.evaluate(() => (window as InstrumentedWindow).__gpuDraws);
  const start = await draws();
  await expect.poll(draws).toBeGreaterThan(start + 50);
  await page.getByRole('button', { name: 'Pause workflow animations' }).click();
  await page.waitForTimeout(600);
  const paused = await draws();
  await page.waitForTimeout(400);
  expect(await draws()).toBe(paused);
  await page.getByRole('button', { name: 'Resume workflow animations' }).click();
  await expect.poll(draws).toBeGreaterThan(paused + 50);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(600);
  const hidden = await draws();
  await page.waitForTimeout(400);
  expect(await draws()).toBe(hidden);
});

test('graphics selector applies capped rendering resolution on high-DPI screens', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 3, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:5173');
  await expect(page.getByText('REAL-TIME RENDER', { exact: true })).toBeVisible();
  const ratio = () => page.locator('#hero canvas').evaluate((element) => element.width / element.getBoundingClientRect().width);
  expect(await ratio()).toBeCloseTo(1.5, 1);
  await page.getByLabel('Graphics quality').selectOption('high');
  await expect.poll(ratio).toBeGreaterThan(1.99);
  expect(await ratio()).toBeLessThanOrEqual(2.01);
  await page.getByLabel('Graphics quality').selectOption('low');
  await expect.poll(ratio).toBeLessThan(1.01);
  await context.close();
});
