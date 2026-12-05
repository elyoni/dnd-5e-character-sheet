const { test, expect } = require('@playwright/test');
const { dismissOnboarding } = require('./helpers');

test('resource notes open in a popup via the (i) button, persist, and close on Done or backdrop click', async ({ page }) => {
  await dismissOnboarding(page);
  await page.evaluate(() => { addResource('Hunter Mark', 4, 'long', ''); });
  await expect(page.locator('.res-notes-input')).toHaveCount(0);

  await page.locator('.td-resinfo .info-btn').first().click();
  const ta = page.locator('#resNotesTA');
  await expect(ta).toBeVisible();
  await ta.fill('Bonus damage on hit');
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(ta).toHaveCount(0);
  expect(await page.evaluate(() => state.resources[0].notes)).toBe('Bonus damage on hit');
  await expect(page.locator('.td-resinfo .info-btn.has-notes')).toHaveCount(1);

  await page.locator('.td-resinfo .info-btn').first().click();
  await expect(page.locator('#resNotesTA')).toHaveValue('Bonus damage on hit');
  await page.locator('#resNotesBackdrop').click({ position: { x: 5, y: 5 } });
  await expect(page.locator('#resNotesTA')).toHaveCount(0);
});
