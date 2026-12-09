# Tasks: Teemay Design Studio MCP

Paths are prefixed with the repository: `teemay/`, `homelab/`, `design-studio/`. `[P]` marks tasks
on independent files within a layer. `H` = `homelab/apps/teemay-studio-mcp`.

## Layer 1 — Foundations (independent repositories)

- [x] T001 [P] Per-branch target in `teemay/scripts/design-studio/sync.mjs` (`--target`, `--branch`, branch ids, scoped stylesheet, kept files, `meta.json` `teemay` block)
- [x] T002 [P] Screen switching in `teemay/web/src/design-studio/host.tsx`
- [x] T003 [P] Service skeleton and shared helpers: `H/package.json`, `H/lib/util.mjs` (atomic JSON, locks, hashing), `H/lib/paths.mjs` + `H/test/paths.test.mjs` (scope)
- [x] T004 [P] Shell slot: `design-studio/src/platform/app/modules.ts`, `design-studio/src/platform/app/shell/MainNav.tsx`, `design-studio/src/platform/context/modules.md`

## Layer 2 — Core (US1 read, US2 edit)

- [x] T005 Tests for the target in `teemay/scripts/design-studio/sync.test.mjs` (after T001)
- [x] T006 [P] Guidelines `teemay/docs/design/studio-editing.md`, update `teemay/docs/design/design-studio.md`, require the file in `teemay/ci/check-teemay-app.sh`
- [x] T007 [P] `H/lib/access.mjs` + test (Access JWT: JWKS, audience, expiry)
- [x] T008 [P] `H/lib/oauth.mjs` + test (discovery, registration, authorize, token, refresh rotation)
- [x] T009 [P] `H/lib/identity.mjs` + test (edit group, service tokens, scope)
- [x] T010 [P] `H/lib/canvas.mjs` + test (workspace scan, resolve, search, registry) — US1
- [x] T011 [P] `H/lib/git.mjs` + test (mirror, worktrees, locked commit with author, conflict on base, rebase, refspec guard) — US2
- [x] T012 [P] `H/lib/spool.mjs` + test (jobs, results)
- [x] T013 [P] `H/lib/github.mjs` + test against a fake API (App JWT, installation token, PR create and lookup)

## Layer 3 — Behaviour (US2, US3)

- [x] T014 `H/lib/branches.mjs` + test (records, slug, new branch, save → projection job, quiet timer → check job, freshness, handoff, merge cleanup, expiry, canvas move) — needs T010–T013
- [x] T015 [P] `H/runner.mjs` + test (export, shared deps, project job with main's sync, check job steps, results)
- [x] T016 `H/lib/mcp.mjs` + test (JSON-RPC, tool table, scope refusal, error wording) — needs T014
- [x] T017 `H/server.mjs` + test (routing, 401 metadata, Studio API, presence, poller, timers) — needs T007–T009, T016
- [x] T018 [P] `H/admin.mjs` (mint or revoke service token, adopt branch, status)

## Layer 4 — Studio UI (US4)

- [x] T019 `design-studio/src/modules/teemay-branches/{module.ts,app.tsx,state.ts,state.test.ts}`, registered off in `design-studio/studio.config.json` — needs T004

## Layer 5 — Hosting

- [x] T020 [P] `homelab/pkgs/teemay-studio-mcp/package.nix`
- [x] T021 `homelab/modules/teemay-studio-mcp.nix`, `homelab/hosts/think/think5.nix` — needs T020
- [x] T022 [P] `homelab/terragrunt/modules/cloudflare-teemay-edge/studio-mcp.{tf,json}`, `homelab/terragrunt/environments/cloudflare-teemay/terragrunt.hcl`
- [x] T023 [P] `homelab/ci/check-teemay-studio-mcp.sh`, `homelab/.github/workflows/deploy-invariants.yml`
- [x] T024 `homelab/tests/teemay-studio-mcp-module.nix` and flake wiring — needs T021
- [x] T025 [P] `homelab/docs/teemay-studio-mcp.md`, `homelab/docs/teemay-design-studio.md`, `homelab/docs/mcp-auth-exposure-inventory.md`, `homelab/project-context.json`

## Layer 6 — Ship and verify

- [ ] T026 teemay PR: checks, review, merge
- [ ] T027 homelab PR: checks, review, merge; watch think5 activate
- [ ] T028 design-studio PR: build, screenshots, review, merge
- [ ] T029 think5: back up and merge the fork into the workspace, enable the module, create `src/prototypes/studio-branches/`, restart Studio
- [ ] T030 think5: mint `vk-readonly`, store credentials, adopt `studio/chris-buyer-requests`
- [ ] T031 Live verification per `quickstart.md` and the done-when list; record evidence in `verification.md`
- [ ] T032 Retire the start-time sync and `teemay-design-source` pin in `homelab/flake.nix`, `homelab/modules/teemay-design-studio.nix`, `homelab/hosts/think/think5.nix` after the poller is verified
- [ ] T033 GitHub restriction check recorded in `verification.md`
- [ ] T034 Design guide page updated (docs.teemay.org `kRLQ5OGj3x`)
