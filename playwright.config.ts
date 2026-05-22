import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright E2E Configuration
 * Assumes: backend running on http://localhost:5000
 *           frontend running on http://localhost:3000
 *
 * Start both servers before running E2E tests:
 *   npm run dev   (in /frontend)
 *   npm run dev   (in /backend)
 * Then: npx playwright test
 */
export default defineConfig({
    testDir: './e2e',
    timeout: 60_000,
    retries: process.env.CI ? 2 : 0,
    reporter: [['list'], ['html', { open: 'never' }]],
    use: {
        baseURL: 'http://localhost:3000',
        headless: true,
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
    // Uncomment to auto-start dev server:
    // webServer: [
    //     {
    //         command: 'npm run dev',
    //         cwd: './frontend',
    //         url: 'http://localhost:3000',
    //         reuseExistingServer: !process.env.CI,
    //     },
    //     {
    //         command: 'npm run dev',
    //         cwd: './backend',
    //         url: 'http://localhost:5000/api/health',
    //         reuseExistingServer: !process.env.CI,
    //     },
    // ],
});
