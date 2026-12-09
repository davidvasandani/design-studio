# Technical spec: Teemay Design Studio MCP (VAS-1313, `vk/409a-build-one-teemay`)

## Goal

One MCP endpoint on `design.teemay.org` that lets a signed-in person read canvases and edit real
Teemay app source on a `studio/*` branch, see it live in Studio, and hand it off as one green PR.
Claude reviewers and VK tasks use the same endpoint read-only.

## What exists today (surveyed 2026-12-09)

- **Studio** (`teemay-design-studio.service`, think5, Vite dev server on `127.0.0.1:8114`) serves a
  Git workspace at `/var/lib/teemay-design-studio/workspace`. Identity is the server's git config:
  every browser is the same contributor. No code reads Access headers, branches or worktrees.
- **Canvases** are `<name>.excalidraw` files in a prototype folder. Notes are `text` and
  `stickynote` elements (`text`/`originalText`). Screens are `embeddable` elements whose `link` is
  `/prototypes/<prototype studioId>/artifacts/<artifact studioId>`. Ids are 16 Crockford base32
  characters: `meta.json` (prototype), `@studio-id` comment (`.tsx`), frontmatter (`.md`),
  top-level `studioId` (`.excalidraw`).
- **Sync**: `teemayhq/teemay scripts/design-studio/sync.mjs` writes the shared system
  (`src/systems/teemay/source`, `styles/theme.css`) and the `teemay-app` prototype, one view per
  screen in `web/e2e/screens.mjs`, ids hashed from the screen name. It runs once per Studio start
  from the pinned flake input `teemay-design-source`.
- **Pilot**: `studio/chris-buyer-requests` (`261cf6f`) in
  `/var/lib/vibe-kanban/teemay-pilots/e913/buyer-requests`, projected by hand (`project.py`) into
  `src/prototypes/teemay-studio/buyer-requests-pilot` (studioId `xj63yrbdd2ayewjy`) with its own
  copy of the source and a stylesheet nested under a branch class.
- **Edge**: `terragrunt/modules/cloudflare-teemay-edge`. `design.teemay.org` is one all-path Access
  application. The Docmost connector (`docmost-mcp.tf`/`.json`) is the precedent: exact machine
  routes bypassed for Claude's and VK's egress ranges, consent left behind Access.
- **Annotation-button group**: the app's operators, `services.teemay.admins` plus
  `services.teemay.adminDomains` in `hosts/think/think5.nix` (teemay `Actor::is_operator`).
- **CI**: teemay `ci.yml` runs on `pull_request` and on push to `main` only. A pushed `studio/*`
  branch costs nothing; an opened PR costs one run.
- **GitHub plan**: teemayhq is on the free plan. The rulesets and branch-protection APIs return
  403 for the private repo, so `main` cannot be protected and no credential can be confined to
  `studio/*` by GitHub today.

## Architecture

Three principals on think5, so that code from a branch never runs beside a credential.

| Unit | User | Does | Can not |
| --- | --- | --- | --- |
| `teemay-design-studio` (exists) | `teemay-design-studio` | Vite; owns the workspace | — |
| `teemay-studio-mcp` (new) | `teemay-studio-mcp` | HTTP: OAuth, MCP, Studio API. Owns the bare mirror, worktrees and state. Commits, fetches, pushes, opens PRs. Never executes branch code | Write the workspace |
| `teemay-studio-runner` (new) | `teemay-studio-runner` | Executes branch code: projection (sync) and the three checks, from an export of an exact commit | Read the GitHub credential or OAuth state; write the repository |

The server and runner talk through a spool directory: the server drops a job (`project` or
`check`, with a commit), the runner writes a result and a log. The runner is the only writer of
`workspace/src/prototypes/studio-branches/` (mode 2770, group `teemay-design-studio`, so Studio can
still save a canvas there).

### Server (`homelab apps/teemay-studio-mcp`, dependency-free Node 24)

- **OAuth authorization server** on the Studio hostname, modelled on
  `pkgs/google-docs-mcp/oauth/server.mjs`: RFC 9728 and 8414 discovery, dynamic registration,
  PKCE S256, rotating refresh tokens, opaque tokens bound to one email. `/oauth/authorize` stays
  behind the Studio Access application; the server verifies `Cf-Access-Jwt-Assertion` (team JWKS,
  Studio audience) and takes the email from it. Nothing trusts a bare header.
- **Identities**: a person (email from Access). `canEdit` is membership of the annotation-button
  group, evaluated on every call from Nix-supplied config. Service tokens are minted by an admin
  CLI with scope `read`; `vk-readonly` is one. A read token gets a 403 from every edit tool.
