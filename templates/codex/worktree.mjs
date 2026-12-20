import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
function git(...args) {
  const result = spawnSync('git', args, { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}
assert.equal(git('status', '--porcelain'), '', 'Use a clean teaching checkout');
const base = git('rev-parse', 'HEAD');
const args = ['exec', '--worktree', 'Inspect the task contract'];
console.log(JSON.stringify({ base, cwd: process.cwd(), args }));
if (process.argv.includes('--launch')) {
  // Explicit opt-in; native executable path avoids shell quoting.
  assert.ok(process.env.CODEX_EXECUTABLE, 'Set CODEX_EXECUTABLE to the CLI binary');
  const result = spawnSync(process.env.CODEX_EXECUTABLE, args,
    { stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
