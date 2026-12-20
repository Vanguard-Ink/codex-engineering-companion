import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
const parent = process.env.COMPANION_TEMP_DIR || tmpdir();
mkdirSync(parent, { recursive: true });
const dir = mkdtempSync(join(parent, 'worktree-lab-'));
const main = join(dir, 'main checkout');
const work = join(dir, 'candidate worktree');
function git(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
}
try {
  mkdirSync(main);
  git(main, 'init', '-b', 'main');
  git(main, 'config', 'core.autocrlf', 'false');
  git(main, 'config', 'user.name', 'Teaching Fixture');
  git(main, 'config', 'user.email', 'fixture@example.test');
  writeFileSync(join(main, 'contract.txt'), 'accepted\n');
  git(main, 'add', 'contract.txt');
  git(main, 'commit', '-m', 'checkpoint');
  const baseline = git(main, 'rev-parse', 'HEAD');
  const helper = spawnSync(process.execPath, [fileURLToPath(new URL(
    '../../templates/codex/worktree.mjs', import.meta.url))],
    { cwd: main, encoding: 'utf8' });
  assert.equal(helper.status, 0, helper.stderr);
  const plan = JSON.parse(helper.stdout);
  assert.equal(plan.base, baseline);
  assert.ok(plan.args.includes('--worktree'));
  git(main, 'worktree', 'add', '-b', 'candidate', work, baseline);
  writeFileSync(join(work, 'contract.txt'), 'broken\n');
  assert.notEqual(readFileSync(join(work, 'contract.txt'), 'utf8'), 'accepted\n');
  assert.equal(readFileSync(join(main, 'contract.txt'), 'utf8'), 'accepted\n');
  git(work, 'restore', '--', 'contract.txt');
  assert.equal(readFileSync(join(work, 'contract.txt'), 'utf8'), 'accepted\n');
  assert.equal(git(main, 'rev-parse', 'HEAD'), baseline);
  assert.equal(git(main, 'status', '--porcelain'), '');
  git(main, 'worktree', 'remove', work);
  console.log(JSON.stringify({ baseline, expected: 'accepted', actual: 'accepted',
    cleanup: 'removed', kind: 'plain Git fixture' }));
} finally {
  rmSync(dir, { recursive: true, force: true });
}
