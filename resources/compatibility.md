# Compatibility and evidence boundaries

First Edition, Revised Printing (Editorial Version 2.0, December 2026)
Target release tag: v2.0. Reference runtime: Node 24.x, Python 3.10+.

| Surface | Evidence and limits |
| --- | --- |
| Original experiment | 2026-09-06, CLI 0.153.4, single historical run; original hashes retained |
| Local CLI | 2026-12-21, Windows CLI 0.177.4, version/help confirmed --worktree, --cloud, --strict-config, exec --trust, agents and mcp login |
| Target CLI | 0.179.0 (2026-12-17), locally installed in ignored artifacts; version/help and mcp list passed, --strict-config unavailable for mcp; account access and live execution untested |
| Model routing | gpt-6.2-sol / gpt-6.3-astra are selected by actual entitlement and evidence; no benchmark |
| Hooks | Documented event names and decision shapes; offline JSON fixtures exercise parser and policy, runtime emission untested |
| MCP | Stdio fixture and OAuth simulation; real HTTP login/refresh untested |
| Node | Original reference 24; CI matrix 20.19+, 22.13+, 24.x; compatibility adapter uses pinned better-sqlite3 only when native node:sqlite is absent. The preserved cookie 2.0.1 dependency declares Node 22+; Node 20 is a measured compatibility route with an upstream engine warning. |
| Capstones | Both cases in Chapter 14; role, transaction and simulated retry checks, no external provider |
| Economics | Assigned USD inputs; no measured comparative cost |
| Hosted CI | Definition reviewed locally; runs unobserved until release |

## Primary reference ledger, retrieved 2026-12-21

- https://learn.chatgpt.com/docs/changelog (0.179.0 MCP login, 0.171.0 remote, 0.154.0 OAuth; high confidence for documented behavior).
- https://learn.chatgpt.com/docs/developer-commands?surface=cli (local help corroborates flags listed above).
- https://learn.chatgpt.com/docs/config-file/config-reference (agents.enabled, default model/effort and MCP fields; TOML checks in verify).
- https://learn.chatgpt.com/docs/hooks (event inputs, matcher groups, explicit deny, async, trust, and fail-open runtime limitations).
- https://learn.chatgpt.com/docs/extend/mcp?surface=cli (transport and authentication; fixture tests only).
- https://nodejs.org/api/sqlite.html (native SQLite interface).
- https://docs.github.com/en/actions (workflow syntax and matrix).
- https://modelcontextprotocol.io/specification/2025-06-18 (stdio JSON-RPC fixture).

See actual local run reports in artifacts/ and the Stage 2 review
for commands, observed versions and exit codes.

Pinned schema source: https://raw.githubusercontent.com/openai/codex/rust-v0.179.0/codex-rs/core/config.schema.json
Raw SHA256: fa77604156502b1de892580f3f230ce0dcd93df59d8a1ab565549422fcd9447c
The included schema subset retains the exact validation constraints for model,
effort, sandbox, approval, agents, MCP and hook fields and referenced definitions.
Descriptive annotations are omitted. Offline template checks validate against it.

- https://docs.npmjs.com/cli/v10/commands/npm-ci/ (locked install).
- https://git-scm.com/docs/git-worktree (isolated checkout).
- https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/run-job-variations (matrix syntax).
