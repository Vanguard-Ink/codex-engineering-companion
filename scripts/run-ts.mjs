import { spawnSync } from 'node:child_process';
const loader = new URL('./register-typescript.mjs', import.meta.url).href;
const result = spawnSync(process.execPath,
  ['--import', loader, ...process.argv.slice(2)], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
