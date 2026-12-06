const { test, expect } = require('@playwright/test');
const { dismissOnboarding } = require('./helpers');

test.describe('Section navigator', () => {
  test('rail lists sections, highlights the current one and jumps on click', async ({ page }) => {
    await dismissOnboarding(page);
    await expect(page.locator('#section-nav')).not.toHaveClass(/show/);
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(300);
    await expect(page.locator('#section-nav')).not.toHaveClass(/show/);
    await page.mouse.wheel(0, 600);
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
    await expect(page.locator('#section-nav')).not.toHaveClass(/show/);
    // ...but it comes back on the next scroll once the first one has settled
    await page.mouse.move(10, 300);
    await page.waitForTimeout(1200);
    await page.mouse.wheel(0, 300);
    await expect(page.locator('#section-nav')).toHaveClass(/show/);
    // and it still hides itself when you stop scrolling and move away
    await page.waitForTimeout(1200);
    await expect(page.locator('#section-nav')).not.toHaveClass(/show/);
  });

  test('spell levels join the rail only when the spell list is taller than the screen', async ({ page }) => {
    await dismissOnboarding(page);
    await page.evaluate(() => { state.hasSpells = true; render(); });
    expect(await page.locator('#section-nav button.sub').count()).toBe(0);
    await page.evaluate(() => {
      state.hasSpells = true;
      state.spells = [];
      for (let i = 0; i < 40; i++) state.spells.push({ ...AI_ADDITION_SCHEMAS.spells.defaults, name: 'Spell ' + i, level: i % 4, folded: false });
      render();
    });
    const subs = page.locator('#section-nav button.sub');
    expect(await subs.count()).toBe(4);
    await expect(subs.first()).toHaveText(/Cantrips/i);
  });
});
