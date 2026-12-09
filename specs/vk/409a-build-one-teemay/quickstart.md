# Quickstart: verifying on think5

1. `systemctl status teemay-studio-mcp teemay-studio-runner`.
2. Discovery: `curl https://design.teemay.org/.well-known/oauth-authorization-server` from an
   admitted range returns the issuer; from elsewhere Access challenges.
3. `curl -X POST https://design.teemay.org/mcp` → 401 with `resource_metadata`.
4. Read token: `tools/call resolve_canvas` returns the known note; `edit_file` is refused.
5. Editor: `edit_file` on `main` returns a new branch and preview URL; the preview shows the text.
6. `check_status` after three quiet minutes; `send_to_dev` refused while red or stale.
7. Handoff: one PR, one `ci` run; after merge `git worktree list` no longer shows the branch.
