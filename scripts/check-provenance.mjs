import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root));
const digest = data => createHash('sha256').update(data).digest('hex');
const provenance = JSON.parse(read('evidence/historical/provenance.json'));
for (const [name, hash] of Object.entries(provenance.included_records))
  assert.equal(digest(read('evidence/historical/' + name)), hash);
const receipt = JSON.parse(read('experiments/baseline/receipt.json'));
function original(path) {
  const result = spawnSync('git', ['show', receipt.commit + ':' + path],
    { cwd: fileURLToPath(root), maxBuffer: 16*1024*1024 });
  assert.equal(result.status, 0, String(result.stderr));
  return result.stdout;
}
for (const [path, hash] of Object.entries(receipt.historical_record_sha256))
  assert.equal(digest(original(path)), hash, path);
assert.equal(digest(original('evidence/historical/final-message.txt')),
  provenance.original_final_message_sha256);
assert.equal(digest(read('verification/acceptance.ts')), receipt.evaluator_sha256);
for (const app of ['northstar', 'experiments/candidate']) {
  for (const name of ['app.ts', 'db.ts', 'main.tsx', 'server.ts', 'style.css']) {
    const path = app + '/src/' + name;
    const source = original(path);
    if (name === 'db.ts') {
      const relative = app === 'northstar' ? '../../' : '../../../';
      const repaired = source.toString('utf8').replace("from 'node:sqlite'",
        "from '" + relative + "runtime/sqlite.mjs'");
      assert.equal(read(path).toString('utf8'), repaired, path);
    } else assert.deepEqual(read(path), source, path);
  }
}
const record = JSON.parse(read('evidence/historical/result.json'));
assert.equal(record.trialCount, 1);
assert.equal(record.elapsedSeconds, 254.813);
assert.equal(record.dollarCost, null);
console.log('PASS immutable historical digests, app source and frozen oracle');
