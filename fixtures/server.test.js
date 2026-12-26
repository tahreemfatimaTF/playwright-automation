const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createServer } = require('./server');
const { valid, invalid } = require('./credentials');
test('Fixture HTTP, credential and session contracts', async () => {
  const server = createServer().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port;
  const request = (path, init = {}) => fetch(url + path, { redirect: 'manual', ...init });
  const form = (username, password) => ({ method: 'POST', body: new URLSearchParams({ username, password }) });
  const cookies = response => response.headers.getSetCookie().map(s => s.split(';')[0]).join('; ');
  try {
    for (const path of ['/login', '/dynamic_controls', '/checkboxes']) assert.equal((await request(path)).status, 200);
    assert.equal((await request('/secure')).headers.get('location'), '/login');
    for (const data of invalid) {
      const response = await request('/authenticate', form(data.username, data.password));
      assert.equal(response.headers.get('location'), '/login');
      assert.match(await (await request('/login', { headers: { cookie: cookies(response) } })).text(), new RegExp(data.message));
    }
    const auth = await request('/authenticate', form(valid.username, valid.password));
    assert.equal(auth.headers.get('location'), '/secure');
    const session = cookies(auth);
    const secure = await request('/secure', { headers: { cookie: session } });
    assert.equal(secure.status, 200);
    assert.match(await secure.text(), /You logged into a secure area!/);
    const logout = await request('/logout', { headers: { cookie: session } });
    assert.equal(logout.headers.get('location'), '/login');
    assert.equal((await request('/secure', { headers: { cookie: session } })).headers.get('location'), '/login');
  } finally { await new Promise(resolve => server.close(resolve)); }
});
