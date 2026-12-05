const { test, expect } = require('@playwright/test');
const { dismissOnboarding } = require('./helpers');

test('Speed (i) button opens a popup listing speeds/senses and their sources', async ({ page }) => {
  await dismissOnboarding(page);
  await page.evaluate(() => {
    state.traits.push({name:'Superior Darkvision', notes:'120 ft', mod:{stat:'darkvision', amount:120, perLevel:false}});
    state.traits.push({name:'Wings', notes:'Can fly', mod:{stat:'fly', amount:30, perLevel:false}});
    render();
  });
  await page.locator('.combat-box', { hasText: 'Speed' }).locator('.info-btn').click();
  const box = page.locator('#speedInfoBackdrop');
  await expect(box).toContainText('Superior Darkvision');
  await expect(box).toContainText('Wings');
  await expect(box).toContainText('Fly Speed');
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(box).toHaveCount(0);
});
