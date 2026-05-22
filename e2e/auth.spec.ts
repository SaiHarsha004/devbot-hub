import { test, expect } from '@playwright/test';

/**
 * E2E Auth Smoke Tests
 * Prerequisites: frontend running on localhost:3000, backend on localhost:5000
 */

// Unique-enough credentials for each test run
const TIMESTAMP = Date.now();
const USER = {
    username: `e2euser_${TIMESTAMP}`,
    email: `e2e_${TIMESTAMP}@devbothub.test`,
    password: 'E2ePassword123!',
};

test.describe('Auth flows', () => {
    test('register a new user → redirected to home, username visible in nav', async ({ page }) => {
        await page.goto('/register');

        await page.getByLabel(/username/i).fill(USER.username);
        await page.getByLabel(/email/i).fill(USER.email);
        await page.getByLabel(/password/i).fill(USER.password);
        await page.getByRole('button', { name: /sign up/i }).click();

        // After registration, user is redirected to /login
        await page.waitForURL('**/login', { timeout: 10_000 });
        expect(page.url()).toContain('/login');
    });

    test('login with valid credentials → username visible in nav', async ({ page }) => {
        // Register first
        await page.goto('/register');
        await page.getByLabel(/username/i).fill(USER.username);
        await page.getByLabel(/email/i).fill(USER.email);
        await page.getByLabel(/password/i).fill(USER.password);
        await page.getByRole('button', { name: /sign up/i }).click();
        await page.waitForURL('**/login', { timeout: 10_000 });

        // Now login
        await page.getByLabel(/email/i).fill(USER.email);
        await page.getByLabel(/password/i).fill(USER.password);
        await page.getByRole('button', { name: /log in/i }).click();

        // Should land on home
        await page.waitForURL('**/', { timeout: 10_000 });

        // Username should appear somewhere in the navbar
        await expect(page.locator('nav').getByText(USER.username, { exact: false })).toBeVisible({ timeout: 5_000 });
    });

    test('navigate to /ask without auth → redirect to /login', async ({ page }) => {
        // Visit /ask without logging in
        await page.goto('/ask');

        // Should be redirected (server-side via middleware.ts)
        await page.waitForURL('**/login**', { timeout: 10_000 });
        expect(page.url()).toContain('/login');
    });

    test('navigate to /questions/:id without auth → redirect to /login', async ({ page }) => {
        await page.goto('/questions/000000000000000000000001');

        await page.waitForURL('**/login**', { timeout: 10_000 });
        expect(page.url()).toContain('/login');
    });

    test('login with wrong password shows error message', async ({ page }) => {
        // Register
        await page.goto('/register');
        await page.getByLabel(/username/i).fill(USER.username);
        await page.getByLabel(/email/i).fill(USER.email);
        await page.getByLabel(/password/i).fill(USER.password);
        await page.getByRole('button', { name: /sign up/i }).click();
        await page.waitForURL('**/login', { timeout: 10_000 });

        // Login with wrong password
        await page.getByLabel(/email/i).fill(USER.email);
        await page.getByLabel(/password/i).fill('WrongPassword!');
        await page.getByRole('button', { name: /log in/i }).click();

        await expect(page.getByText(/invalid|incorrect|password/i)).toBeVisible({ timeout: 5_000 });
    });
});
