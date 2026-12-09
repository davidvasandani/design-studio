# Implementation plan: Teemay Design Studio MCP (VAS-1313)

Three pull requests, one per repository, merged in this order because each later one consumes the
earlier one's contract. Live steps on think5 follow the merges.

## 1. teemayhq/teemay — per-branch sync target and guidelines

1. `scripts/design-studio/sync.mjs`
   - Parse `--target <dir relative to the workspace>` and `--branch <name>`; both or neither.
   - `planBranch()`: reuse `collectSources`, the fixtures copy and `scopeStylesheet`, with the scope
     `.teemay-theme .teemay-branch-<id>` (colour mode stays on the boundary, as the pilot's
     `project.py` did). Outputs under the target: `_components/source/**`,
     `_components/branch.css`, `<group>/<screen>.tsx`, `about-this-branch.md`, `meta.json`.
   - View ids: `stableId('branch:<branch>:view:<screen>')`. `meta.json` keeps an existing
     `studioId`, else `stableId('branch:<branch>:prototype')`, and records
     `teemay: {branch, revision, screens: {<name>: <id>}}`.
   - Write atomically: build beside the target, keep files the sync did not make (canvases), swap.
   - Refuse a target outside `src/prototypes/`, a symlinked target, and a branch name that is not a
     valid ref.
   - Export `stableId` inputs in `SOURCE.json` so the server can map branch screens to main screens
     without importing the script.
2. `web/src/design-studio/host.tsx`: allow Studio to reuse the iframe when a reviewer switches
   screens (the pilot's fix), so navigation works for every branch cut from `main`.
3. `scripts/design-studio/sync.test.mjs`: target writes only inside the target; the shared system
   is untouched; two branches get different ids and scopes; a token override in one branch's
   stylesheet is confined to its class; a canvas in the target survives a second sync; `--check`.
4. `docs/design/studio-editing.md` (the text `get_guidelines` serves: kit components, tokens,
   generated files, fixtures for new screens, what the checks require) and an update to
   `docs/design/design-studio.md`. `ci/check-teemay-app.sh` requires the guideline file.
5. `just check` and `bash ci/check-teemay-app.sh` locally; PR; merge after `ci` is green.

## 2. davidvasandani/homelab — the service

1. `apps/teemay-studio-mcp/` (Node 24, no dependencies), with `node --test` suites:
   - `lib/paths.mjs` scope and normalisation; `lib/oauth.mjs` authorization server;
     `lib/access.mjs` Access JWT verification (JWKS, audience, expiry);
     `lib/identity.mjs` people, edit group, service tokens;
     `lib/git.mjs` mirror, worktrees, locked commits, rebase, push refspec guard;
     `lib/branches.mjs` records, slugs, expiry, check freshness;
     `lib/canvas.mjs` workspace scan, `resolve_canvas`, search, registry, merge rewrite;
     `lib/github.mjs` App JWT, installation token, PR create and lookup;
     `lib/mcp.mjs` JSON-RPC and tool table; `lib/spool.mjs` jobs;
     `server.mjs` HTTP routing; `runner.mjs` project and check jobs; `admin.mjs` CLI
     (mint or revoke a service token, adopt a branch, status).
2. `pkgs/teemay-studio-mcp/package.nix`; `modules/teemay-studio-mcp.nix` (users, tmpfiles, the two
   services, credential unit, `restartIfChanged = false` on the runner, hardening, assertions that
   the edit group equals the app's operators); wire into `hosts/think/think5.nix`.
3. `terragrunt/modules/cloudflare-teemay-edge/studio-mcp.tf` and `studio-mcp.json`: bypass
   applications for the machine routes, tunnel ingress for those and for `/oauth/authorize` and
   `/studio-api/*`; `studio_mcp_publish` input, on in the environment.
4. `ci/check-teemay-studio-mcp.sh` in `deploy-invariants.yml`: the route contract is shared, the
   authorize and API paths are never bypassed, the runner has no credential, the push refspec
   guard exists. Each rule proved by a mutation.
5. `tests/teemay-studio-mcp-module.nix`: both units start, discovery answers, an unauthenticated
   `/mcp` gets 401 with the resource metadata, a read token cannot edit.
6. Retire the start-time sync and the `teemay-design-source` pin in a follow-up commit once the
   poller has been verified live (step 4.6).
7. `docs/teemay-design-studio.md`, `docs/mcp-auth-exposure-inventory.md`,
   `project-context.json`; PR; merge after CI.

## 3. davidvasandani/design-studio — branch control

1. Platform: `ModuleApp.shell?: ComponentType` rendered once in `MainNav` (rail and phone bar).
   Document it in `src/platform/context/modules.md`.
2. `src/modules/teemay-branches/`: `module.ts`, `app.tsx` with the dropdown (branch list,
   read-only and editable marks, check badge, editors, merged PR, "open preview"), a 20 s poll of
   `/studio-api/state` and a presence heartbeat. It renders nothing when the API answers 404.
   Off by default in this repository's `studio.config.json`.
3. Tests for the state reducer; `pnpm test`, `pnpm build`; screenshots; PR; merge.

## 4. Live on think5

1. Merge order: teemay, homelab, design-studio. Watch comin activate homelab on think5.
2. Reconcile the workspace: back up `main` to a branch, merge the fork commit, enable the module in
   the workspace's `studio.config.json`, create `src/prototypes/studio-branches/` with the shared
   group, restart Studio.
3. Credentials in 1Password (`Homelab` vault): GitHub App id and private key (owner step), the
   `vk-readonly` token minted by the admin CLI.
4. Adopt the pilot: fetch `studio/chris-buyer-requests` from the pilot checkout into the mirror,
   keep prototype id `xj63yrbdd2ayewjy`, project it, retire the hand projection.
5. Verify the done-when list with a real MCP client: OAuth registration and sign-in, canvas
   resolve with a known note and a second note without redeploy, read-only token refused on edit,
   wording edit visible in the preview, two branches and `main` isolated (token override, fixtures),
   failed and stale checks block handoff, handoff opens one PR with one CI run, cleanup after merge.
6. Verify the poller against a real `main` move, then retire the pin (2.6).
7. Run the restriction check and record what GitHub enforces.
8. Update the Design guide page: endpoint, sign-in steps for Claude and VK, identities, first read
   and first edit.

## 5. Pipeline tail

Fan-out reviews (stages 11–13), Codex review of each diff (14), knowledge pages in homelab and
teemay (15), PRs merged (16).

## Risks

- **GitHub plan and App creation** need the owner; handoff is built and tested against a fake
  GitHub, and exercised live only once a credential exists.
- **Chris's own Claude in Chrome** (done-when 1 and 3) can only be exercised by Chris.
- **Check runtime**: `just check` compiles Rust; the first run on think5 is slow. The shared cargo
  target makes later runs incremental.
- **Workspace merge** touches live authored state; it is backed up first and done in a quiet
  window.
