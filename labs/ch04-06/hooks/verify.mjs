import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = new URL('../../../', import.meta.url);
const config = JSON.parse(readFileSync(new URL('templates/codex/hooks.json', root)));
const script = fileURLToPath(new URL('templates/codex/hooks/check.mjs', root));
const payload = { session_id: 'fixture', cwd: fileURLToPath(root),
  tool_name: 'Bash', tool_input: { command: 'git status --short' } };
function run(event, fields = {}, input) {
  const result = spawnSync(process.execPath, [script, event], {
    input: input ?? JSON.stringify({ ...payload, hook_event_name: event, ...fields }),
    encoding: 'utf8'
  });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}
for (const event of ['PreToolUse', 'PermissionRequest', 'PostToolUse',
  'SessionStart', 'SubagentStart', 'SubagentStop', 'Stop']) {
  assert.ok(config.hooks[event]?.length);
  assert.equal(config.hooks[event][0].hooks[0].type, 'command');
  assert.ok(run(event));
}
assert.deepEqual(run('PreToolUse'), {});
for (const input of ['', '{', '{}'])
  assert.equal(run('PreToolUse', {}, input).hookSpecificOutput.permissionDecision, 'deny');
assert.equal(run('PreToolUse', { tool_input: { command: 'git push' } })
  .hookSpecificOutput.permissionDecision, 'deny');
assert.equal(run('PermissionRequest').hookSpecificOutput.decision.behavior, 'deny');
assert.equal(run('PermissionRequest', {}, '{').hookSpecificOutput.decision.behavior, 'deny');
assert.match(run('PostToolUse', { tool_response: { exit_code: 1 } }).systemMessage, /Review/);
assert.deepEqual(run('PostToolUse', { tool_response: { exit_code: 0 } }), {});
assert.equal(config.hooks.PostToolUse[0].hooks[0].async, true);
for (const event of ['Stop', 'SubagentStop'])
  assert.match(run(event).systemMessage, /task contract/);
console.log('PASS hook fixture decisions, invalid input and async configuration');
