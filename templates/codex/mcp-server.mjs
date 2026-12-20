import { createInterface } from 'node:readline';
import { inspectTask } from '../../examples/ch08-tool.mjs';
let negotiated = false;
let initialized = false;
for await (const line of createInterface({ input: process.stdin })) {
  let message;
  try { message = JSON.parse(line); } catch { continue; }
  if (message.method === 'notifications/initialized' && negotiated) {
    initialized = true;
    continue;
  }
  if (message.id === undefined) continue;
  let result;
  let error;
  if (!initialized && !['initialize', 'ping'].includes(message.method)) {
    error = { code: -32002, message: 'Server not initialized' };
  } else switch (message.method) {
    case 'initialize':
      negotiated = true;
      result = { protocolVersion: '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: { name: 'northstar-offline', version: '2.0.0' } };
      break;
    case 'ping': result = {}; break;
    case 'tools/list':
      result = { tools: [{ name: 'inspect_task',
        description: 'Inspect a deterministic teaching task',
        inputSchema: { type: 'object',
          properties: { operationId: { type: 'string' },
            status: { enum: ['open', 'done'] } },
          required: ['operationId', 'status'] } }] };
      break;
    case 'tools/call': {
      if (message.params?.name !== 'inspect_task') {
        error = { code: -32602, message: 'Unknown tool' }; break;
      }
      const receipt = inspectTask(message.params.arguments);
      result = { content: [{ type: 'text',
        text: JSON.stringify(receipt) }], isError: !receipt.ok };
      break;
    }
    default: error = { code: -32601, message: 'Unknown method' };
  }
  console.log(JSON.stringify({ jsonrpc: '2.0', id: message.id,
    ...(error ? { error } : { result }) }));
}
