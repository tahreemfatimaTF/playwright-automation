// Actual small supervised ML model: multinomial Naive Bayes with Laplace smoothing.
// Trained at startup on synthetic QA failure examples, not a remote LLM.
// Outputs are hypotheses, not guaranteed root causes.
const examples = {
  'Assertion mismatch': [
    'expect toHaveText expected Login Page received Wrong Login Page text mismatch',
    'expect toHaveText expected value received actual value different heading',
    'assertion expected substring received different text',
    'expect toHaveURL expected path received another path',
    'expect toBeChecked expected true received false checkbox state',
    'expect toHaveCount expected 2 received 3 count mismatch',
    'expect toHaveValue expected actual different value'
  ],
  'Missing or ambiguous locator': [
    'locator element(s) not found waiting for locator toBeVisible',
    'strict mode violation locator resolved to multiple elements',
    'element not found locator selector missing DOM',
    'expect toContainText error element(s) not found locator flash',
    'locator resolved to 0 elements no matching selector',
    'waiting for locator button no element visible'
  ],
  'Timeout or synchronization': [
    'test timeout exceeded waiting for page load',
    'timeout exceeded waiting for action to finish',
    'waiting for element to be stable timeout exceeded',
    'locator click action timeout element not enabled',
    'page goto waiting until load timeout exceeded',
    'waiting for animation loading indicator timeout exceeded'
  ],
  'Network or HTTP': [
    'page goto net ERR_CONNECTION_RESET connection reset',
    'net ERR_NAME_NOT_RESOLVED DNS resolution failed',
    'net ERR_CONNECTION_REFUSED server unreachable',
    'HTTP response status 503 service unavailable',
    'net ERR_TIMED_OUT network request failed',
    'HTTP 502 bad gateway server response'
  ],
  'Browser or infrastructure': [
    'browserType launch executable does not exist install browsers',
    'browser launch missing executable chromium',
    'target page context or browser has been closed',
    'EADDRINUSE address already in use server port',
    'browser crashed process exited unexpectedly',
    'permission denied failed to launch browser'
  ]
};
const actions = {
  'Assertion mismatch': 'Compare expected vs actual values in the report. Confirm the product requirement before changing an assertion.',
  'Missing or ambiguous locator': 'Inspect the page snapshot or video. Confirm that the expected page loaded and that the locator uniquely matches the DOM.',
  'Timeout or synchronization': 'Check slow operations, loading states, navigation and the trace. Prefer waiting for the correct state over arbitrary sleeps.',
  'Network or HTTP': 'Inspect response status, network errors and redirects. Retry against the controlled fixture to isolate external dependencies.',
  'Browser or infrastructure': 'Check browser installation, server port and runtime configuration. Reproduce in a clean local environment.',
  'Needs investigation': 'Review the error, trace and video; there is insufficient model evidence for a supported category.'
};
function tokens(value) {
  return (String(value).toLowerCase().match(/[a-z][a-z0-9_]+/g) || []).filter(t => t.length > 1);
}
function train(data) {
  const vocabulary = new Set();
  const classes = Object.entries(data).map(([label, rows]) => {
    const counts = new Map(); let total = 0;
    for (const row of rows) for (const word of tokens(row)) {
      vocabulary.add(word); counts.set(word, (counts.get(word) || 0) + 1); total++;
    }
    return { label, counts, total, rows: rows.length };
  });
  return { vocabulary, classes };
}
const model = train(examples);
function classify(error) {
  const input = tokens(error).filter(w => model.vocabulary.has(w));
  if (new Set(input).size < 3) return { category: 'Needs investigation', score: null, recommendation: actions['Needs investigation'], keywords: [...new Set(input)] };
  const totalRows = model.classes.reduce((sum, c) => sum + c.rows, 0);
  const scored = model.classes.map(c => ({
    label: c.label,
    log: Math.log(c.rows / totalRows) + input.reduce((sum, w) => sum + Math.log(((c.counts.get(w) || 0) + 1) / (c.total + model.vocabulary.size)), 0)
  })).sort((a, b) => b.log - a.log);
  const normalizer = scored.reduce((sum, c) => sum + Math.exp(c.log - scored[0].log), 0);
  const score = 1 / normalizer;
  const category = score < 0.55 ? 'Needs investigation' : scored[0].label;
  const chosen = model.classes.find(c => c.label === scored[0].label);
  return { category, score: Math.round(score * 100), recommendation: actions[category],
    keywords: [...new Set(input)].filter(w => chosen.counts.has(w)).slice(0, 8) };
}
module.exports = { classify, train, examples };
