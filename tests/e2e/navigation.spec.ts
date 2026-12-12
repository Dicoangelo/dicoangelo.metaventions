import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('navigates between landing overview and Full Access Mode', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Dico Angelo/);

    await page.getByRole('link', { name: /Full Access/i }).first().click();
    await expect(page).toHaveURL(/\/full/);

    await page.getByRole('link', { name: /Back to 2-page overview/i }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('navigates to sections via Full Access nav links and shows scroll progress', async ({ page }) => {
    await page.goto('/full');

    await page.click('a[href="#projects"]');
    await page.waitForTimeout(400);
    await expect(page.locator('#projects')).toBeInViewport();

    const scrollProgress = page.locator('[role="progressbar"]');
    await expect(scrollProgress).toBeVisible();
  });

  test('shows back to top button after scrolling on /full', async ({ page }) => {
    await page.goto('/full');
    await page.evaluate(() => window.scrollTo(0, 1200));
    await page.waitForTimeout(300);

    const backToTop = page.getByRole('button', { name: /back to top/i });
    await expect(backToTop).toBeVisible();
    await backToTop.click();

    await page.waitForTimeout(500);
    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBeLessThan(120);
  });
});
