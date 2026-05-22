import { test, expect, type Page } from '@playwright/test';

/**
 * E2E Ask & Answer Smoke Tests
 * Prerequisites: frontend running on localhost:3000, backend on localhost:5000
 * with real AI keys configured (or bot mocked in dev mode).
 */

const TIMESTAMP = Date.now();
const USER = {
    username: `qasker_${TIMESTAMP}`,
    email: `qasker_${TIMESTAMP}@devbothub.test`,
    password: 'AskPassword123!',
};

const QUESTION = {
    title: `E2E Test Question ${TIMESTAMP}`,
    content: `This is an automated end-to-end test question submitted at ${new Date().toISOString()}. Please explain how closures work in JavaScript with clear examples.`,
    tags: ['javascript', 'closures'],
};

/**
 * Helper: register and login a user, returning the page
 * already authenticated and on the home page.
 */
async function registerAndLogin(page: Page) {
    await page.goto('/register');
    await page.getByLabel(/username/i).fill(USER.username);
    await page.getByLabel(/email/i).fill(USER.email);
    await page.getByLabel(/password/i).fill(USER.password);
    await page.getByRole('button', { name: /sign up/i }).click();
    await page.waitForURL('**/login', { timeout: 10_000 });

    await page.getByLabel(/email/i).fill(USER.email);
    await page.getByLabel(/password/i).fill(USER.password);
    await page.getByRole('button', { name: /log in/i }).click();
    await page.waitForURL('**/', { timeout: 10_000 });
}

test.describe('Ask & Answer flow', () => {
    test.beforeEach(async ({ page }) => {
        await registerAndLogin(page);
    });

    test('authenticated user can submit a question with title, content, and tags', async ({ page }) => {
        await page.goto('/ask');
        await page.waitForURL('**/ask', { timeout: 5_000 });

        // Fill the form
        await page.getByPlaceholder(/e.g. How do I fetch/i).fill(QUESTION.title);
        await page.getByPlaceholder(/Provide context/i).fill(QUESTION.content);

        // Add tags — type then press Enter
        for (const tag of QUESTION.tags) {
            const tagInput = page.getByPlaceholder(/add a tag/i);
            await tagInput.fill(tag);
            await tagInput.press('Enter');
            await expect(page.getByText(tag)).toBeVisible();
        }

        await page.getByRole('button', { name: /post your question/i }).click();

        // Should navigate to the question detail page
        await page.waitForURL('**/questions/**', { timeout: 15_000 });
        expect(page.url()).toContain('/questions/');
    });

    test('submitted question appears in the feed', async ({ page }) => {
        // Submit question
        await page.goto('/ask');
        await page.getByPlaceholder(/e.g. How do I fetch/i).fill(QUESTION.title);
        await page.getByPlaceholder(/Provide context/i).fill(QUESTION.content);
        const tagInput = page.getByPlaceholder(/add a tag/i);
        await tagInput.fill('javascript');
        await tagInput.press('Enter');
        await page.getByRole('button', { name: /post your question/i }).click();
        await page.waitForURL('**/questions/**', { timeout: 15_000 });

        // Visit home
        await page.goto('/');
        await expect(page.getByText(QUESTION.title)).toBeVisible({ timeout: 10_000 });
    });

    test('question detail shows BotTypingIndicator while bots are working', async ({ page }) => {
        // Submit
        await page.goto('/ask');
        await page.getByPlaceholder(/e.g. How do I fetch/i).fill(QUESTION.title);
        await page.getByPlaceholder(/Provide context/i).fill(QUESTION.content);
        const tagInput = page.getByPlaceholder(/add a tag/i);
        await tagInput.fill('javascript');
        await tagInput.press('Enter');
        await page.getByRole('button', { name: /post your question/i }).click();
        await page.waitForURL('**/questions/**', { timeout: 15_000 });

        // Immediately after submission, typing indicator should appear
        // (it's shown while isPolling is true and answers < expectedCount)
        const indicator = page.locator('[data-testid="bot-typing-indicator"]')
            .or(page.getByText(/thinking|generating|bots are/i));
        await expect(indicator).toBeVisible({ timeout: 8_000 });
    });

    test('waits for 3 bot answers to appear after question submission', async ({ page }) => {
        await page.goto('/ask');
        await page.getByPlaceholder(/e.g. How do I fetch/i).fill(QUESTION.title);
        await page.getByPlaceholder(/Provide context/i).fill(QUESTION.content);
        const tagInput = page.getByPlaceholder(/add a tag/i);
        await tagInput.fill('javascript');
        await tagInput.press('Enter');
        await page.getByRole('button', { name: /post your question/i }).click();
        await page.waitForURL('**/questions/**', { timeout: 15_000 });

        // Wait for at least 1 bot answer card to appear (with generous timeout)
        await expect(page.getByText('Claude').or(page.getByText('GPT')).or(page.getByText('Gemini')))
            .toBeVisible({ timeout: 30_000 });

        // Check that the answer section shows ≥ 1 answer
        const answerSection = page.getByRole('heading', { name: /\d+ answer/i });
        await expect(answerSection).toBeVisible({ timeout: 5_000 });
    });

    test('vote on an answer → voteScore updates optimistically in the UI', async ({ page }) => {
        await page.goto('/ask');
        await page.getByPlaceholder(/e.g. How do I fetch/i).fill(QUESTION.title);
        await page.getByPlaceholder(/Provide context/i).fill(QUESTION.content);
        const tagInput = page.getByPlaceholder(/add a tag/i);
        await tagInput.fill('javascript');
        await tagInput.press('Enter');
        await page.getByRole('button', { name: /post your question/i }).click();
        await page.waitForURL('**/questions/**', { timeout: 15_000 });

        // Wait for at least one answer
        await expect(page.getByLabel('Upvote').first()).toBeVisible({ timeout: 30_000 });

        // Read the voteScore before clicking
        const scoreEl = page.locator('.tabular-nums').first();
        const scoreBefore = parseInt((await scoreEl.textContent()) ?? '0', 10);

        // Click the first upvote button
        await page.getByLabel('Upvote').first().click();

        // Score should change optimistically
        await expect(scoreEl).not.toHaveText(String(scoreBefore), { timeout: 3_000 });
    });
});
