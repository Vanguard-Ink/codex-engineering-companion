# Managed worktree (optional)

From a clean disposable Git checkout, record git status --short
and git rev-parse HEAD.

    codex --worktree
    codex exec --worktree "Inspect the task contract"

Record worktree path, branch, starting/final SHA, git worktree list,
diff and check receipts. Verify version-sensitive combinations with
resume, review and ephemeral modes before use. Restore the owning
worktree checkpoint, confirm main is unchanged, and remove the
owned worktree after review. npm run ch09 uses plain Git offline.

Use node templates/codex/worktree.mjs inside a clean checkout to
print the exact managed command and baseline. Set CODEX_EXECUTABLE
to an installed native Codex executable and pass --launch only when
ready to start an account-dependent session.
