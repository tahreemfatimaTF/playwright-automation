// Portable npm command runner (Windows/macOS/Linux).
const { spawnSync } = require('node:child_process');
const args = process.argv.slice(2);
const live = args.includes('--live');
const failure = args.includes('--failure');
const result = spawnSync(process.execPath, [
  require.resolve('@playwright/test/cli'), 'test',
  ...args.filter(arg => !['--live', '--failure'].includes(arg))
], { stdio: 'inherit', env: { ...process.env, QA_TARGET: live ? 'live' : 'local', QA_FAILURE_DEMO: failure ? '1' : '0' } });
if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
