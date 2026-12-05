const { test, expect } = require('@playwright/test');
const { dismissOnboarding } = require('./helpers');

test.describe('Section navigator', () => {
  test('rail lists sections, highlights the current one and jumps on click', async ({ page }) => {
    await dismissOnboarding(page);
    await expect(page.locator('#section-nav')).not.toHaveClass(/show/);
    await page.mouse.wheel(0, 300);
    await expect(page.locator('#section-nav')).toHaveClass(/show/);
    const btns = page.locator('#section-nav button[data-i]');
    expect(await btns.count()).toBeGreaterThan(8);
    await expect(page.locator('#section-nav button.active')).toHaveCount(1);

    const last = btns.last();
    await last.click();
    await expect(page.locator('#section-nav button.active')).toHaveAttribute('data-i', String((await btns.count()) - 1));
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
    await expect(page.locator("#section-nav")).toHaveClass(/show/);
    await page.mouse.move(10, 300);
    await page.waitForTimeout(1500);
    await expect(page.locator('#section-nav')).not.toHaveClass(/show/);
    // every section keeps its label; the active one is the largest
    const sizes = await page.$$eval('#section-nav button[data-i]', bs => bs.map(b => parseFloat(b.style.fontSize)));
    expect(sizes[sizes.length - 1]).toBe(Math.max(...sizes));
    expect(sizes[0]).toBeLessThan(sizes[sizes.length - 1]);
    // close button hides the rail
    await page.mouse.wheel(0, -200);
    await page.click('#section-nav .nav-close');
    await expect(page.locator('#section-nav')).toBeHidden();
  });
});
