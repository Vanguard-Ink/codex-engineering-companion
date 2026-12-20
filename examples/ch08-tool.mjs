import { pathToFileURL } from 'node:url';
export function inspectTask(input) {
  if (!input || typeof input.operationId !== 'string' ||
      !/^[a-z0-9-]{1,64}$/.test(input.operationId) ||
      !['open', 'done'].includes(input.status)) {
    return { ok: false, error: { code: 'INVALID_INPUT' } };
  }
  return { ok: true, operationId: input.operationId,
    result: { status: input.status } };
}
if (process.argv[1] &&
    import.meta.url === pathToFileURL(process.argv[1]).href) {
  let result;
  try { result = inspectTask(JSON.parse(process.argv[2])); }
  catch { result = { ok: false, error: { code: 'INVALID_JSON' } }; }
  console.log(JSON.stringify(result));
  process.exitCode = result.ok ? 0 : 2;
}
