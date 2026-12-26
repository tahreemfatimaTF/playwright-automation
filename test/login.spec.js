const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/login.page');
const { valid, invalid } = require('../fixtures/credentials');

test('TC01 @smoke Login with valid credentials', async ({ page }) => {
  const login = new LoginPage(page);
  await test.step('Open login page and verify form', () => login.open());
  await test.step('Submit valid credentials', () => login.login(valid.username, valid.password));
  await test.step('Verify secure URL, heading, logout and success message', async () => {
    await login.verifySecure();
    await expect(login.success).toContainText('You logged into a secure area!');
  });
});

for (const data of invalid) {
  test(data.id + ' Reject ' + data.name, async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login(data.username, data.password);
    await login.verifyError(data.message);
    await expect(login.logout).toHaveCount(0);
  });
}

test('TC08 Logout and verify session protection', async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await login.login(valid.username, valid.password);
  await login.verifySecure();
  await login.logout.click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(login.success).toContainText('You logged out of the secure area!');
  await page.goto('/secure', { waitUntil: 'domcontentloaded' });
  await login.verifyError('You must login to view the secure area!');
});

test('TC09 @smoke Reject direct access to secure area without login', async ({ page }) => {
  const login = new LoginPage(page);
  await page.goto('/secure', { waitUntil: 'domcontentloaded' });
  await login.verifyError('You must login to view the secure area!');
  await expect(login.logout).toHaveCount(0);
});
