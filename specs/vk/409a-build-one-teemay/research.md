# Research

| Decision | Rationale | Alternatives rejected |
| --- | --- | --- |
| Serve the MCP on the Studio hostname by path | Studio's module can call the API same-origin under the existing Access session; one Access application keeps its audience | A second hostname: cross-origin calls through Access need CORS and a second login |
| Own OAuth server, identity from the Access JWT at `/oauth/authorize` | Proven in `pkgs/google-docs-mcp/oauth/server.mjs`; Claude and VK both do dynamic registration; "MCP users sign in as themselves" | Cloudflare's managed OAuth for Access (not available for path-scoped MCP on this account); static bearer for people (no per-user identity) |
| Static read-scope service token for VK | A VK task is non-interactive; a token the service issued is a verified identity | VK's interactive OAuth: binds every task to one person's edit rights |
| Separate runner user, jobs through a spool directory | Branch code (`screens.mjs` is imported by the sync; tests) must not run beside the GitHub credential (constitution IX) | Running sync in the server; bubblewrap inside one user (same uid can read the other's files) |
| Runner works from `git archive` of an exact commit | Checks are tied to a commit by construction; the runner needs no write access to Git | Running checks inside the shared worktree: racing saves, hooks |
| Projection is real files in the workspace | Studio's import guard resolves real paths (homelab KB) | Symlink to the worktree |
| Branch previews under their own contributor folder `studio-branches` | One group-writable directory; the rest of the workspace stays read-only to the runner | Writing under `teemay-studio/`: write access to a directory holding authored prototypes |
| Plain branch stylesheet scoped by a generated class | The pilot needed PostCSS in the workspace to undo CSS-module hashing; a unique class needs none | CSS modules |
| Shared `web/node_modules` keyed by lockfile hash, shared cargo target | "Shared dependencies"; a cold Rust build per branch is minutes | Per-branch installs |
| Polling `git ls-remote` every 60 s | Asked for; no inbound webhook to expose | Webhook |
| GitHub App with per-request narrowed installation tokens | Short-lived, repository-scoped, PRs attributed to the App | Fine-grained PAT (long-lived, tied to a person); deploy key (cannot open a PR) |
| Module-contributed shell control in Studio | The shell has no slot; one optional field keeps upstream merges small | Patching Teemay UI into `MainNav` directly |

## Verified facts

- `gh api repos/teemayhq/teemay/rulesets` and `.../branches/main/protection` → 403, free plan.
- teemay `ci.yml` triggers: `pull_request`, push to `main`.
- Operators: `hosts/think/think5.nix` `services.teemay.admins`, `adminDomains`.
- Canvas format and id rules: `src/platform/modules/canvas/format.ts`,
  `src/platform/core/resourceIdentity.ts`.
