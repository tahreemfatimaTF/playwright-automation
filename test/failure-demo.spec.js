const { test, expect } = require('@playwright/test');
// Separate, deliberate failing test. Never included in the normal regression.
test('DEMO Intentional assertion mismatch - evidence and AI triage', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Login Page' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Login Page' })).toHaveText('Wrong Login Page', { timeout: 1000 });
});
