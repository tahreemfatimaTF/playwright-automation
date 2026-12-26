// Select a free local port so older report servers do not block this report.
const net = require('node:net');
const { spawnSync } = require('node:child_process');
const failure = process.argv.includes('--failure');
const probe = net.createServer();
probe.on('error', error => { console.error(error.message); process.exitCode = 1; });
probe.listen(0, '127.0.0.1', () => {
  const port = probe.address().port;
  probe.close(() => {
    const result = spawnSync(process.execPath, [require.resolve('@playwright/test/cli'), 'show-report',
      failure ? 'failure-report' : 'playwright-report', '--host', '127.0.0.1', '--port', String(port)], { stdio: 'inherit' });
    if (result.error) console.error(result.error.message);
    process.exitCode = result.status ?? 1;
  });
});
