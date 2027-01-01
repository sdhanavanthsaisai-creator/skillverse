import { expect, test } from '@playwright/test';

const SOLUTION = `function createPlayerTag(name, level) {
  return "[LVL " + level + "] " + name.toUpperCase();
}`;

test.describe('Main student journey', () => {
  test('onboarding, dashboard, roadmap, mission and profile work together', async ({ page }) => {
    // Step 1: personal information
    await page.goto('/onboarding');
    await page.locator('#ob-name').fill('Asha Test');
    await page.getByRole('button', { name: /^Continue$/ }).click();

    // Step 2: college and academic year
    await page.locator('#ob-college').fill('State Tech');
    await page.locator('#ob-degree').fill('B.Tech CSE');
    await page.getByRole('button', { name: /2nd year/ }).click();
    await page.getByRole('button', { name: /^Continue$/ }).click();

    // Step 3: existing skills (optional, start fresh)
    await expect(page.getByRole('button', { name: /^Continue$/ })).toBeVisible();
    await page.getByRole('button', { name: /^Continue$/ }).click();

    // Step 4: career goal
    await page.getByRole('button', { name: /AI \/ ML Engineer/ }).click();
    await page.getByRole('button', { name: /^Continue$/ }).click();

    // Step 5: salary ambition
    await page.getByRole('button', { name: '12 LPA', exact: true }).click();
    await page.getByRole('button', { name: /^Continue$/ }).click();

    // Step 6: learning preferences (defaults are valid)
    await page.getByRole('button', { name: /Finish onboarding/i }).click();

    // Dashboard
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByText('Welcome back, Asha.')).toBeVisible();
    await expect(page.getByText('Current learning path')).toBeVisible();
    await expect(page.getByText('Recommended next mission')).toBeVisible();

    // Roadmap
    await page.goto('/roadmap');
    const main = page.locator('main');
    await expect(main).toContainText('AI / ML Engineer');
    await expect(main).toContainText(/Known|Next up|Locked/);

    // Coding mission: run starter code, then submit the solution
    await page.goto('/missions/js-beacon-basics');
    await expect(page.getByRole('heading', { level: 1, name: 'Light the Beacon' })).toBeVisible();

    await page.getByRole('button', { name: /^Run$/ }).click();
    await expect(page.getByText('Tests failing')).toBeVisible();

    const editor = page.locator('.monaco-editor').first();
    await expect(editor).toBeVisible();
    // Write through the Monaco model so auto-indent and auto-closing brackets cannot change the code.
    await page.waitForFunction(() => {
      const monaco = (window as unknown as { monaco?: typeof import('monaco-editor') }).monaco;
      return Boolean(monaco && monaco.editor.getModels().length > 0);
    });
    await page.evaluate((solution) => {
      const monaco = (window as unknown as { monaco: typeof import('monaco-editor') }).monaco;
      monaco.editor.getModels()[0]?.setValue(solution);
    }, SOLUTION);

    await page.getByRole('button', { name: /^Submit$/ }).click();
    await expect(page.getByText('All tests passed.')).toBeVisible();
    await expect(page.getByText('+120 XP earned.')).toBeVisible();
    await expect(page.getByText('Mission solved')).toBeVisible();

    // Profile shows the student and proven skill
    await page.goto('/profile');
    await expect(page.getByText("Asha Test's profile")).toBeVisible();
    await expect(page.locator('main')).toContainText('120');
  });

  test('onboarding blocks an empty name', async ({ page }) => {
    await page.goto('/onboarding');
    await page.getByRole('button', { name: /^Continue$/ }).click();
    await expect(page.locator('p[role="alert"]')).toContainText('Enter your full name');
  });
});
