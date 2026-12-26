const { expect } = require('@playwright/test');
class LoginPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Login Page' });
    this.username = page.locator('#username');
    this.password = page.locator('#password');
    this.submit = page.getByRole('button', { name: 'Login' });
    this.flash = page.locator('#flash');
    this.success = page.locator('.flash.success');
    this.error = page.locator('.flash.error');
    this.secureHeading = page.getByRole('heading', { name: 'Secure Area' });
    this.logout = page.getByRole('link', { name: 'Logout' });
  }
  async open() {
    const response = await this.page.goto('/login', { waitUntil: 'domcontentloaded' });
    expect(response?.ok(), 'Login HTTP response should be successful').toBeTruthy();
    await expect(this.heading).toBeVisible();
  }
  async login(username, password) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submit.click();
  }
  async verifySecure() {
    await expect(this.page).toHaveURL(/\/secure(?:\?.*)?$/);
    await expect(this.secureHeading).toBeVisible();
    await expect(this.logout).toBeVisible();
  }
  async verifyError(message) {
    await expect(this.page).toHaveURL(/\/login(?:\?.*)?$/);
    await expect(this.heading).toBeVisible();
    await expect(this.error).toContainText(message);
  }
}
module.exports = { LoginPage };
