// Browser tests (Playwright): how the pages move between steps on phones and on a computer.
// Run: npm run test:e2e (first time: npm ci && npx playwright install chromium webkit). See tests/README.md.
import { defineConfig, devices } from '@playwright/test';

const PORT = 8020;

export default defineConfig({
    testDir: 'tests/e2e',
    timeout: 30_000,
    expect: { timeout: 8_000 },
    fullyParallel: true,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
    use: {
        baseURL: `http://127.0.0.1:${PORT}`,
        locale: 'nb-NO',
        trace: 'retain-on-failure',
    },
    // The same tests on an iPhone (WebKit, as Safari), an Android phone (Chromium) and a computer
    projects: [
        { name: 'iphone', use: { ...devices['iPhone 13'] } },
        { name: 'pixel', use: { ...devices['Pixel 7'] } },
        { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    ],
    // The local server that serves pages without .html, as GitHub Pages does
    webServer: {
        command: `python3 dev_server.py ${PORT}`,
        url: `http://127.0.0.1:${PORT}/`,
        reuseExistingServer: !process.env.CI,
        timeout: 20_000,
    },
});
