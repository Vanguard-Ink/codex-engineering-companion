import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import TOML from '@iarna/toml';
import Ajv from 'ajv';
import { parse } from 'yaml';
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const git = spawnSync('git', ['ls-files', '-z', '--cached', '--others',
  '--exclude-standard'], { cwd: fileURLToPath(root), encoding: 'utf8' });
assert.equal(git.status, 0, git.stderr);
for (const path of new Set(git.stdout.split('\0').filter(Boolean))) {
  if (path.endsWith('.json')) JSON.parse(read(path));
  if (path.endsWith('.jsonl')) read(path).trim().split('\n').forEach(line => JSON.parse(line));
  if (path.endsWith('.toml')) TOML.parse(read(path));
  if (/\.ya?ml$/.test(path)) parse(read(path));
}
const pinned = new Ajv({ strict: false, validateFormats: false, allErrors: true })
  .compile(JSON.parse(read('resources/codex-0.179-config-subset.schema.json')));
for (const file of ['config.toml', 'config.astra.toml', 'agents.toml', 'mcp.toml']) {
  const parsed = TOML.parse(read('templates/codex/' + file));
  assert.ok(pinned(parsed), JSON.stringify(pinned.errors));
}
const hookConfig = JSON.parse(read('templates/codex/hooks.json'));
assert.ok(pinned({ hooks: hookConfig.hooks }), JSON.stringify(pinned.errors));
const config = TOML.parse(read('templates/codex/config.toml'));
assert.equal(config.model, 'gpt-6.2-sol');
assert.equal(TOML.parse(read('templates/codex/config.astra.toml')).model, 'gpt-6.3-astra');
assert.equal(config.agents.enabled, true);
assert.equal(config.sandbox_mode, 'workspace-write');
assert.equal(config.approval_policy, 'on-request');
const mcp = TOML.parse(read('templates/codex/mcp.toml')).mcp_servers;
assert.equal(mcp.offline.command, 'node');
assert.ok(existsSync(new URL(mcp.offline.args[0], root)));
assert.equal(mcp.openaiDeveloperDocs.enabled, false);
assert.equal(mcp.controlledOAuth.enabled, false);
assert.deepEqual(mcp.controlledOAuth.scopes, ['read']);
const map = read('resources/chapter-map.md');
const pkg = JSON.parse(read('package.json'));
for (const row of map.split('\n').filter(line => /^\| (\d{2}|[ABC]) \|/.test(line))) {
  const cells = row.split('|').map(cell => cell.trim());
  for (const value of [cells[2], cells[3]].flatMap(cell => cell.split(';').map(x => x.trim()))) {
    for (const path of value.split(/ through /)) {
      if (path) assert.ok(existsSync(new URL(path, root)), path);
    }
  }
  for (const match of cells[4].matchAll(/npm run ([a-zA-Z0-9-]+(?::[a-zA-Z0-9-]+)?)/g))
    assert.ok(pkg.scripts[match[1]], match[1]);
}
assert.equal(map.split('\n').filter(line => /^\| \d{2} \|/.test(line)).length, 14);
assert.equal(map.split('\n').filter(line => /^\| [ABC] \|/.test(line)).length, 3);
const ci = parse(read('.github/workflows/ci.yml'));
assert.deepEqual(ci.jobs.verify.strategy.matrix.node, [20, 22, 24]);
assert.ok(ci.jobs.verify.strategy.matrix.os.includes('windows-latest'));
assert.ok(ci.jobs.verify.strategy.matrix.os.includes('ubuntu-latest'));
console.log('PASS JSON, JSONL, TOML, YAML and chapter mapping');
