# Technical spec: Design Studio branch previews fail (runner cannot prepare its stand-in workspace)

Task: `7e63-design-studio-br`. Repos: `homelab` (runner, connector, NixOS module) and `design-studio` (Branches control).

## Observed (think5, 2026-12-12 00:20 UTC)

`teemay-studio-runner` journal: `project.david-card-page-layout.{ab4dae9e2d90.3,9dbada3adde5.4,808e68fe59fb.5,4920568a4848.6} failed in 0s: could not prepare the stand-in workspace`. The `.N` suffix is the connector's job counter, not a retry count: each of the four saves queued one preview job, and all four failed.
`check.david-card-page-layout.4920568a4848.7` was running normally (it uses `scratch/check`, not the seed copy), so `check_status` read "not checked yet" only during the quiet period and the check run itself.

## Root causes

1. **EPERM (the fatal error).** The runner unit has `RestrictSUIDSGID=yes` (shared `hardening`). Its seccomp filter refuses `mkdir`/`chmod`/`open` calls whose mode sets S_ISUID/S_ISGID. The tmpfiles rule `d /var/lib/teemay-studio-runner/seed 2750` makes `seed/` setgid, so every directory `seed()` creates inherits S_ISGID. `cp -R seed/<job>/. stage/` then calls `mkdir(dst, 02750)`, which seccomp refuses with EPERM.
   Reproduced on think5 with `systemd-run -p RestrictSUIDSGID=yes`: `cp -R`, `cp -R --no-preserve=mode` and `cp -r --no-preserve=all` all fail with the same error. Without the property, `cp` succeeds.
   *Why it regressed after VAS-1313 was verified:* the runner's `main()` deletes and recreates `seed/` as 0750, which is not setgid. The chris-buyer-requests preview passed at 15:51 UTC Dec 11 because that runner had been running since Dec 10 00:00. Later deploys (#1997 at 16:48 and #1998 at 20:14) ran `systemd-tmpfiles`, and its `d` rule re-applied mode 2750 to the existing `seed/`. The #1998 deploy did not restart the runner (`restartIfChanged = false`, and converge restarts only on a new package). From then on every preview job failed. Nothing tested the runner under the unit's own sandbox.
2. **`/etc/bashrc` under `set -u` (noise).** Node spawns children with stdio `pipe`, which libuv implements as UNIX socketpairs. Bash treats a socket on stdin as an rshd/sshd connection (`isnetconn`). When `SHLVL < 2`, it sources `SYS_BASHRC=/etc/bashrc` even for `bash -c`. The wrapper's `exec` lowers SHLVL again, so the inner `bash -euo pipefail` reads `$__ETC_BASHRC_SOURCED` while it is unset. That is the same mechanism that pulled in `/etc/set-environment` in #1997.

## Changes

### homelab
- `modules/teemay-studio-mcp.nix`: change `seed` from `2750` to `0750`. The runner's primary group is already `teemay-studio-runner`, so the setgid bit added nothing. Add a comment explaining that no runner-tree folder may be setgid under `RestrictSUIDSGID`.
- `apps/teemay-studio-mcp/runner.mjs`:
  - `seed()` chmods each folder it creates to 0750 and each file to 0640, which clears an inherited S_ISGID. Clearing the bit is allowed under seccomp; only setting it is refused.
  - `main()` chmods `seed`/`published` after creating them.
  - All steps run as `bash --norc --noprofile`, which skips the rshd/sshd rc path. `toolEnv` also exports `__ETC_BASHRC_SOURCED=1` as a guard.
- `apps/teemay-studio-mcp/lib/util.mjs`: `run()` gives the child `/dev/null` as stdin (`ignore`) when no `input` is passed, so bash never sees a socket on stdin.
- `apps/teemay-studio-mcp/lib/branches.mjs`:
  - Record `record.shown = { commit }` when a preview job passes.
  - Add `previewShows` (the commit on show, or `null`) to `list()` and `preview()`.
  - When there is no successful preview, make `previewError` say so.
  - Retry an infrastructure-failed preview up to 3 times per head on `tick`, so a fix deploy recovers branches without a fresh save.
- Tests (`node --test`):
  - The runner test makes a setgid seed folder and checks that preview staging works and leaves no setgid folders.
  - Branch tests cover `previewShows`/`previewError` for the "never built" case and the "earlier save" case.
- NixOS VM test `tests/teemay-studio-mcp-module.nix`: assert that `seed` is not setgid, and run `cp -R` from a setgid source under the runner's sandbox properties as a smoke check.
- Docs: `docs/teemay-studio-mcp.md` troubleshooting entry.

### design-studio
- `src/modules/teemay-branches/state.ts`: add `previewShows?: string | null` to `Branch` and validate it.
- `app.tsx`:
  - If `previewError` is set and `previewShows` names a commit, say "The last save could not be shown; the preview shows the earlier save <sha>."
  - Otherwise say "No preview yet: the branch has not built." and show the first line of the error.

## Verification
Deploy homelab to think5, then run `new_branch` followed by `edit_file web/src/styles.css`. `list_branches` should show `preview: passed` within about a minute. Then confirm:
- `david-card-page-layout` builds on retry.
- `check_status` reports its result for commit 4920568a.
- chris-buyer-requests still renders.
