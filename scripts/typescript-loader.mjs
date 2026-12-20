import { readFile } from 'node:fs/promises';
import ts from '../experiments/candidate/node_modules/typescript/lib/typescript.js';

// Use the same locked compiler on every supported Node version.
export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    if (error.code !== 'ERR_MODULE_NOT_FOUND' ||
        !specifier.startsWith('.')) throw error;
    return nextResolve(specifier + '.ts', context);
  }
}
export async function load(url, context, nextLoad) {
  if (!url.endsWith('.ts')) return nextLoad(url, context);
  const source = await readFile(new URL(url), 'utf8');
  const output = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext, sourceMap: false }
  });
  return { format: 'module', source: output.outputText, shortCircuit: true };
}
