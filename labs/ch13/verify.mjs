import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const offline = read('.github/workflows/ci.yml');
const trusted = read('templates/codex/ci-trust.yml');
const workflow = parse(offline);
assert.deepEqual(workflow.jobs.verify.strategy.matrix.os, ['ubuntu-latest', 'windows-latest']);
assert.doesNotMatch(offline, /secrets\.|codex exec|pull_request_target/);
assert.match(trusted, /workflow_dispatch/);
assert.match(trusted, /--trust/);
const inspection = parse(trusted).jobs.inspect.steps.find(step => step.name === 'Inspect approved checkout');
assert.deepEqual(inspection.env, { CODEX_API_KEY: '${{ secrets.OPENAI_API_KEY }}' });
assert.doesNotMatch(trusted, /pull_request_target|dangerously-bypass/);
function authorization({ reviewed, trusted, manual, credential }) {
  return Boolean(reviewed && trusted && manual && credential);
}
assert.equal(authorization({ reviewed: false, trusted: true, manual: true, credential: true }), false);
assert.equal(authorization({ reviewed: true, trusted: true, manual: false, credential: true }), false);
assert.equal(authorization({ reviewed: true, trusted: true, manual: true, credential: true }), true);
console.log('PASS policy fixtures and offline/optional CI boundary');
