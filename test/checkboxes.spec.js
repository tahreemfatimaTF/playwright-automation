const { test, expect } = require('@playwright/test');

test('TC03 @smoke Checkbox state toggle and verification', async ({ page }) => {
  await page.goto('/checkboxes', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Checkboxes' })).toBeVisible();
  const checkboxes = page.getByRole('checkbox');
  await expect(checkboxes).toHaveCount(2);
  const first = checkboxes.nth(0);
  const second = checkboxes.nth(1);
  await expect(first).not.toBeChecked();
  await expect(second).toBeChecked();
  await first.check();
  await expect(first).toBeChecked();
  await second.uncheck();
  await expect(second).not.toBeChecked();
  await first.uncheck();
  await expect(first).not.toBeChecked();
});

test('TC11 Verify checkbox independence', async ({ page }) => {
  await page.goto('/checkboxes', { waitUntil: 'domcontentloaded' });
  const checkboxes = page.getByRole('checkbox');
  await expect(checkboxes).toHaveCount(2);
  const first = checkboxes.nth(0);
  const second = checkboxes.nth(1);
  await first.check();
  await expect(second).toBeChecked();
  await second.uncheck();
  await expect(first).toBeChecked();
  await first.uncheck();
  await expect(second).not.toBeChecked();
});
