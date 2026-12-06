const { test, expect } = require('@playwright/test');
const { dismissOnboarding } = require('./helpers');

test.describe('Display size', () => {
  test('Help popup scales the sheet and the choice persists', async ({ page }) => {
    await dismissOnboarding(page);
    expect(await page.evaluate(() => uiScale)).toBe(100);
    const w0 = await page.evaluate(() => document.querySelector('#app .panel').getBoundingClientRect().height);
    await page.click('#mainMenuBtn');
    await page.click('button:has-text("Help")');
    await page.locator('.modal-box select').first().selectOption('150');
    expect(await page.evaluate(() => document.getElementById('app').style.zoom)).toBe('1.5');
    await page.click('.modal-box button.primary');
    const w1 = await page.evaluate(() => document.querySelector('#app .panel').getBoundingClientRect().height);
    expect(w1).toBeGreaterThan(w0 * 1.3);
    await page.reload();
    await expect.poll(() => page.evaluate(() => uiScale)).toBe(150);
  });

  test('section navigator still jumps correctly when zoomed', async ({ page }) => {
    await dismissOnboarding(page);
    await page.evaluate(() => setUiScale(150));
    await page.mouse.wheel(0, 600);
    await expect(page.locator('#section-nav')).toHaveClass(/show/);
    await page.locator('#section-nav button[data-i="4"]').click();
    await expect.poll(() => page.evaluate(() => Math.round(navSections[4].el.getBoundingClientRect().top))).toBeLessThan(40);
  });

  test('popups still fit the screen at 200%', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 1000 });
    await dismissOnboarding(page);
    await page.evaluate(() => setUiScale(200));
    await page.click('#mainMenuBtn');
    await page.click('button:has-text("Help")');
    const r = await page.evaluate(() => { const b = document.querySelector('.modal-box').getBoundingClientRect(); return { top: b.top, bottom: b.bottom, h: innerHeight }; });
    expect(r.top).toBeGreaterThanOrEqual(-1);
    expect(r.bottom).toBeLessThanOrEqual(r.h + 1);
  });
});
