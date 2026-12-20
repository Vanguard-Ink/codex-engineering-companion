import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const skill = new URL('../../templates/skills/context-audit/', import.meta.url);
const source = readFileSync(new URL('SKILL.md', skill), 'utf8');
assert.match(source, /^---\nname: context-audit\ndescription: .+\n---/);
assert.ok(existsSync(new URL('references/source-map.md', skill)));
assert.match(source, /npm run ch05/);
for (const file of ['northstar/src/db.ts', 'northstar/src/app.ts',
  'northstar/test/baseline.test.ts'])
  assert.ok(existsSync(new URL('../../' + file, import.meta.url)));
console.log('PASS packaged skill and source links');
