import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, cpSync, symlinkSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const source = join(root, 'experiments/candidate');
const oracle = join(root, 'verification/acceptance.ts');
const digest = () => createHash('sha256').update(readFileSync(oracle)).digest('hex');
const before = digest();
const parent = join(root, 'experiments', '..', 'artifacts');
mkdirSync(parent, { recursive: true });
const temporary = mkdtempSync(join(parent, 'mutation-'));
try {
  // Place the copied app at the same depth as the original, and share
  // read-only dependency inputs. Its database adapter is root-relative.
  const candidate = temporary;
  cpSync(join(source, 'src'), join(candidate, 'src'), { recursive: true });
  writeFileSync(join(candidate, 'package.json'), '{"type":"module"}');
  symlinkSync(join(source, 'node_modules'), join(candidate, 'node_modules'), 'junction');
  const app = join(candidate, 'src/app.ts');
  const original = readFileSync(app, 'utf8');
  const mutations = [
    ["AND p.archived=0", "", "overdue selection excludes completed, null, equal, future and archived"],
    ["if(overdue!==undefined && overdue!=='true' && overdue!=='false')", "if(false)", "invalid boolean rejected"]
  ];
  for (const [old, replacement, expected] of mutations) {
    assert.ok(original.includes(old));
    writeFileSync(app, original.replace(old, replacement));
    const report = join(temporary, 'result.json');
    const r = spawnSync(process.execPath, [
      '--import', pathToFileURL(join(root, 'scripts/register-typescript.mjs')).href, oracle, candidate, report
    ], { encoding: 'utf8' });
    assert.equal(r.status, 1, r.stderr);
    const result = JSON.parse(readFileSync(report, 'utf8'));
    assert.deepEqual(result.checks.filter(x => !x.pass).map(x => x.name), [expected]);
    assert.ok(result.checks.every(x => !x.error));
    console.log(JSON.stringify({ mutation: old, expectedFailure: expected, actual: 'rejected' }));
  }
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
assert.equal(digest(), before);
