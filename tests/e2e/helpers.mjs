// Shared steps for the browser tests. Nothing here goes to the internet except the CDN scripts the pages
// load: the address search answers with one fixed address, and map tiles are not fetched.
import { expect } from '@playwright/test';

export const ADDRESS = 'Karl Johans gate 1, 0154 Oslo';

export async function prepare(page) {
    // No analytics question on top of the page (the visitor has said no before)
    await page.addInitScript(() => {
        try {
            if (!localStorage.getItem('skolekartet.analyse')) localStorage.setItem('skolekartet.analyse', 'nei');
        } catch (_) { /* storage blocked */ }
    });
    // Kartverket's address search: one known address in Oslo
    await page.route('https://ws.geonorge.no/adresser/v1/sok**', route => route.fulfill({
        json: {
            adresser: [{
                adressetekst: 'Karl Johans gate 1', postnummer: '0154', poststed: 'OSLO', kommunenavn: 'OSLO',
                representasjonspunkt: { epsg: 'EPSG:4258', lat: 59.91115, lon: 10.75036 },
            }],
        },
    }));
    await page.route(/tiles\.openfreemap\.org/, route => route.abort());
}

// The step the page is on; null while a new page is loading (a link from «Meny» loads the page)
export const screen = page => page.evaluate(() => history.state && history.state.screen).catch(() => null);
export const resultsTitle = page => page.locator('#resultsTitle');
export const startHint = page => page.locator('#startHint');

// From the start: type the address and choose it in the list under the field
export async function searchAddress(page) {
    const field = page.locator('#addressSearch');
    await field.click();
    await field.pressSequentially('Karl Johans gate 1', { delay: 20 });
    await page.locator(`u-option[label="${ADDRESS}"]`).click();
    await expect(resultsTitle(page)).toHaveText(/^Skoler i nærheten \(\d+ av \d+\)$/);
    await expect.poll(() => screen(page)).toBe('list');
}

export async function openStartWithList(page) {
    await prepare(page);
    await page.goto('/');
    await expect(startHint(page)).toBeVisible();
    await searchAddress(page);
    return (await resultsTitle(page).textContent()).trim();
}

// «Lagrede skoler» as a person reaches it: the button in the header on a computer, «Meny» on a phone
export async function openSaved(page) {
    const button = page.locator('.site-header .saved-link').first();
    if (await button.isVisible()) {
        await button.click();
    } else {
        await page.locator('.site-menu__button').click();
        await page.locator('#siteMenu a[href*="lagrede=1"]').click();
    }
    await expect.poll(() => screen(page)).toBe('saved');
    await expect(page.locator('#savedTitle')).toBeVisible();
}
