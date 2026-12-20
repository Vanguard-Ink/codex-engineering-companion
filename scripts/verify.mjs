import { spawnSync } from 'node:child_process';
import { resolve, relative, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import Ajv2020 from 'ajv/dist/2020.js';
const root = fileURLToPath(new URL('../', import.meta.url));
const mode = process.argv[2] ?? 'all';
const chapters = Array.from({length: 14}, (_, i) => 'ch' + String(i + 1).padStart(2, '0'));
const allowed = ['all', 'labs', 'evidence', ...chapters];
if (!allowed.includes(mode)) throw new Error('Unknown workflow: ' + mode);
const parent = join(root, 'artifacts');
mkdirSync(parent, { recursive: true });
const output = mkdtempSync(join(parent, mode + '-'));
const checks = [];
const digest = p => createHash('sha256').update(readFileSync(p)).digest('hex');
function tree(dir) {
  return Object.fromEntries(readdirSync(dir, { withFileTypes: true }).flatMap(x => {
    if (['node_modules', 'dist', '.git', 'artifacts'].includes(x.name)) return [];
    const p = join(dir, x.name);
    return x.isDirectory() ? Object.entries(tree(p)) :
      [[relative(root, p).replaceAll('\\', '/'), digest(p)]];
  }));
}
const baselineBefore = tree(join(root, 'northstar'));
const candidateBefore = tree(join(root, 'experiments/candidate'));
const evaluatorBefore = digest(join(root, 'verification/acceptance.ts'));
function command(name, exe, args, cwd = root, validate = null, expected = 'exit 0') {
  const r = spawnSync(exe, args, { cwd, encoding: 'utf8',
    maxBuffer: 16*1024*1024, timeout: 180000,
    env: { ...process.env, npm_config_offline: 'true' } });
  const log = (r.stdout ?? '') + (r.stderr ?? '') + (r.error ?? '');
  writeFileSync(join(output, name + '.log'), log);
  let pass = false;
  try { pass = !r.error && (validate ? validate(r) : r.status === 0); }
  catch (error) { writeFileSync(join(output, name + '.validation.log'), String(error)); }
  checks.push({ name, pass, expected, actual: 'exit ' + r.status,
    exit_code: r.status, args, cwd: relative(root, cwd), log: name + '.log' });
  console.log((pass ? 'PASS ' : 'FAIL ') + name + ' (exit ' + r.status + ')');
  if (!pass) console.error(log.slice(-1500));
}
function js(name, file, ...args) {
  command(name, process.execPath, [join(root, file), ...args]);
}
function appChecks(folder, label) {
  const dir = join(root, folder);
  for (const [name, script, args] of [
    ['typecheck', 'typescript/bin/tsc', ['--noEmit']],
    ['test', 'vitest/vitest.mjs', ['run']],
    ['build', 'vite/bin/vite.js', ['build']]
  ]) command(label + '-' + name, process.execPath,
    [join(dir, 'node_modules', script), ...args], dir);
}
function evalTarget(folder, label, expectedFailure = false) {
  const report = join(output, label + '.json');
  command(label, process.execPath, [
    '--import', pathToFileURL(join(root, 'scripts/register-typescript.mjs')).href,
    join(root, 'verification/acceptance.ts'), join(root, folder), report
  ], root, r => {
    if (!existsSync(report)) return false;
    const data = JSON.parse(readFileSync(report, 'utf8'));
    if (data.total !== 8 || data.checks.some(c => c.error)) return false;
    return expectedFailure ? r.status === 1 && data.passed === 6 &&
      data.checks.filter(c => !c.pass).map(c => c.name).join('|') ===
      'overdue selection excludes completed, null, equal, future and archived|invalid boolean rejected'
      : r.status === 0 && data.passed === 8;
  }, expectedFailure ? 'exact historical 6/8, exit 1' : '8/8, exit 0');
}
function selected(ch) { return mode === 'all' || mode === ch; }
if (selected('ch01') || selected('ch02')) js('predicate-and-trace', 'labs/ch01-02.mjs');
if (selected('ch03')) {
  appChecks('northstar', 'baseline');
  appChecks('experiments/candidate', 'candidate');
  evalTarget('northstar', 'EXPECTED_BASELINE_FAIL', true);
  evalTarget('experiments/candidate', 'candidate-evaluator');
  js('http-browser-contract', 'scripts/run-ts.mjs', join(root, 'verification/ui-contract.ts'));
}
if (selected('ch04') || selected('ch05') || selected('ch06') || mode === 'labs')
  js('instruction-context-fixtures', 'labs/ch04-06/labs.mjs');
if (selected('ch04') || selected('ch09') || mode === 'labs')
  js('fail-repair-checkpoint', 'workflows/fail-repair.mjs');
if (selected('ch06') || mode === 'labs') js('hooks', 'labs/ch04-06/hooks/verify.mjs');
if (selected('ch07') || mode === 'labs') js('skills', 'labs/ch07/verify.mjs');
if (selected('ch08') || mode === 'labs') js('tools-mcp', 'labs/ch08/verify.mjs');
if (selected('ch09') || mode === 'labs') js('worktree', 'labs/ch09/verify.mjs');
if (selected('ch10') || mode === 'labs') js('coordination', 'labs/ch10-12/coordination/verify.mjs');
if (selected('ch11') || mode === 'labs')
  command('economics', process.env.PYTHON ?? (process.platform === 'win32' ? 'python' : 'python3'),
    [join(root, 'labs/ch10-12/economics/illustrative_economics.py')]);
if (selected('ch12')) {
  evalTarget('experiments/candidate', 'ch12-external-evaluator');
  js('negative-mutations', 'verification/ch12-mutations.mjs');
}
if (selected('ch13') || mode === 'labs') js('governance', 'labs/ch13/verify.mjs');
if (selected('ch14') || mode === 'labs') {
  command('capstone-typecheck', process.execPath, [
    join(root, 'northstar/node_modules/typescript/bin/tsc'), '-p',
    join(root, 'labs/ch13-15/tsconfig.json')]);
  js('status-audit', 'labs/ch14/status-audit/verify.mjs');
  js('outbox', 'labs/ch14/outbox/verify.mjs');
}
if (mode === 'all' || mode === 'evidence') {
  js('historical-provenance', 'scripts/check-provenance.mjs');
  js('edition-manifest', 'scripts/check-manifest.mjs');
  js('templates', 'scripts/check-templates.mjs');
  js('text-hygiene', 'scripts/check-hygiene.mjs');
}
function invariant(name, pass) {
  checks.push({ name, pass, expected: 'unchanged', actual: pass ? 'unchanged' : 'changed' });
}
invariant('preserved-baseline', JSON.stringify(baselineBefore) === JSON.stringify(tree(join(root, 'northstar'))));
invariant('preserved-candidate', JSON.stringify(candidateBefore) === JSON.stringify(tree(join(root, 'experiments/candidate'))));
invariant('frozen-evaluator', evaluatorBefore === digest(join(root, 'verification/acceptance.ts')));
const summary = { run_id: output.split(/[\\/]/).pop(), mode,
  status: checks.every(x => x.pass) ? 'PASS' : 'FAIL',
  environment: { node: process.version, platform: process.platform,
    arch: process.arch, sqlite: process.versions.sqlite ?? 'compatibility backend' },
  identities: { baseline: baselineBefore, candidate: candidateBefore,
    evaluator: evaluatorBefore, tool: process.version },
  model_run: false, external_service: false, checks,
  limits: ['Deterministic local replay; no account-dependent run.',
    'HTTP contract does not establish rendered UI quality.',
    'Hosted CI and other OS results require separate receipts.'] };
const schema = JSON.parse(readFileSync(join(root, 'verification/evidence-schema.json'), 'utf8'));
const validate = new Ajv2020({ strict: true }).compile(schema);
if (!validate(summary)) {
  summary.checks.push({ name: 'evidence-schema', pass: false,
    expected: 'valid schema', actual: JSON.stringify(validate.errors) });
  summary.status = 'FAIL';
} else {
  summary.checks.push({ name: 'evidence-schema', pass: true,
    expected: 'valid schema', actual: 'valid schema' });
}
writeFileSync(join(output, 'summary.json'), JSON.stringify(summary, null, 2));
console.log('Evidence: ' + relative(root, output) + '/summary.json');
if (summary.status !== 'PASS') process.exitCode = 1;
