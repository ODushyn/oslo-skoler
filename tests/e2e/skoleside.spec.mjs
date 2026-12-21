// The school page: a link to one of its parts opens and shows that part; Tilbake puts the reader back
import { test, expect } from '@playwright/test';
import { prepare } from './helpers.mjs';

const inView = locator => locator.evaluate(el => {
    const top = el.getBoundingClientRect().top;
    return top >= 0 && top < innerHeight / 2;
});

for (const part of ['for-skolen', 'registeret', 'kart']) {
    test(`#${part} fra en lenke: delen er åpen og på skjermen`, async ({ page }) => {
        await prepare(page);
        await page.goto(`/skoler/farsund/vanse-skole#${part}`);
        const target = page.locator(`#${part}`);
        if (part !== 'kart') await expect(target).toHaveAttribute('open', '');
        await expect.poll(() => inView(target)).toBe(true);
    });
}

test('uten anker står siden øverst og delene er lukket', async ({ page }) => {
    await prepare(page);
    await page.goto('/skoler/farsund/vanse-skole');
    await expect(page.locator('#schoolName')).toBeVisible();
    await expect(page.locator('#for-skolen')).not.toHaveAttribute('open', '');
    expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('«Meld fra om feil» åpner skjemaet med riktig tema og skolens navn', async ({ page }) => {
    await prepare(page);
    await page.goto('/skoler/farsund/vanse-skole#for-skolen');
    // The page scrolls to the part while the parts above fill in; a tap then stops it, a test waits instead
    const link = page.locator('#for-skolen a[href*="tilbakemelding"]');
    let last = null;
    await expect.poll(async () => {
        const top = (await link.boundingBox()).y;
        const still = top === last;
        last = top;
        return still;
    }, { intervals: [300] }).toBe(true);
    await link.click();
    await expect(page).toHaveURL(/tilbakemelding\?tema=feil/);
    await expect(page.locator('#topicError')).toBeChecked();
    await expect(page.locator('input[name="skole"]')).toHaveValue('Vanse skole');
});
