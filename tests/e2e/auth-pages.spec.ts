import { expect, test } from '@playwright/test';

test.describe('Authentication pages', () => {
  test('signup page shows the form and Google option', async ({ page }) => {
    await page.goto('/signup');

    await expect(page.locator('#signup-name')).toBeVisible();
    await expect(page.locator('#signup-email')).toBeVisible();
    await expect(page.locator('#signup-password')).toBeVisible();
    await expect(page.getByRole('button', { name: /Continue with Google/i })).toBeVisible();
  });

  test('login page validates empty input', async ({ page }) => {
    await page.goto('/login');

    await expect(page.locator('#login-email')).toBeVisible();
    await expect(page.locator('#login-password')).toBeVisible();
    await page.getByRole('button', { name: /^Sign in$/i }).click();
    await expect(page.getByText('Enter your email and password.')).toBeVisible();
  });

  test('forgot password page shows the email field', async ({ page }) => {
    await page.goto('/forgot-password');

    await expect(page.getByRole('heading').first()).toBeVisible();
    await expect(page.locator('input[type="email"]').first()).toBeVisible();
  });

  test('reset password page loads', async ({ page }) => {
    await page.goto('/reset-password');

    await expect(page.getByRole('heading').first()).toBeVisible();
  });
});
