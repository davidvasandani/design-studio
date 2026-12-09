# Prior knowledge for VAS-1313

Read-only recall from three knowledge bases on 2026-12-09. design-studio has no knowledge base
(first task there); the relevant pages are in homelab and teemay.

## homelab `knowledge-base/` and `docs/knowledge-base/`

- **teemay-design-studio.md**: the workspace is user-authored state. Seed once, keep Git ancestry
  and untracked content, refuse symlinked workspaces. `node_modules` must sit physically inside the
  workspace because Studio's import guard compares resolved paths; a symlinked dependency tree
  breaks imports. The workspace lockfile must match the packaged closure. *Applies:* branch
  previews must be real files inside the workspace, never symlinks to a worktree.
- **oauth-only-mcp-clients-at-the-edge.md** and the `mcp-oauth-access` skill: an OAuth-only client
  needs the resource, registration, token and the two `.well-known` documents reachable without
  Access, limited to published connector ranges; `/oauth/authorize` and `/` are never bypassed.
  Each CI rule is proved by a mutation that makes it fail. The `main` apply run of terragrunt shows
  red for an unrelated certificate pack; read the environment's own apply output.
- **per-account-oauth-for-a-stdio-mcp.md**: identity comes from the token, never from an Access
  header on the machine path; use a `__Host-` SameSite=Strict cookie for consent; verify live
  without a real client.
- **teemay-wiki.md** (Vibe Kanban MCP section) and teemay **connecting-claude-to-docmost.md**: the
  edge and the origin read one JSON route contract
  (`terragrunt/modules/cloudflare-teemay-edge/docmost-mcp.json`). VK registers and discovers from
  its coordinator, so its egress (think2) must be in the list. Anthropic's range is
  `160.79.104.0/21`.
- **activation-restarts-and-in-flight-work.md**, **deploy-restart-gaps-for-request-serving-units.md**:
  `switch-to-configuration` stops changed units before activation scripts run. A unit doing long
  work (here: a check run) needs `restartIfChanged = false` plus its own convergence, or the
  deploy kills the run. A `systemctl restart` in an activation script needs `daemon-reload` first.
- **agent-browsers-through-cloudflare-access.md**, **path-scoped-access-service-token.md**: how a
  non-interactive client is admitted (service token or source range) and how VK executors receive
  secrets (`executorSecretRefs`).
- Secrets: 1Password Connect through a `*-credentials` unit and `LoadCredential`
  (`modules/google-docs-mcp.nix`); `ci/check-dynamicuser-op-credential.sh` guards the pattern.

## teemay `knowledge-base/`

- **repository-configuration-on-a-free-private-plan.md**: no branch protection or rulesets on the
  private repo (API 403). Nothing in GitHub requires a green check before a merge. A cancelled
  `main` run is never released. *Applies:* the credential cannot be confined by GitHub today; the
  spec records this as an owner decision.
- **spending-fewer-actions-minutes.md**: `ci` runs on `pull_request` and on push to `main` only;
  one run per PR push. *Applies:* keep saves local, push once at handoff.
- **hosting-a-third-party-client-contract.md** and `specs/vk/074a-restrict-sitepin`: the annotation
  launcher is shown to operators only (`Actor::is_operator`: a listed admin or admin domain).
  *Applies:* this is the "annotation-button group".
- **admins-by-email-domain.md**: teemay.org is admitted only through Google sign-in, so the domain
  proves the account.
- `docs/design/design-studio.md`: the sync contract (what is generated, the CSS scoping rules, React
  as the only package, stable ids from screen names).

## Not found

No page covers git worktrees shared between people, check runners outside Actions, or GitHub App
installation tokens for a service. Those are new here and are candidates for stage 15.
