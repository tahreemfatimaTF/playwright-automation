const { test, expect } = require('@playwright/test');

test('TC12 @smoke HTTP login endpoint smoke check', async ({ request }) => {
  const response = await request.get('/login');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/html');
  expect(await response.text()).toContain('Login Page');
});

test('TC13 HTTP unauthenticated secure route redirects to login', async ({ request }) => {
  const response = await request.get('/secure', { maxRedirects: 0 });
  expect([301, 302, 303, 307, 308]).toContain(response.status());
  expect(response.headers()['location']).toMatch(/\/login(?:\?.*)?$/);
});
