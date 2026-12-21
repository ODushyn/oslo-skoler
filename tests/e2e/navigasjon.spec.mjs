// «Tilbake» and «Frem» between the steps of the front page, and to and from other pages (US-24 and
// TC-30–TC-37 in tests/manual/README.md). Runs on an iPhone, an Android phone and a computer.
import { test, expect } from '@playwright/test';
import { prepare, openStartWithList, searchAddress, openSaved, screen, resultsTitle, startHint, ADDRESS } from './helpers.mjs';

const phone = testInfo => testInfo.project.name !== 'desktop';


test('TC-30: søk → Tilbake gir start, Frem gir listen med adressen, uten adressen i lenken', async ({ page }) => {
    const title = await openStartWithList(page);
    // Only the step is in the link («#liste»), never the address
    expect(new URL(page.url()).search).toBe('');
    expect(new URL(page.url()).hash).toBe('#liste');

    await page.goBack();
    await expect(startHint(page)).toBeVisible();
    await expect.poll(() => screen(page)).toBe('start');
    expect(new URL(page.url()).hash).toBe('');

    await page.goForward();
    await expect(resultsTitle(page)).toHaveText(title);
    await expect(page.locator('#addressSearch')).toHaveValue(ADDRESS);
    expect(page.url()).not.toContain('Karl');
});

test('TC-30: Tilbake fra start etter søket går ut av forsiden', async ({ page }) => {
    await prepare(page);
    await page.goto('/om-skolekartet');
    await page.goto('/');
    await searchAddress(page);
    await page.goBack();
    await expect(startHint(page)).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/om-skolekartet$/);
});

test('TC-31: Lagrede skoler → Tilbake gir den samme listen', async ({ page }, testInfo) => {
    // On a phone «Lagrede skoler» is a link in «Meny» that loads the page, so Back loads the list again
    // (WebKit then has no history.state: the step is found from «#liste» in the link)
    const title = await openStartWithList(page);
    await openSaved(page);

    await page.goBack();
    await expect(resultsTitle(page)).toHaveText(title);
    await expect.poll(() => screen(page)).toBe('list');
});

test('TC-32: en skole fra listen → Tilbake gir listen og samme plass i den', async ({ page }) => {
    const title = await openStartWithList(page);
    const card = page.locator('#schoolList .school-card__name[href]').nth(3);
    await card.scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => scrollY);
    await card.click();
    await expect(page).toHaveURL(/\/skoler\//);

    await page.goBack();
    await expect(resultsTitle(page)).toHaveText(title);
    await expect(page.locator('#listStatus')).toContainText(title);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before - 200);
});

