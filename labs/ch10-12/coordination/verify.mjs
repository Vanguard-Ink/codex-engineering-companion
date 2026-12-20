import assert from 'node:assert/strict';
const ownership = { builder: ['api.ts'], mapper: ['ui.ts'], reviewer: [] };
assert.equal(new Set(Object.values(ownership).flat()).size, 2);
const oracle = (api, ui) => ui.includes(api.status) && api.status === 'done';
const api = { status: 'done' };
const mismatchedUI = ['open', 'complete'];
assert.equal(oracle(api, mismatchedUI), false);
const reconciledUI = ['open', 'done'];
assert.equal(oracle(api, reconciledUI), true);
console.log(JSON.stringify({ ownership, mismatch: 'rejected',
  reconciliation: 'accepted', mergeOrder: ['api.ts', 'ui.ts', 'oracle'] }));
