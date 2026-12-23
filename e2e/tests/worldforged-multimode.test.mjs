import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import { startSpaServer } from '../helpers/spa-server.mjs';
import { launchBrowser, openIsolatedPage, assertNoConsoleOrPageErrors } from '../helpers/browser.mjs';
import { STARGAZER_DIR } from '../helpers/paths.mjs';

const PWA_DIR = path.join(STARGAZER_DIR, 'dist', 'pwa');

async function openDrawer(page) {
  await page.locator('header button').first().click();
  await page.waitForSelector('[data-testid="new-campaign-btn"]', { state: 'visible' });
}

async function createCampaignWithMode(page, mode, name) {
  await openDrawer(page);
  await page.locator('[data-testid="new-campaign-btn"]').click();
  await page.waitForSelector(`[data-testid="mode-card-${mode}"]`, { state: 'visible' });
  await page.locator(`[data-testid="mode-card-${mode}"]`).click();
  if (name) {
    await page.locator('.q-dialog input').first().fill(name);
  }
  await page.locator('[data-testid="create-campaign-confirm"]').click();
  await page.waitForFunction(
    (expected) => document.documentElement.dataset.mode === expected,
    mode
  );
}

test('Worldforged multi-mode E2E suite (Starforged, Wasteforged, Eberron)', async () => {
  const server = await startSpaServer(PWA_DIR);
  const browser = await launchBrowser();

  try {
    const { context, page, errors } = await openIsolatedPage(browser, server.url);
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto(`${server.url}#/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('header', { state: 'visible', timeout: 15000 });

    // --- TEST 1: Starforged mode (default) ---
    const initialMode = await page.evaluate(() => document.documentElement.dataset.mode);
    assert.equal(initialMode, 'starforged', 'Default campaign should start in starforged mode');
    const sfHasCrt = await page.locator('.q-layout.crt').count();
    assert.equal(sfHasCrt, 0, 'Starforged must start with scanlines disabled by default');

    // Campaign page in Starforged MUST show Truths and NOT Reputation
    await page.goto(`${server.url}#/campaign`);
    await page.waitForSelector('[data-testid="truths-section"]', { state: 'visible' });
    assert.equal(await page.locator('[data-testid="reputation-section"]').count(), 0);

    // Drawer must NOT show custom regions or scenario presets
    await openDrawer(page);
    const drawerText = await page.locator('.q-drawer--left').textContent();
    assert.ok(!drawerText.includes('Adicionar Região Personalizada'), 'Custom region option must be removed');
    assert.ok(!drawerText.includes('Carregar: A Comunidade'), 'Commonwealth preset must be removed');
    assert.ok(!drawerText.includes('Carregar Facções de Khorvaire'), 'Khorvaire preset must be removed');
    await page.keyboard.press('Escape');

    // Sector page in Starforged MUST NOT show "Gerar Sistema Estelar"
    await page.goto(`${server.url}#/sector`);
    await page.waitForSelector('body', { state: 'visible' });
    await page.waitForTimeout(400);
    const sfSectorText = await page.textContent('body');
    assert.ok(!sfSectorText.includes('Gerar Sistema Estelar'), 'generateStarSystem button must be removed');
    assert.ok(!sfSectorText.includes('Generate Star System'), 'generateStarSystem button must be removed (EN)');

    // Combat page in Starforged renders without errors and hides radiation/contamination
    await page.goto(`${server.url}#/combat`);
    await page.waitForTimeout(400);
    const sfCombatText = await page.textContent('body');
    assert.ok(!sfCombatText.includes('Contaminação'), 'Contamination move should be hidden in Starforged');

    // --- TEST 2: Fallout (internal id: wasteforged, Pip-Boy) mode ---
    await createCampaignWithMode(page, 'wasteforged', 'Campanha Fallout');
    const pipTabsCount = await page.locator('.pip-main-tab').count();
    assert.equal(pipTabsCount, 5, 'Fallout (wasteforged) must display the 5 canonical Pip-Boy tabs');

    await page.goto(`${server.url}#/campaign`);
    await page.waitForSelector('[data-testid="reputation-section"]', { state: 'visible' });
    assert.equal(await page.locator('[data-testid="truths-section"]').count(), 0, 'Truths MUST NOT appear in Fallout');

    // Verify Fallout oracles panel (Wasteland Zones & Biomes + Wasteland Travel)
    const falloutRightText = await page.locator('.q-drawer--right').textContent();
    assert.ok(
      falloutRightText.includes('Zonas & Biomas do Ermo') || falloutRightText.includes('Wasteland Zones & Biomes'),
      'Fallout must show Wasteland Zones & Biomes oracle panel'
    );
    assert.ok(
      falloutRightText.includes('Viagens no Ermo') || falloutRightText.includes('Wasteland Travel'),
      'Fallout must show Wasteland Travel oracle panel'
    );

    await page.goto(`${server.url}#/combat`);
    await page.waitForTimeout(400);

    // --- TEST 3: Eberron mode + ImageAtlasMap universal pin + Jornal + Oracles ---
    await createCampaignWithMode(page, 'eberron', 'Campanha Eberron');
    await page.goto(`${server.url}#/campaign`);
    await page.waitForSelector('[data-testid="reputation-section"]', { state: 'visible' });
    assert.equal(await page.locator('[data-testid="truths-section"]').count(), 0, 'Truths MUST NOT appear in Eberron');

    // Verify Eberron newspaper masthead and new oracle panels
    const eberronRightText = await page.locator('.q-drawer--right').textContent();
    assert.ok(
      eberronRightText.includes('Khorvaire') &&
        (eberronRightText.includes('Planos de Existência') || eberronRightText.includes('Planes of Existence')) &&
        (eberronRightText.includes('Biomas de Eberron') || eberronRightText.includes('Eberron Biomes')) &&
        (eberronRightText.includes('Antagonistas') || eberronRightText.includes('Villains')),
      'Eberron must display World, Intrigue, Biomes, and Planes oracle panels'
    );
    assert.equal(await page.locator('.eb-masthead').count(), 1, 'Eberron must render the newspaper masthead');
    assert.equal(await page.locator('.q-layout.crt').count(), 0, 'Eberron must never enable CRT scanlines');
    assert.ok(!eberronRightText.includes('&amp;'), 'Oracles must not contain raw &amp; HTML entities');

    // Verify Eberron Compendium (166 Rising tables) collapsible group and rolling
    await page.locator('#oracles > .q-expansion-item__container > .q-item').click();
    await page.waitForTimeout(200);
    const compendiumGroup = page.locator('[data-testid="oracle-group-eberronCompendium"]');
    assert.equal(await compendiumGroup.count(), 1, 'Eberron must render the Compendium collapsible oracle group');
    await compendiumGroup.locator('> .q-expansion-item__container > .q-item').click();
    await page.waitForTimeout(200);
    await compendiumGroup.locator('.oracles > .q-expansion-item__container > .q-item').first().click();
    await page.waitForTimeout(200);
    await compendiumGroup.locator('[data-testid="eberron-rising-roll-btn"]').first().click();
    await page.waitForTimeout(200);
    const risingVal = await compendiumGroup.locator('[data-testid="eberron-rising-result"] input').first().inputValue();
    assert.ok(risingVal.trim().length > 0, 'Eberron Rising oracle roll must populate a result');

    await page.goto(`${server.url}#/sector`);
    await page.waitForSelector('[data-testid="atlas-viewport"]', { state: 'visible' });
    await page.locator('[data-testid="atlas-add-pin-btn"]').click();
    await page.waitForSelector('[data-testid="atlas-placing-banner"]', { state: 'visible' });

    const imgBox = await page.locator('[data-testid="atlas-image"]').boundingBox();
    assert.ok(imgBox && imgBox.width > 100 && imgBox.height > 100, 'Atlas image should be visible');
    await page.mouse.click(imgBox.x + imgBox.width * 0.4, imgBox.y + imgBox.height * 0.5);

    await page.waitForSelector('[data-testid="atlas-pin-title-input"]', { state: 'visible' });
    const initialPinTitle = await page.locator('[data-testid="atlas-pin-title-input"]').inputValue();
    assert.equal(initialPinTitle, '', 'New Eberron pin title should start empty');
    await page.locator('[data-testid="atlas-pin-title-input"]').fill('Sharn');
    await page.locator('[data-testid="atlas-pin-save-btn"]').click();

    const pinsCount = await page.locator('.atlas-pin').count();
    assert.equal(pinsCount, 1, 'One universal pin should be placed on the Eberron atlas map');
    const pinSvgCount = await page.locator('.atlas-pin svg.atlas-pin__svg').count();
    assert.equal(pinSvgCount, 1, 'Eberron pin must render as an inline SVG vector');
    assert.equal(await page.locator('.atlas-pin__label').textContent(), 'Sharn');
    await page.locator('[data-testid="atlas-show-labels-toggle"]').click();
    assert.equal(await page.locator('.atlas-pin__label').count(), 0, 'Toggling showLabels off must hide pin label');
    await page.locator('[data-testid="atlas-show-labels-toggle"]').click();
    assert.equal(await page.locator('.atlas-pin__label').count(), 1, 'Toggling showLabels on must show pin label');

    // Combat page in Eberron
    await page.goto(`${server.url}#/combat`);
    await page.waitForTimeout(400);

    // Switch back to Starforged campaign from drawer
    await openDrawer(page);
    await page.locator('.q-drawer .q-item').filter({ hasText: 'SF' }).first().click();
    await page.waitForFunction(() => document.documentElement.dataset.mode === 'starforged');

    assertNoConsoleOrPageErrors(errors);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});
