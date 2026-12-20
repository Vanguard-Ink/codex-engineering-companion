import { readFileSync } from 'node:fs';
const event = process.argv[2];
const deny = (message) => event === 'PermissionRequest'
  ? { hookSpecificOutput: { hookEventName: event,
      decision: { behavior: 'deny', message } } }
  : { hookSpecificOutput: { hookEventName: event,
      permissionDecision: 'deny', permissionDecisionReason: message } };

function check(input) {
  if (!input || input.hook_event_name !== event ||
      typeof input.cwd !== 'string' ||
      typeof input.session_id !== 'string')
    throw new Error('Invalid hook payload');
  if (event === 'PreToolUse' || event === 'PermissionRequest') {
    const approved = input.tool_name === 'Bash' &&
      input.tool_input?.command === 'git status --short';
    if (!approved || event === 'PermissionRequest')
      return deny('Outside the reviewed teaching allowlist');
    return {};
  }
  if (event === 'PostToolUse') {
    if (input.tool_response?.exit_code === 0) return {};
    return { systemMessage: 'Review tool result before continuing.' };
  }
  return { systemMessage: event + ': inspect the task contract.' };
}
try {
  console.log(JSON.stringify(check(JSON.parse(readFileSync(0, 'utf8')))));
} catch {
  if (event === 'PreToolUse' || event === 'PermissionRequest')
    console.log(JSON.stringify(deny('Invalid or missing hook input')));
  else {
    console.error('Invalid or missing hook input');
    process.exitCode = 2;
  }
}
