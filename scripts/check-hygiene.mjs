import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
function git(...args) {
  const r = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}
const files = [...new Set(git('ls-files', '-z', '--cached', '--others',
  '--exclude-standard').split('\0').filter(Boolean))];
const forbidden = new RegExp('[\\u2013\\u2014\\u2018-\\u201f]'
  + '|F' + 'L-\\d+|Review' + ' candidate|LICENSE' + '-PENDING', 'i');
const junk = /(^|\/)(node_modules|dist|__pycache__|\.cache)(\/|$)|\.pyc$/i;
for (const file of files) {
  assert.doesNotMatch(file, junk);
  assert.doesNotMatch(file, forbidden);
  assert.doesNotMatch(readFileSync(new URL('../' + file, import.meta.url), 'utf8'), forbidden, file);
}
if (process.argv.includes('--clean'))
  assert.equal(git('status', '--porcelain'), '');
console.log('PASS tracked text and build hygiene: ' + files.length + ' files');
