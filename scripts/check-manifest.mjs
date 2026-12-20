import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root));
const manifestPath = 'resources/edition-manifest.json';
const manifest = JSON.parse(read(manifestPath));
assert.equal(manifest.version, '2.0.0');
assert.equal(manifest.release_tag, 'v2.0');
const tracked = spawnSync('git', ['ls-files', '-z', '--cached', '--others',
  '--exclude-standard'], { cwd: fileURLToPath(root), encoding: 'utf8' });
assert.equal(tracked.status, 0, tracked.stderr);
const files = [...new Set(tracked.stdout.split('\0').filter(Boolean))]
  .filter(path => path !== manifestPath).sort();
assert.deepEqual(Object.keys(manifest.source_files).sort(), files);
for (const [path, hash] of Object.entries(manifest.source_files))
  assert.equal(createHash('sha256').update(read(path)).digest('hex'), hash, path);
const baseline = JSON.parse(read('experiments/baseline/receipt.json'));
assert.equal(manifest.source_files['verification/acceptance.ts'], baseline.evaluator_sha256);
console.log('PASS edition source manifest: ' + files.length + ' files');
