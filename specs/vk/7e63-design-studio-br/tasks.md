# Tasks: 7e63-design-studio-br

## Layer 1: independent fixes
- [x] T001 [P] stdin `/dev/null` unless input is given: `homelab/apps/teemay-studio-mcp/lib/util.mjs`
- [x] T002 [P] Seed rule 0750 with a comment: `homelab/modules/teemay-studio-mcp.nix`
- [x] T003 [P] `previewShows` type, guard and `previewNote` helper: `design-studio/src/modules/teemay-branches/state.ts`

## Layer 2: depends on layer 1
- [x] T004 Runner: no-rc bash, `__ETC_BASHRC_SOURCED`, seed chmod, `selfCheck`, chmod of roots in `main()`: `homelab/apps/teemay-studio-mcp/runner.mjs` (after T001)
- [x] T005 [P] Connector: `shown`, `previewShows`, messages, infrastructure retry: `homelab/apps/teemay-studio-mcp/lib/branches.mjs`
- [x] T006 [P] Dropdown wording via `previewNote`: `design-studio/src/modules/teemay-branches/app.tsx` (after T003)
- [x] T007 [P] Eval assertions for no setgid on seed/scratch and `RestrictSUIDSGID` kept: `homelab/tests/teemay-studio-mcp-module.nix` (after T002)

## Layer 3: tests and docs
- [x] T008 [P] Runner tests (in `homelab/apps/teemay-studio-mcp/test/lifecycle.test.mjs`, beside the world fixture) (after T004)
- [x] T009 [P] Lifecycle tests: `homelab/apps/teemay-studio-mcp/test/lifecycle.test.mjs` (after T005)
- [x] T010 [P] State tests: `design-studio/src/modules/teemay-branches/state.test.ts` (after T003)
- [x] T011 [P] Docs: `homelab/docs/teemay-studio-mcp.md`, `design-studio/src/modules/teemay-branches/README.md`

## Layer 4: verify and ship
- [x] T012 Run `node --test`, `ci/check-teemay-studio-mcp.sh`, nix eval test (homelab), and `pnpm build` (design-studio)
- [ ] T013 Codex review, then PRs and merge, then deploy to think5 and verify live (spec SC-001..003)
