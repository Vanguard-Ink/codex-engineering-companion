# Chapter and appendix map

First Edition, Revised Printing (Editorial Version 2.0, December 2026)
Release tag: v2.0 (reserved for final publication). All paths are root relative.
Baseline: 168ef282017008782e6f67b3a79ce68b42b14daf.

| Ch | Retain (R) | New/normalized required destination (N) | Reader procedure and acceptance artifact |
| --- | --- | --- | --- |
| 01 | northstar/; examples/overdue-predicate.mjs | examples/ch01-overdue-cases.json | npm run ch01: predicate results with fixture names and expected/actual |
| 02 | northstar/ | examples/ch02-runtime-trace.jsonl; templates/codex/config.toml | npm run ch02: parse trace, expected state transition and tool result |
| 03 | northstar/; experiments/candidate/; verification/acceptance.ts; workflows/ | experiments/baseline/receipt.json | npm run workflow:ch03: replay preserved baseline, exact expected 6/8 |
| 04 | templates/B-task-contract-filled.md; templates/B-task-contract-blank.md; verification/acceptance.ts | labs/ch04-06/task-contract/README.md | npm run workflow:ch04: frozen task contract and result |
| 05 | templates/C-context-packet-filled.md; northstar/src/app.ts; northstar/src/db.ts | labs/ch04-06/context/README.md | npm run ch05: source inventory and context audit result |
| 06 | workflows/AGENTS.md.example; labs/ch04-06/; templates/C-AGENTS-pattern-filled.md | templates/codex/hooks.json; templates/codex/hooks/check.mjs; labs/ch04-06/hooks/verify.mjs | npm run ch06: conflict, event schema and hook trust fixtures |
| 07 | resources/skills/; templates/ | templates/skills/context-audit/SKILL.md; labs/ch07/verify.mjs | npm run ch07: packaging and expected output check |
| 08 | templates/F-mcp-checklist-filled.md; templates/F-mcp-checklist-blank.md; workflows/optional-codex-run.md | examples/ch08-tool.mjs; templates/codex/mcp.toml; labs/ch08/verify.mjs | npm run ch08: machine result, denial and local OAuth mock |
| 09 | workflows/fail-repair.mjs | templates/codex/worktree.md; labs/ch09/verify.mjs | npm run ch09: temporary worktree, checkpoint and restoration receipt |
| 10 | templates/; labs/ch10-12/ | templates/codex/agents.toml; labs/ch10-12/coordination/verify.mjs | npm run ch10: dependency/ownership and semantic mismatch fixture |
| 11 | labs/ch10-12/economics/illustrative_economics.py; templates/K-economics-filled.md | templates/codex/cloud-remote.md; templates/codex/model-routing.md | npm run ch11: assigned economic calculations; optional live route separately |
| 12 | verification/acceptance.ts; experiments/candidate/; templates/G-eval-record-filled.md | verification/ch12-mutations.mjs | npm run workflow:ch12: independent oracle and negative mutations |
| 13 | templates/L-maturity-filled.md; verification/; resources/compatibility.md | templates/codex/ci-trust.yml; labs/ch13/verify.mjs; .github/workflows/ci.yml | npm run ch13: trusted/untrusted boundary fixtures; optional trusted model job |
| 14 | northstar/; labs/; verification/ | labs/ch14/status-audit/README.md; labs/ch14/status-audit/verify.mjs; labs/ch14/outbox/README.md; labs/ch14/outbox/verify.mjs | npm run ch14: both cases, transaction/roles, duplicate oracle and stable-key tests |
| A | resources/compatibility.md; templates/ | templates/codex/README.md | Config, event, agent, MCP, worktree and CI lookup |
| B | templates/B-task-contract-blank.md; templates/C-AGENTS-pattern-blank.md; templates/F-mcp-checklist-blank.md; templates/G-eval-record-blank.md; templates/K-economics-blank.md; templates/L-maturity-blank.md | templates/quick-cards/README.md; templates/quick-cards/01-task-context.md; templates/quick-cards/02-diagnosis.md; templates/quick-cards/03-tool-instructions.md; templates/quick-cards/04-recovery.md; templates/quick-cards/05-delegation.md; templates/quick-cards/06-governance.md | Six blank printable cards corresponding exactly to Appendix B |
| C | verification/; resources/compatibility.md | verification/evidence-schema.json; resources/chapter-map.md | npm run verify: evidence schema, paths and actual receipts |

Local invocation receipts are emitted to artifacts/; see the Stage 2 review.
