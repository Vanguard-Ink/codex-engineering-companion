# Opt-in Codex templates

Target @openai/codex 0.179.0. Review and copy config.toml into
.codex/config.toml in a disposable checkout. Merge agents.toml and
mcp.toml keys without duplicate tables. Use /agents for the command
center and /subagents for navigation. See builder-reviewer.md,
map-reduce.md and model-routing.md.

Copy hooks.json to .codex/hooks.json, keeping scripts at their
checkout-relative paths. Launch at the root, review /hooks and
trust hashes after changes. System, user, project and managed
sources may apply; matching hooks run concurrently. The synchronous
Bash guard passes one exact read-only command to normal policy,
explicitly denies bad input and denies escalation. Async
PostToolUse supplies context. Hook errors/timeouts can allow tools
through; sandbox, policy and authorization enforce boundaries.
The offline fixture covers logic, not actual runtime event emission.

Local MCP uses stdio. Enable the optional HTTP example only after
review of the endpoint and exposed tools. Inspect codex mcp list;
on an authorized OAuth server replace the disabled controlledOAuth
placeholder with a vetted resource and scopes, then use
codex mcp login <name> or
/mcp login. Review scope consent and credential storage. An expired
token may refresh; failed refresh requires reauthentication. Do not
automatically replay a rejected operation. Redact tokens from
receipts. ch08 tests a local mock, with actual Codex OAuth untested.
See worktree.md, cloud-remote.md and ci-trust.yml for live routes.
