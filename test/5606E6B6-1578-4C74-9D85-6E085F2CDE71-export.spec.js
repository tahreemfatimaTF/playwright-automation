import { test, expect } from '@playwright/test';

/**
 * Playwright Task — The Internet (Herokuapp)
 * Target: https://the-internet.herokuapp.com
 *
 * Test 1: Login with valid credentials
 * Test 2: Add and remove a dynamic element
 * Test 3: Check a checkbox and verify its state
 */

// ─────────────────────────────────────────────────────────────────
// TEST 1: Login with valid credentials
// ─────────────────────────────────────────────────────────────────
test('TC01 - Login with valid credentials', async ({ page }) => {
  // Navigate to the login page
  await page.goto('/login');

  // Verify the login form is visible
  await expect(page.locator('h2')).toHaveText('Login Page');

  // Fill in valid credentials (publicly documented for this demo site)
  await page.fill('#username', 'tomsmith');
  await page.fill('#password', 'SuperSecretPassword!');

  // Click the login button
  await page.click('button[type="submit"]');

  // Assert we land on the secure area
  await expect(page).toHaveURL('/secure');
  await expect(page.locator('.flash.success')).toContainText('You logged into a secure area!');

  // Verify the logout button is present
  await expect(page.locator('a[href="/logout"]')).toBeVisible();
});

// ─────────────────────────────────────────────────────────────────
// TEST 2: Add and remove a dynamic element
// ─────────────────────────────────────────────────────────────────
test('TC02 - Add and remove a dynamic list element', async ({ page }) => {
  // Navigate to the dynamic controls page
  await page.goto('/dynamic_controls');

  await expect(page.locator('h4', { hasText: 'Dynamic Controls' }))
  .toHaveText('Dynamic Controls');
  // Grab the checkbox that exists inside the "example" div
  const checkbox = page.locator('#checkbox');
  await expect(checkbox).toBeVisible();

  // Click "Remove" button and wait for the checkbox to disappear
  await page.click('#checkbox-example button');
  await expect(checkbox).not.toBeVisible({ timeout: 10000 });

  // Confirm the loading indicator is gone
  await expect(page.locator('#loading')).not.toBeVisible();

  // Click "Add" button and wait for the checkbox to return
  await page.click('#checkbox-example button');
  await expect(checkbox).toBeVisible({ timeout: 10000 });

  // Confirm success message appears
  await expect(page.locator('#message')).toContainText("It's back!");
});

// ─────────────────────────────────────────────────────────────────
// TEST 3: Interact with checkboxes and verify state
// ─────────────────────────────────────────────────────────────────
test('TC03 - Checkbox state toggle and verification', async ({ page }) => {
  // Navigate to the checkboxes page
  await page.goto('/checkboxes');

  await expect(page.locator('h3')).toHaveText('Checkboxes');

  const checkboxes = page.locator('input[type="checkbox"]');
  await expect(checkboxes).toHaveCount(2);

  const checkbox1 = checkboxes.nth(0); // unchecked by default
  const checkbox2 = checkboxes.nth(1); // checked by default

  // Verify initial states
  await expect(checkbox1).not.toBeChecked();
  await expect(checkbox2).toBeChecked();

  // Check checkbox 1
  await checkbox1.check();
  await expect(checkbox1).toBeChecked();

  // Uncheck checkbox 2
  await checkbox2.uncheck();
  await expect(checkbox2).not.toBeChecked();

  // Toggle checkbox 1 back off and verify
  await checkbox1.uncheck();
  await expect(checkbox1).not.toBeChecked();
});
