# Codex Engineering companion

First Edition, Revised Printing (Editorial Version 2.0, December 2026)
by Nathan Tran. Northstar is a bounded local task-management teaching app
with seeded sessions, organizations, projects and tasks. This companion
provides runnable labs, templates and independent acceptance checks.

Edition release tag: `v2.0` (reserved for final publication).
Download after release: https://github.com/Vanguard-Ink/codex-engineering-companion/archive/refs/tags/v2.0.zip

## Setup and reader route

Use Git, Node 24.x (book reference runtime), Python 3.10+ and npm.
The CI matrix also exercises Node 20.19+ and 22.13+ with a pinned
SQLite compatibility package when the built-in module is unavailable.
From the repository root (clone the tagged Git checkout after release):

```sh
git clone --branch v2.0 https://github.com/Vanguard-Ink/codex-engineering-companion.git
cd codex-engineering-companion
npm ci
npm run setup
npm test
npm run verify
```

On Windows PowerShell use npm.cmd if npm.ps1 is unavailable.
Setup installs the three locked dependency trees and needs registry
access (Node 20 may fetch a native SQLite binary). After setup the
default exercises use local fixtures and require no model, OAuth,
provider or GitHub service. Reports are written to artifacts/.
See [chapter map](resources/chapter-map.md) for every chapter command.
The original baseline has seven unfiltered tasks and exactly six of
eight independent checks pass; the candidate passes eight. The
negative result is expected only for its two named failures.

## Run the local app

In PowerShell terminal 1:

```powershell
$env:NORTHSTAR_DEMO='1'
$env:NORTHSTAR_FIXED_CLOCK='1'
npm.cmd --prefix experiments/candidate run server
```

In a POSIX shell:

```sh
NORTHSTAR_DEMO=1 NORTHSTAR_FIXED_CLOCK=1 npm --prefix experiments/candidate run server
```

In terminal 2 run `npm --prefix experiments/candidate run dev`.
Open the printed local Vite URL and sign in to the fictional Aster
Studio workspace. Toggle Overdue only; expect Review navigation and
Repair mobile menu. Switch off to restore seven tasks. Birch Labs
can access only its own workspace. Ctrl+C stops the servers.

Optional browser smoke: npm run browser:install then npm run
browser:smoke. It downloads a browser separately. The default API
and source checks establish the HTTP contract. See labs/README.md,
resources/compatibility.md, and workflows/optional-codex-run.md.

The authored code and materials are licensed under MIT. Dependencies
retain their own licenses. Stage 2 is a local edition upgrade;
release and hosted CI evidence will be recorded after publication.
