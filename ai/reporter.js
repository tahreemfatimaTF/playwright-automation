const fs = require('node:fs');
const path = require('node:path');
const { classify } = require('./model');
function escape(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])); }
class Reporter {
  constructor(options = {}) {
    this.outputDir = options.outputDir || 'ai-report';
    this.target = options.target || 'Unknown';
    this.results = new Map();
  }
  onTestEnd(test, result) {
    const row = this.results.get(test.id) || { title: test.title, attempts: [] };
    const failed = result.status === 'failed' || result.status === 'timedOut' || result.status === 'interrupted';
    // Classify locally; never send payloads, credentials or artifacts to an external AI.
    const message = (result.errors || []).map(error => error.message || error.value || '').join('\n').replace(/\x1b\[[0-9;]*m/g, '');
    const diagnostic = failed ? classify(message || result.status) : null;
    row.attempts.push({ status: result.status, retry: result.retry, durationMs: result.duration,
      diagnostic, evidence: result.attachments.map(a => a.name) });
    row.finalStatus = result.status;
    this.results.set(test.id, row);
  }
  onEnd(result) {
    const rows = [...this.results.values()].sort((a,b) => a.title.localeCompare(b.title));
    const attempts = rows.flatMap(row => row.attempts.map(a => ({ title: row.title, ...a })));
    const failures = attempts.filter(a => a.diagnostic);
    const summary = { target: this.target, runStatus: result.status, model: 'Multinomial Naive Bayes', generatedAt: new Date().toISOString(),
      total: rows.length, passed: rows.filter(x => x.finalStatus === 'passed').length,
      failed: rows.filter(x => ['failed','timedOut','interrupted'].includes(x.finalStatus)).length,
      skipped: rows.filter(x => x.finalStatus === 'skipped').length,
      recoveredOnRetry: rows.filter(x => x.finalStatus === 'passed' && x.attempts.some(a => a.diagnostic)).length, rows };
    fs.mkdirSync(this.outputDir, { recursive: true });
    fs.writeFileSync(path.join(this.outputDir, 'triage.json'), JSON.stringify(summary, null, 2));
    const cards = failures.map(a => `<article><h2>${escape(a.title)}</h2><p><span class="bad">${escape(a.status)}</span> · Attempt ${a.retry+1} · ${(a.durationMs/1000).toFixed(1)}s</p><h3>${escape(a.diagnostic.category)}</h3><p>Model score: ${a.diagnostic.score == null ? 'Insufficient evidence' : a.diagnostic.score+'% (not calibrated probability)'}</p><p>Matched terms: ${escape(a.diagnostic.keywords.join(', ') || 'none')}</p><p><strong>Suggested investigation:</strong> ${escape(a.diagnostic.recommendation)}</p><p>Attachments: ${escape(a.evidence.join(', ') || 'None; check Playwright report')}</p></article>`).join('');
    const table = rows.map(row => `<tr><td>${escape(row.title)}</td><td>${escape(row.finalStatus)}</td><td>${row.attempts.length}</td></tr>`).join('');
    fs.writeFileSync(path.join(this.outputDir, 'index.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>AI QA Triage Report</title><style>body{font:16px system-ui,sans-serif;background:#eef4f5;color:#153647;margin:0}header{background:#153647;color:white;padding:28px 5%}main{max-width:980px;margin:24px auto;padding:0 18px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:12px}section,article,.metric{background:white;padding:18px;border:1px solid #d7e4e6;border-radius:10px;margin-bottom:14px}.metric strong{font-size:28px;display:block}.bad{color:#a52929;font-weight:bold}h1,h2,h3{margin-top:0}h3{color:#08766c}table{border-collapse:collapse;width:100%;text-align:left}td,th{padding:9px;border-bottom:1px solid #ddd}small{color:#536c75}</style><header><h1>AI-powered QA failure triage</h1><p>${escape(this.target)} · ${escape(result.status.toUpperCase())}</p></header><main><div class="grid"><div class="metric">Total<strong>${summary.total}</strong></div><div class="metric">Passed<strong>${summary.passed}</strong></div><div class="metric">Failed<strong>${summary.failed}</strong></div><div class="metric">Recovered on retry<strong>${summary.recoveredOnRetry}</strong></div></div><section><h2>Failure analysis</h2><p>Local supervised Naive Bayes classifier trained on synthetic QA errors. Categories are hypotheses, not verified root causes. No data sent to external services.</p></section>${cards || '<section><h2>No failed attempts</h2><p>All completed tests produced no failure to classify.</p></section>'}<section><h2>Test results</h2><table><tr><th>Scenario</th><th>Final status</th><th>Attempts</th></tr>${table}</table></section><small>Generated ${escape(summary.generatedAt)}. Open the separate Playwright HTML report for traces, screenshot and video.</small></main></html>`);
    console.log('AI triage report: ' + path.join(this.outputDir, 'index.html'));
  }
}
module.exports = Reporter;
