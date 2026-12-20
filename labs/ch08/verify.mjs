import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const tool = fileURLToPath(new URL('../../examples/ch08-tool.mjs', import.meta.url));
const server = fileURLToPath(new URL('../../templates/codex/mcp-server.mjs', import.meta.url));
const fixture = { operationId: 'task-1', status: 'open' };
function invoke(input, expected) {
  const r = spawnSync(process.execPath, [tool, input], { encoding: 'utf8' });
  assert.equal(r.status, expected, r.stderr);
  return JSON.parse(r.stdout);
}
const first = invoke(JSON.stringify(fixture), 0);
assert.deepEqual(first, invoke(JSON.stringify(fixture), 0));
assert.equal(invoke('{}', 2).error.code, 'INVALID_INPUT');
assert.equal(invoke('{', 2).error.code, 'INVALID_JSON');
const requests = [
  { method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {},
    clientInfo: { name: 'fixture', version: '2.0.0' } } },
  { method: 'notifications/initialized' },
  { method: 'tools/list' },
  { method: 'tools/call', params: { name: 'inspect_task', arguments: fixture } },
  { method: 'tools/call', params: { name: 'missing' } }
].map((r, i) => JSON.stringify({ jsonrpc: '2.0',
  ...(r.method.startsWith('notifications/') ? {} : { id: i + 1 }), ...r }));
const r = spawnSync(process.execPath, [server], {
  input: requests.join('\n') + '\n', encoding: 'utf8'
});
assert.equal(r.status, 0, r.stderr);
const responses = r.stdout.trim().split('\n').map(line => JSON.parse(line));
assert.equal(responses[0].result.protocolVersion, '2025-06-18');
assert.equal(responses[1].result.tools[0].name, 'inspect_task');
assert.deepEqual(JSON.parse(responses[2].result.content[0].text), first);
assert.equal(responses[3].error.code, -32602);

// Controlled OAuth simulation, with no real credentials or HTTP calls.
let token = { value: 'mock-secret', expires: 10, scope: 'read' };
let revoked = false;
let refreshes = 0;
let acceptedCalls = 0;
function access(now, scope) {
  if (token.expires <= now) {
    if (revoked) return { status: 401, action: 'reauthenticate' };
    token = { value: 'mock-refreshed', expires: now + 10, scope: 'read' };
    refreshes++;
  }
  if (scope !== token.scope) return { status: 403 };
  acceptedCalls++;
  return { status: 200 };
}
const trace = [access(1, 'read'), access(11, 'read'), access(12, 'write')];
revoked = true;
trace.push(access(30, 'read'));
assert.deepEqual(trace.map(x => x.status), [200, 200, 403, 401]);
assert.equal(trace[3].action, 'reauthenticate');
assert.equal(refreshes, 1);
assert.equal(acceptedCalls, 2);
assert.doesNotMatch(JSON.stringify(trace), /mock-secret|mock-refreshed/);
console.log(JSON.stringify({ kind: 'OAuth simulation', refreshes, acceptedCalls, trace }));