test('TC-31 etter TC-32: Lagrede → Tilbake etter en skoleside gir fortsatt hele listen (F31)', async ({ page }, testInfo) => {
    const title = await openStartWithList(page);
    await page.locator('#schoolList .school-card__name[href]').first().click();
    await expect(page).toHaveURL(/\/skoler\//);
    await page.goBack();
    await expect(resultsTitle(page)).toHaveText(title);

    await openSaved(page);
    await page.goBack();
    await expect(resultsTitle(page)).toHaveText(title);
});

test('TC-33: oppdatering beholder steget: start blir start, listen blir listen', async ({ page }) => {
    const title = await openStartWithList(page);
    await page.reload();
    await expect(resultsTitle(page)).toHaveText(title);

    await page.goBack();
    await expect(startHint(page)).toBeVisible();
    await page.reload();
    await expect(startHint(page)).toBeVisible();
    await expect.poll(() => screen(page)).toBe('start');
});

test('TC-30 (F30): skjult status sier ikke «Ingen skoler» etter Tilbake til start', async ({ page }) => {
    await openStartWithList(page);
    await page.goBack();
    await expect(startHint(page)).toBeVisible();
    await expect(page.locator('#listStatus')).not.toContainText('Ingen skoler');
});

test('TC-34: Meny og Visning lukkes med Tilbake på telefon og legger ikke til steg på PC', async ({ page }, testInfo) => {
    const title = await openStartWithList(page);
    const steps = await page.evaluate(() => history.length);

    if (phone(testInfo)) {
        await page.locator('.site-menu__button').click();
        await expect(page.locator('#siteMenu')).toBeVisible();
        await page.goBack();
        await expect(page.locator('#siteMenu')).toBeHidden();
        await expect(resultsTitle(page)).toHaveText(title);
        await expect(page).toHaveURL(/\/#liste$/);

        // Visning from the menu: one step for the panel, and Tilbake closes it
        await page.locator('.site-menu__button').click();
        await page.locator('#siteMenu [popovertarget="displayMenu"]').click();
        await expect(page.locator('#displayMenu')).toBeVisible();
        await page.goBack();
        await expect(page.locator('#displayMenu')).toBeHidden();
        await expect(page.locator('#siteMenu')).toBeHidden();
        await expect(resultsTitle(page)).toHaveText(title);
    } else {
        // A computer has «Visning» in the header and no «Meny»; its panel adds no step
        await page.locator('.display-button').click();
        await expect(page.locator('#displayMenu')).toBeVisible();
        expect(await page.evaluate(() => history.length)).toBe(steps);
        await page.keyboard.press('Escape');
        await expect(page.locator('#displayMenu')).toBeHidden();
    }
});

test('TC-35: Meny → Om skolekrets → Tilbake gir listen', async ({ page }, testInfo) => {
    test.skip(!phone(testInfo), '«Meny» is the phone header; a computer has the menus in the header');
    const title = await openStartWithList(page);
    await page.locator('.site-menu__button').click();
    await page.locator('#siteMenu a[href$="om-skolekrets"]').click();
    await expect(page).toHaveURL(/\/om-skolekrets$/);

    await page.goBack();
    await expect(resultsTitle(page)).toHaveText(title);
    await expect(page.locator('#siteMenu')).toBeHidden();
});

test('TC-36: Lagrede skoler åpnet fra en lenke → «Tilbake til skolene» gir start', async ({ page }) => {
    await prepare(page);
    await page.goto('/?lagrede=1');
    await expect.poll(() => screen(page)).toBe('saved');
    await page.locator('#savedToggle').click();
    await expect(startHint(page)).toBeVisible();
    await expect.poll(() => screen(page)).toBe('start');
});

test('TC-37 (F32): Meny → English → Tilbake gir listen, Tilbake igjen gir start', async ({ page }, testInfo) => {
    test.skip(!phone(testInfo), '«Meny» is the phone header; a computer has the menus in the header');
    await openStartWithList(page);
    await page.locator('.site-menu__button').click();
    await page.locator('#siteMenu a[hreflang="en"]').click();
    await expect(page).toHaveURL(/lang=en/);
    await expect(resultsTitle(page)).toHaveText(/^Nearby schools \(\d+ of \d+\)$/);

    // The language is remembered, so the list comes back in English
    await page.goBack();
    await expect(resultsTitle(page)).toHaveText(/^Nearby schools/);
    await page.goBack();
    await expect(startHint(page)).toBeVisible();
});

test('Filterpanelet lukkes med Tilbake og listen blir stående', async ({ page }) => {
    const title = await openStartWithList(page);
    await page.locator('#filterToggle').click();
    await expect(page.locator('#filterPanel')).toBeVisible();

    await page.goBack();
    await expect(page.locator('#filterPanel')).toBeHidden();
    await expect(resultsTitle(page)).toHaveText(title);
    await expect.poll(() => screen(page)).toBe('list');
});

test('Fra «For foreldre» (#for-foreldre): søk gir «#liste», Tilbake gir start', async ({ page }) => {
    await prepare(page);
    await page.goto('/#for-foreldre');
    await expect(startHint(page)).toBeVisible();
    await searchAddress(page);
    expect(new URL(page.url()).hash).toBe('#liste');
    await page.goBack();
    await expect(startHint(page)).toBeVisible();
    await expect.poll(() => screen(page)).toBe('start');
});
