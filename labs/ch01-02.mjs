import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { weakOverdue } from '../examples/overdue-predicate.mjs';

const fixture = JSON.parse(readFileSync(new URL(
  '../examples/ch01-overdue-cases.json', import.meta.url)));
for (const row of fixture.cases) {
  const actual = weakOverdue(row, new Date(fixture.now)) &&
    row.orgId === fixture.organization && row.status !== 'done' &&
    !row.archived;
  assert.equal(actual, row.expected, row.id);
  console.log(JSON.stringify({ fixture: row.id, expected: row.expected, actual }));
}
const trace = readFileSync(new URL(
  '../examples/ch02-runtime-trace.jsonl', import.meta.url), 'utf8')
  .trim().split('\n').map(line => JSON.parse(line));
assert.ok(trace.every((row, i) => row.kind === 'schematic' && row.step === i + 1));
assert.deepEqual(trace.map(row => row.state),
  ['pending', 'authorized', 'observed', 'complete']);
assert.equal(trace[1].decision, 'allowed');
assert.equal(trace[2].status, 'ok');
console.log('PASS deterministic schematic trace');
