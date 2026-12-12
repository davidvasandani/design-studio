# Implementation plan: 7e63-design-studio-br

1. homelab `lib/util.mjs`: in `run()`, use `stdio[0] = input === undefined ? 'ignore' : 'pipe'`, and guard `child.stdin` usage.
2. homelab `runner.mjs`:
   - Run the wrapper and `shell()` as `bash --norc --noprofile`.
   - Add `__ETC_BASHRC_SOURCED: '1'` to `toolEnv`.
   - In `seed()`, chmod each created folder to 0750 and each file to 0640.
   - In `main()`, chmod the `seed`/`published` roots.
   - Export `seed` and a `stageCopy` helper for tests.
3. homelab module: change the `seed` tmpfiles rule to `0750`, with a comment. VM test: assert `seed` is not setgid, and a smoke step that runs `cp -R` of a setgid tree under `RestrictSUIDSGID` the way the runner stages it (via the runner's own staging command).
4. homelab `lib/branches.mjs`:
   - Track `record.shown` (the last passed preview commit).
   - Include `previewShows` in `list()`/`preview()`.
   - Make `previewError` explicit when nothing has ever built.
   - Retry runner `infrastructure` preview failures in `tick` up to 3 attempts per head.
5. homelab tests: a runner test with a setgid seed parent (skip it if chmod g+s is not allowed), and lifecycle tests for `previewShows`.
6. homelab docs: add a troubleshooting note to `docs/teemay-studio-mcp.md`.
7. design-studio `teemay-branches`: `state.ts` type and guard, `app.tsx` wording, and a `state.test.ts` case.
8. Run `pnpm build` (design-studio), `node --test` and `ci/check-teemay-studio-mcp.sh` (homelab), and nix eval/VM test if feasible.
9. Open PRs and merge. Deploy to think5, then verify the "Done when" items through the MCP.
