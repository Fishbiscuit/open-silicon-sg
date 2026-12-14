import { test, expect } from '@playwright/test';

// Test against an assembled local release, without external network requests.
test.beforeEach(async ({ context, baseURL }) => {
  const origin = new URL(baseURL).origin;
  await context.route('**/*', route => new URL(route.request().url()).origin === origin
    ? route.continue() : route.abort());
});

for (const path of ['/', '/learn/', '/chips/', '/workshops/', '/workshops/report/', '/explore/', '/community/', '/about/', '/events/', '/events/2026-12-10-nus-workshop/', '/designs/', '/my-chip/', '/ite3/']) {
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

test('the opening stays clean and all three section icons work', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero-copy > *')).toHaveCount(1);
  const links = page.locator('.site-nav a');
  await expect(links).toHaveCount(3);
  for (const [index, path] of ['/events/', '/designs/', '/my-chip/'].entries()) {
    const link = links.nth(index);
    await expect(link.locator('svg')).toBeVisible();
    const bounds = await link.boundingBox();
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    expect(bounds.width).toBeGreaterThanOrEqual(44);
    await link.click();
    await expect(page).toHaveURL(new RegExp(path + '$'));
    await page.goto('/');
  }
  // Links shared before the pages existed still reach their part of the home page.
  for (const id of ['events', 'exhibition', 'about']) {
    await page.goto('/#' + id);
    await expect(page.locator('#' + id)).toBeInViewport();
  }
});

test('staff materials remain direct only and instructor controls work', async ({ page }) => {
  for (const route of ['/community/', '/workshops/', '/workshops/chipdesign/', '/workshops/chipdesign/reader/', '/workshops/chipdesign/present/']) {
    await page.goto(route);
    const paths = await page.locator('a[href]').evaluateAll(links => links.map(link => link.pathname));
    expect(paths.filter(path => /chipdesign-instructor|tinytapeout-TA|chipdesign\/card/.test(path))).toEqual([]);
  }
  for (const route of ['/tinytapeout-TA/', '/workshops/chipdesign/card/', '/workshops/chipdesign-instructor/']) {
    await page.goto(route);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
  }
  await expect(page.locator('a[href="/tinytapeout-TA/"]')).toBeVisible();
  const opened = page.waitForEvent('popup', {timeout: 6000});
  await page.locator('[data-act=open-slides]').click();
  const slides = await opened;
  await expect(page.locator('[data-act=next]')).toBeEnabled();
  const first = slides.url();
  await page.locator('[data-act=next]').click();
  await expect.poll(() => slides.url()).not.toBe(first);
  await slides.close();
});

for (const key of ['aerolamp','critter','graphene','dgen','tinytapeout','shed','wafer','detective']) {
  test('printed museum link for ' + key, async ({ page }) => {
    const route = key === 'aerolamp' ? '/ite3/aerolamp/#museum' : '/ite3/#museum/' + key;
    if (key === 'tinytapeout') test.setTimeout(75000);
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    if (key === 'tinytapeout') {
      await expect(page.getByRole('tab', {name:'Binary', exact:true})).toBeVisible({timeout: 45000});
      await page.getByRole('tab', {name:'Shift', exact:true}).click();
      await expect(page.getByRole('tab', {name:'Shift', exact:true})).toHaveAttribute('aria-selected','true');
    }
    await page.waitForLoadState('load');
    await expect(page.locator('html[data-museum]'), route).toHaveCount(1);
    await expect(page.locator('main:visible').first(), route).toBeVisible();
  });
}
