const { expect } = require('@playwright/test');
class ControlsPage {
  constructor(page) {
    this.page = page;
    this.checkbox = page.locator('#checkbox');
    this.remove = page.getByRole('button', { name: 'Remove', exact: true });
    this.add = page.getByRole('button', { name: 'Add', exact: true });
    this.message = page.locator('#checkbox-example #message');
    this.loading = page.locator('#checkbox-example #loading');
    this.input = page.locator('#input-example input');
    this.enable = page.getByRole('button', { name: 'Enable', exact: true });
    this.disable = page.getByRole('button', { name: 'Disable', exact: true });
  }
  async open() {
    await this.page.goto('/dynamic_controls', { waitUntil: 'domcontentloaded' });
    await expect(this.page.getByRole('heading', { name: 'Dynamic Controls' })).toBeVisible();
  }
}
module.exports = { ControlsPage };