- **MCP** (streamable HTTP, stateless JSON responses) at `/mcp`. Tools:
  - Read: `resolve_canvas(url)`, `search(query)` over prototypes and canvases, `list_branches`,
    `get_guidelines`, `read_file`, `search_files`, `check_status`.
  - Edit: `new_branch`, `edit_file`, `send_to_dev`.
- **Studio API** at `/studio-api/*` (behind Access, same origin as Studio): `state` (me, branches,
  badges, editors), `presence` heartbeat, `preview` (project a developer branch on demand).
- **Git**: a bare mirror of teemayhq/teemay fetched read-only; one worktree per `studio/*` branch
  under `worktrees/`. Saves take a per-branch lock; `edit_file` carries the file's `base` hash and
  is refused with a conflict when the file moved. Each save is one commit authored by the signed-in
  person, with their request as the message.
- **File scope**: `web/src/**`, `web/e2e/fixtures/**`, `web/e2e/screens.mjs`. Paths are normalised,
  symlinks refused, checked before any file is opened, and errors never include file contents.
- **Lifecycle**: `git ls-remote` for `main` every 60 s; when it moves, fetch, re-project `main`
  and mark branch checks stale. A branch is removed with its worktree when its PR merges, or after
  30 days without a save.
- **Handoff**: `send_to_dev` rebases on current `main`, requires a green check on the rebased
  commit (otherwise it queues one and says so), pushes once, opens one PR, stores the PR on the
  branch record. A retry returns the stored PR.

### Runner

For a commit: `git archive` into scratch, link the shared `web/node_modules` (keyed by the
lockfile hash) and the shared cargo target, then either:

- **project**: run **main's** `sync.mjs --target` on the export and swap the result into
  `studio-branches/<slug>/`. No build.
- **check**: `bash ci/check-teemay-app.sh`, `just check`, `npm run test:e2e`, one branch at a time
  (the browser tests bind port 4173). The result is `{commit, status, steps, log tails}`.

Checks start after 3 minutes without a save.

### Sync (`teemayhq/teemay`)

`sync.mjs` gains a per-branch output target: `--target <prototype dir> --branch <name>` writes the
branch's source, fixtures, screen views and a stylesheet scoped under a branch class into that one
prototype and nothing else. View ids hash `<branch>:<screen name>`; `meta.json` carries
`teemay: {branch, revision}` and keeps an existing `studioId`. Without `--target` it behaves as
today. A new `docs/design/studio-editing.md` is the guideline text `get_guidelines` returns.

### Studio UI (`davidvasandani/design-studio`)

A small platform change: modules may contribute a shell control. A `teemay-branches` team module
uses it for the branch dropdown (every branch, editable or read-only, check badge, who is editing,
merged PR) and reads `/studio-api/state`. It is inert when the API is absent, so the personal
Studio is unaffected.

### Canvases and branches

The server keeps a registry: canvas `studioId` → branch, recorded when a canvas is first seen in a
branch prototype or embedding a branch screen. On cleanup, canvases are moved out of the branch
prototype before it is deleted, their embeds rewritten to main's ids for the same screen names,
and the registry entry gains the merged PR. `resolve_canvas` returns the branch, its state and the
PR.

### Edge and hosting (`homelab`)

- `studio-mcp.json`: one route contract read by both the edge module and the Nix module.
  Bypassed for Claude's and VK's ranges: the two `.well-known` documents, `/oauth/register`,
  `/oauth/token`, `/mcp`. Behind Access: `/oauth/authorize`, `/studio-api/*`.
- `modules/teemay-studio-mcp.nix`: users, units, hardening, the credential unit (1Password
  Connect), assertions; `ci/check-teemay-studio-mcp.sh` invariants; NixOS test.
- The `teemay-design-source` pin and the start-time sync are retired once the poller is verified.

### GitHub credential

A GitHub App installed on teemayhq/teemay only, with `contents: write` and
`pull_requests: write`; the server mints installation tokens narrowed to that repository. Two
things need the owner and are not available to an agent:

1. Creating the App (a browser confirmation by an organisation owner).
2. Confinement to `studio/*` and a protected `main` need rulesets, which need a paid GitHub plan
   for a private repository.

Until then the server is the confinement: the only push it can express is
`<sha>:refs/heads/studio/<name>`, and the runner cannot reach the credential. The verification
script reports what GitHub itself enforces, and will say "not enforced by GitHub" until the plan
changes.

## Out of scope

A VK agent that picks up red branches; a webhook for `main`; any change to the personal Studio.

## Verification

Unit tests for the server (scope, locks, conflicts, OAuth, token scopes, canvas resolution),
`sync.test.mjs` for the target, a NixOS module test, then live on think5: the done-when list from
the task, with a Claude client and a read-only token standing in for Chris and VK where a person
is required.
