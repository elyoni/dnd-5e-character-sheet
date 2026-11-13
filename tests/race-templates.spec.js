const { test, expect } = require('@playwright/test');
const { dismissOnboarding } = require('./helpers');

test.describe('race templates', () => {
  test('Orc applies SRD 5.2 traits, Darkvision 120 and its resources', async ({ page }) => {
    await dismissOnboarding(page);
    await page.evaluate(() => { state.race = 'Orc'; applyRaceTemplate(raceToKind('Orc')); });
    const r = await page.evaluate(() => ({
      traits: state.traits.map(t => t.name),
      res: state.resources.map(x => [x.name, x.recharge, x.total]),
      dv: getFeatBonus(state, 'darkvision'),
    }));
    expect(r.traits).toEqual(['Adrenaline Rush', 'Darkvision', 'Relentless Endurance']);
    expect(r.res).toContainEqual(['Adrenaline Rush', 'short', 2]);
    expect(r.res).toContainEqual(['Relentless Endurance', 'long', 1]);
    expect(r.dv).toBe(120);
  });

  test('Half-Elf applies Darkvision, Fey Ancestry and Skill Versatility', async ({ page }) => {
    await dismissOnboarding(page);
    await page.evaluate(() => { state.race = 'Half-Elf'; applyRaceTemplate(raceToKind('Half-Elf')); });
    const names = await page.evaluate(() => state.traits.map(t => t.name));
    expect(names).toEqual(['Darkvision', 'Fey Ancestry', 'Skill Versatility']);
  });

  test('Aasimar has no template and the sheet says to add traits manually', async ({ page }) => {
    await dismissOnboarding(page);
    await page.evaluate(() => { state.race = 'Aasimar'; applyRaceTemplate(raceToKind('Aasimar')); });
    expect(await page.evaluate(() => state.traits.length)).toBe(0);
    await page.evaluate(() => { identityUnlocked = true; render(); });
    await expect(page.locator('#raceNoTemplateNote')).toBeVisible();
    await page.evaluate(() => { state.race = 'Human'; render(); });
    await expect(page.locator('#raceNoTemplateNote')).toHaveCount(0);
  });

  test('New Character modal shows the note only for races without a template', async ({ page }) => {
    await dismissOnboarding(page);
    await page.evaluate(() => openNewCharModal && openNewCharModal());
    await page.selectOption('#modalNewRace', 'Aasimar');
    await expect(page.locator('#modalNewRaceNote')).toBeVisible();
    await page.selectOption('#modalNewRace', 'Orc');
    await expect(page.locator('#modalNewRaceNote')).toBeHidden();
  });
});
