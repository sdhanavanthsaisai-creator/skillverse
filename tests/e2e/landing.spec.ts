import { expect, test } from '@playwright/test';

test.describe('Landing page', () => {
  test('shows the hero, navigation, CTAs and sections', async ({ page }) => {
    await page.goto('/');

    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toContainText('Stop watching courses.');
    await expect(heading).toContainText('Start playing your way to your career.');

    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    for (const label of ['Home', 'How it works', 'Explore skills', 'About']) {
      await expect(nav.getByRole('link', { name: label })).toBeVisible();
    }
    await expect(
      nav
        .getByRole('link', { name: 'Sign in' })
        .or(page.getByRole('link', { name: 'Sign in' }))
        .first(),
    ).toBeVisible();

    const start = page.getByRole('link', { name: /Start Your Adventure/i }).first();
    await expect(start).toHaveAttribute('href', '/signup');
    const explore = page.getByRole('link', { name: /Explore Worlds/i }).first();
    await expect(explore).toHaveAttribute('href', '/world');

    for (const id of ['features', 'how-it-works', 'skills', 'about']) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }

    await expect(page.getByRole('contentinfo')).toContainText('SkillVerse');
  });
});
