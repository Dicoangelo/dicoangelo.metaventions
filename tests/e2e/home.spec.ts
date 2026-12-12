import { test, expect } from '@playwright/test';

test.describe('Portfolio Two-Tier Experience', () => {
  test('loads the concise 2-page landing overview at / and enters Full Access Mode', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Dico Angelo/);
    await expect(page.getByRole('heading', { level: 1, name: /Dico Angelo/i })).toBeVisible();

    const fullAccessBtn = page.getByRole('link', { name: /Enter Full Access Mode/i }).first();
    await expect(fullAccessBtn).toBeVisible();
    await fullAccessBtn.click();

    await expect(page).toHaveURL(/\/full/);
    await expect(page.getByRole('link', { name: /Back to 2-page overview/i })).toBeVisible();
  });

  test('redirects legacy /#ask hash links cleanly into /full#ask', async ({ page }) => {
    await page.goto('/#ask');
    await expect(page).toHaveURL(/\/full#ask/);
    await expect(page.locator('#ask')).toBeVisible();
  });

  test('renders Full Access Mode interactive sections at /full', async ({ page }) => {
    await page.goto('/full');
    await expect(page).toHaveTitle(/Full Access Mode/);

    const askSection = page.locator('#ask');
    await expect(askSection).toBeVisible();
    await expect(page.locator('#projects')).toBeVisible();
    await expect(page.locator('#analyze')).toBeVisible();
  });
});
