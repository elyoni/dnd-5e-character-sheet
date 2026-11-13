const { test, expect } = require('@playwright/test');
const { dismissOnboarding } = require('./helpers');

const DAY = 86400000;

test.describe('backup reminder', () => {
  test('a fresh install is not nagged, and the ref timestamp is seeded', async ({ page }) => {
    await dismissOnboarding(page);
    await expect(page.locator('#backupBanner')).toHaveCount(0);
    const ref = await page.evaluate(() => backupRefTs);
    expect(ref).toBeGreaterThan(0);
  });

  test('appears after a week without a backup; "Remind me" hides it and resets the clock', async ({ page }) => {
    await dismissOnboarding(page);
    await page.evaluate((d) => { backupRefTs = Date.now() - 8 * d; render(); }, DAY);
    await expect(page.locator('#backupBanner')).toBeVisible();
    await page.locator('#backupBanner button:not(.primary)').click();
    await expect(page.locator('#backupBanner')).toHaveCount(0);
    const stored = await page.evaluate(async () => (await storageGet('dnd-backup-ref')).value);
    expect(Date.now() - parseInt(stored)).toBeLessThan(60000);
  });

  test('"Export now" opens the export modal', async ({ page }) => {
    await dismissOnboarding(page);
    await page.evaluate((d) => { backupRefTs = Date.now() - 8 * d; render(); }, DAY);
    await page.locator('#backupBanner button.primary').click();
    await expect(page.locator('.modal-box h3').first()).toContainText(/export/i);
  });

  test('downloading a JSON export clears the reminder', async ({ page }) => {
    await dismissOnboarding(page);
    await page.evaluate((d) => { backupRefTs = Date.now() - 8 * d; render(); }, DAY);
    const dl = page.waitForEvent('download');
    await page.evaluate(() => exportCharacter());
    await dl;
    await page.evaluate(() => render());
    await expect(page.locator('#backupBanner')).toHaveCount(0);
  });

  test('Help explains that data stays on the device', async ({ page }) => {
    await dismissOnboarding(page);
    await page.locator('button:has-text("Help")').click();
    await expect(page.locator('.modal-box')).toContainText('no server and no account');
  });
});
