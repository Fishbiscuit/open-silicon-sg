import { test, expect } from '@playwright/test';

// Test against an assembled local release, without external network requests.
test.beforeEach(async ({ context, baseURL }) => {
  const origin = new URL(baseURL).origin;
  await context.route('**/*', route => new URL(route.request().url()).origin === origin
    ? route.continue() : route.abort());
});

for (const path of ['/', '/learn/', '/chips/', '/workshops/', '/workshops/report/', '/explore/', '/community/', '/about/', '/ite3/']) {
  test('layout ' + path, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(path);
    expect(response.status()).toBe(200);
    await expect(page.locator('h1').first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
    // Keep private release imagery out of the open-source repository.
    if (process.env.VISUAL_BASELINE_DIR) {
      await expect(page).toHaveScreenshot('opening.png', { animations: 'disabled', maxDiffPixelRatio: 0.005 });
    }
  });
}

test('catalogue works without scripts', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto('/ite3/');
    await expect(page.locator('#find article a.source').first()).toBeVisible();
    expect(await page.locator('#find article').count()).toBeGreaterThan(0);
  } finally {
    await page.close();
  }
});

test('the workshop reader and slides reopen offline', async ({ page, context }) => {
  await page.goto('/workshops/chipdesign/reader/');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#ex1')).toBeVisible();
  const slides = await page.goto('/workshops/chipdesign/present/');
  expect(slides.fromServiceWorker()).toBe(true);
  await expect(page.locator('body')).not.toBeEmpty();
});

test('learning lab checks the truth table and saves a checkpoint', async ({ page }) => {
  await page.goto('/learn/#verilog');
  await page.locator('[name=sum]').selectOption('^');
  await page.locator('[name=carry]').selectOption('&');
  await page.locator('.lesson-lab [type=submit]').click();
  await expect(page.locator('[data-tick="verilog:cp1"] .lesson-state span').first()).toBeVisible();
  await page.reload();
  await expect(page.locator('[data-tick="verilog:cp1"] .lesson-state span').first()).toBeVisible();
});

test('binary input and chip selection are interactive', async ({ page }) => {
  await page.goto('/chips/#binary');
  const panel = page.locator('[data-design=binary]');
  await panel.locator('[data-weight="1"]').click();
  await panel.locator('[data-weight="4"]').click();
  await expect(panel.locator('output')).toContainText('5');
  await page.locator('[data-pick=shift]').click();
  await expect(page.locator('[data-design=shift]')).toBeVisible();
  await page.goBack();
  await expect(panel).toBeVisible();
});
