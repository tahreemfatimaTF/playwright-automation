const { test, expect } = require('@playwright/test');
const { ControlsPage } = require('../pages/controls.page');

test('TC02 @smoke Add and remove a dynamic checkbox', async ({ page }) => {
  const controls = new ControlsPage(page);
  await controls.open();
  await expect(controls.checkbox).toBeVisible();
  await test.step('Remove checkbox and verify completion', async () => {
    await controls.remove.click();
    await expect(controls.checkbox).not.toBeVisible();
    await expect(controls.loading).not.toBeVisible();
    await expect(controls.message).toContainText("It's gone!");
  });
  await test.step('Add checkbox and verify completion', async () => {
    await controls.add.click();
    await expect(controls.checkbox).toBeVisible();
    await expect(controls.loading).not.toBeVisible();
    await expect(controls.message).toContainText("It's back!");
  });
});

test('TC10 Enable and disable a dynamic input', async ({ page }) => {
  const controls = new ControlsPage(page);
  await controls.open();
  await expect(controls.input).toBeDisabled();
  await controls.enable.click();
  await expect(controls.input).toBeEnabled();
  await controls.input.fill('Playwright QA');
  await expect(controls.input).toHaveValue('Playwright QA');
  await controls.disable.click();
  await expect(controls.input).toBeDisabled();
});
