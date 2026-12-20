# Runnable lab guide

After npm run setup, use resources/chapter-map.md for exact commands.
Every exercise is local and deterministic. Artifacts are isolated by run.

Chapters 1-2: fixed-clock predicate cases and schematic runtime trace.
Chapters 4-6: task contract, source inventory, instruction conflict
and lifecycle hook fixtures. Inspect artifacts/ch04-06-*/result.json.
Chapter 7: confirm portable skill packaging. Chapter 8: structured tool,
MCP stdio and OAuth simulation. Chapter 9: checkpoint fixture and
disposable Git worktree. Chapter 10: separate ownership and semantic
reconciliation. Chapter 11: assigned totals 63, 46 and 64 USD.
Chapter 12: eight frozen external assertions and negative mutations.
Chapter 13: trust boundary fixture and optional protected workflow.

Chapter 14: run npm run ch14. Case A checks actor/role/tenant,
transactional audit, rollback and no-op. Case B checks rejected
delivery, duplicate acceptance after lost acknowledgment, stable
event identity, conflict, retry budget and close/reopen.
Retained implementation paths are labs/ch13-15/; the original
case test numbers 14/15 identify their historical source sections.
Reports are in artifacts/case-labs/run-*/result.json.
The provider is simulated and recovery uses injected failure and
SQLite reopen. Each rerun begins with fresh fixtures.

Use Python 3.10+ (set PYTHON to its executable if needed). Node 24
is the reference runtime. If a prerequisite or assertion fails,
inspect the retained log and source before restoring a checkpoint.
