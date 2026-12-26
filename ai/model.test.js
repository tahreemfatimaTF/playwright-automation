const { test } = require('node:test');
const assert = require('node:assert/strict');
const { classify } = require('./model');
const samples = [
  ['expect heading expected Dashboard received Home; values mismatch', 'Assertion mismatch'],
  ['strict mode violation locator resolved to multiple elements matching selector', 'Missing or ambiguous locator'],
  ['test timeout exceeded waiting for action and loading indicator', 'Timeout or synchronization'],
  ['page.goto net ERR_CONNECTION_REFUSED server unreachable', 'Network or HTTP'],
  ['browserType.launch executable does not exist install chromium browsers', 'Browser or infrastructure'],
  ['xyz qqq', 'Needs investigation']
];
for (const [message, label] of samples) test('Model predicts ' + label, () => {
  assert.equal(classify(message).category, label);
});
