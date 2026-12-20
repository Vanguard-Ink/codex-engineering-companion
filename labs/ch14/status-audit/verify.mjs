import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = new URL('../../../', import.meta.url);
const r = spawnSync(process.execPath, [
  fileURLToPath(new URL('scripts/run-ts.mjs', root)),
  fileURLToPath(new URL('labs/ch13-15/run-labs.ts', root)), 'status-audit'
], { stdio: 'inherit' });
if (r.error) throw r.error;
process.exitCode = r.status ?? 1;
