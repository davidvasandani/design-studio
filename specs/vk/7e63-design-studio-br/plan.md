# Implementation Plan: Branch previews build again, and say honestly when they have not

**Feature dir**: `specs/vk/7e63-design-studio-br/` | **Date**: 2026-12-12 | **Spec**: `spec.md`

## Summary
There are two faults in the Homelab runner:
- A setgid `seed/` folder under `RestrictSUIDSGID` makes `cp -R` fail with EPERM. This is fatal.
- Bash sources `/etc/bashrc` because stdin is a socket. This is noise.

There is also misleading status text in the connector and in the design-studio Branches control. The fix is in code and is declared in Homelab: the module rule, the runner's own chmod, and no-rc shells. Status gains `previewShows`. Guards come from tests plus a sandboxed self-check on each runner start.

## Technical Context
- **Language**: Node 22/24 ESM, no dependencies (homelab `apps/teemay-studio-mcp`). The UI is React/TS (design-studio `src/modules/teemay-branches`). The host config is NixOS.
- **Testing**:
  - homelab: `node --test apps/teemay-studio-mcp/test/*.test.mjs`, `bash ci/check-teemay-studio-mcp.sh`, and `nix eval --impure --file tests/teemay-studio-mcp-module.nix`.
  - design-studio: `pnpm build` and `state.test.ts`.
- **Target**: think5 (`hosts/think/think5.nix`), runner unit `teemay-studio-runner`.

## Constitution Check
- **IX** (untrusted code, no credential): the executor/supervisor split is unchanged. No new write access is granted; dropping setgid only removes a bit. ✅
- **X** (authored work): the publish logic is untouched. ✅
- **XI** (proved in its own sandbox): a runner start-up self-check stages a probe as the preview executor inside the real unit. The eval test asserts no setgid on folders shared within a single group. Shells use `--norc --noprofile` and stdin is `/dev/null`. ✅
- **XII** (status says what is true): `previewShows` and the reworded messages. ✅

## Changes (real files)

### homelab
1. `apps/teemay-studio-mcp/lib/util.mjs` `run()`: stdin is `'ignore'` unless `input` is given, and the stdin write is guarded.
2. `apps/teemay-studio-mcp/runner.mjs`:
   - Add a `BASH = ['bash', '--norc', '--noprofile']` prefix for the wrapper and `shell()`.
   - Add `__ETC_BASHRC_SOURCED: '1'` to `toolEnv`.
   - `seed()` uses a `put` that chmods each folder it creates to 0750 and each file to 0640.
   - New exported `selfCheck(cfg)`, called from `main()`. It seeds a probe folder in a setgid-capable parent, runs the same staging copy as the preview executor, logs a clear error, and exits non-zero on failure so systemd shows the unit failed. It skips when there are no executors (tests).
   - `main()` chmods `seed`/`published` to 0750/0700.
3. `modules/teemay-studio-mcp.nix`: change the seed rule from `2750` to `0750`, with a comment about `RestrictSUIDSGID`.
4. `tests/teemay-studio-mcp-module.nix`: assert that the seed and scratch rules carry no setgid bit and that the runner keeps `RestrictSUIDSGID`.
5. `apps/teemay-studio-mcp/lib/branches.mjs`:
   - In `collect()`, a passed project sets `record.shown = { commit }`, and an infrastructure failure records `infrastructure` and keeps `attempt`.
   - `#project(branch, record, attempt)` stores the attempt.
   - `tick()` re-projects when the latest result is an infrastructure failure for the current head and `attempt < 3`.
   - `list()` adds `previewShows` (`record.shown?.commit` or the passed projection commit, else `null`) and builds the message.
   - `preview()` adds the same fields.
6. Tests:
   - `test/runner.test.mjs` (new) covers a setgid seed parent, no setgid folders after seeding, and stdin being `/dev/null` for steps.
   - `test/lifecycle.test.mjs` covers `previewShows`/`previewError` for the never-built and earlier-save cases, and the infrastructure retry.
7. `docs/teemay-studio-mcp.md`: troubleshooting notes.

### design-studio
8. `src/modules/teemay-branches/state.ts`: add `previewShows?: string | null` to `Branch`, the guard, and a helper `previewNote(branch)`.
9. `app.tsx`: use `previewNote`.
10. `state.test.ts`: cases for the helper.

## Risks
- A runner self-check failure keeps the unit failing. That is intended (fail loudly). `Restart=on-failure` loops with `RestartSec=5`, which is acceptable.
- Existing records have no `shown`. A projection with status `passed` counts as shown.
