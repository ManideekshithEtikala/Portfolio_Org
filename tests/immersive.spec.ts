import { expect, test, type Page } from '@playwright/test';

async function enterWorkflow(page: Page) {
  await page.locator('.engineering-track').evaluate((element) => {
    const stage = document.querySelector<HTMLElement>('.engineering-stage')!;
    const offset = Number.parseFloat(getComputedStyle(stage).top) || 0;
    window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - offset);
  });
  await expect(page.getByText('INTERACTIVE MODEL', { exact: true })).toBeVisible();
}

test('scrolling pins the 3D stage and advances the AI engineering story', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await enterWorkflow(page);
  const stage = page.locator('.engineering-stage');
  await expect(stage).toHaveAttribute('data-chapter', '0');
  await expect(page.locator('#engineering canvas')).toBeVisible();
  const startTop = await stage.evaluate((element) => element.getBoundingClientRect().top);
  await page.mouse.wheel(0, 1400);
  await expect(stage).toHaveAttribute('data-chapter', '2');
  await expect(page.getByRole('heading', { name: 'Build agents that take action.' })).toBeVisible();
  expect(Math.abs(await stage.evaluate((element) => element.getBoundingClientRect().top) - startTop)).toBeLessThan(2);
  await page.getByRole('button', { name: 'Product', exact: false }).click();
  await expect(stage).toHaveAttribute('data-chapter', '3');
  await expect(page.getByRole('heading', { name: 'Make the whole thing useful.' })).toBeVisible();
  await page.getByRole('button', { name: 'Context', exact: false }).click();
  await expect(stage).toHaveAttribute('data-chapter', '0');
  expect(errors).toEqual([]);
});

test('the technical background, hero parallax, and project depth react to interaction', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.atmosphere')).toBeVisible();
  await page.mouse.wheel(0, 280);
  await expect.poll(() => page.locator('#hero').evaluate((element) => parseFloat((element as HTMLElement).style.getPropertyValue('--hero-drift')))).toBeGreaterThan(15);
  await expect.poll(() => page.locator('.portfolio').evaluate((element) => parseFloat((element as HTMLElement).style.getPropertyValue('--atmosphere-travel')))).toBeLessThan(0);
  await page.getByRole('navigation').getByRole('link', { name: 'Work', exact: true }).click();
  const card = page.locator('.work-card').first();
  await expect(card).toHaveClass(/is-visible/);
  await card.hover({ position: { x: 55, y: 85 } });
  await expect.poll(() => card.evaluate((element) => (element as HTMLElement).style.getPropertyValue('--tilt-y'))).not.toBe('');
  const tilt = await card.locator('.project-art').evaluate((element) => getComputedStyle(element).transform);
  expect(tilt).not.toBe('none');
});

test('mobile has a visible 3D walkthrough with usable chapters and no overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await enterWorkflow(page);
  await expect(page.locator('#engineering canvas')).toBeInViewport();
  const stage = page.locator('.engineering-stage');
  const box = await stage.boundingBox();
  expect(box!.height).toBeLessThan(844 - 88);
  await page.getByRole('button', { name: 'Memory', exact: false }).click();
  await expect(stage).toHaveAttribute('data-chapter', '1');
  await expect(page.getByRole('heading', { name: 'Give intelligence a memory.' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('reduced motion gives direct chapter controls without a long sticky scroll', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#engineering').scrollIntoViewIfNeeded();
  await expect(page.locator('#engineering')).toHaveClass(/is-static/);
  const height = await page.locator('.engineering-track').evaluate((element) => element.getBoundingClientRect().height);
  expect(height).toBeLessThan(1000);
  await page.getByRole('button', { name: 'Reasoning', exact: false }).click();
  await expect(page.locator('.engineering-stage')).toHaveAttribute('data-chapter', '2');
  await expect(page.getByRole('heading', { name: 'Build agents that take action.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Workflow respects reduced motion' })).toBeDisabled();
  expect(await page.locator('#hero').evaluate((element) => (element as HTMLElement).style.getPropertyValue('--hero-drift'))).toBe('0px');
});

test('workflow WebGL failure leaves an explorable architecture blueprint', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (...args: Parameters<typeof original>) {
      if (String(args[0]).includes('webgl')) return null;
      return original.apply(this, args);
    } as typeof original;
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#engineering').scrollIntoViewIfNeeded();
  await expect(page.getByText('BLUEPRINT PREVIEW', { exact: true })).toBeVisible();
  await expect(page.locator('.engineering-fallback')).toBeVisible();
  await page.getByRole('button', { name: 'Product', exact: false }).click();
  await expect(page.getByRole('heading', { name: 'Make the whole thing useful.' })).toBeVisible();
});
