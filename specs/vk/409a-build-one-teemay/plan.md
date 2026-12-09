# Implementation Plan: Teemay Design Studio MCP

**Feature dir**: `specs/vk/409a-build-one-teemay/` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

## Summary

A Node service on think5 serves OAuth, an MCP endpoint and a small Studio API on
`design.teemay.org`. It keeps a mirror of teemayhq/teemay with one worktree per `studio/*` branch,
commits saves under the caller's identity, and hands a separate unprivileged runner the jobs that
execute branch code: projecting a branch into Studio (teemay's `sync.mjs` with a new per-branch
target) and running the three checks. Studio gains a module-contributed branch control.
Step-by-step order is in [implementation-plan.md](implementation-plan.md).

## Technical Context

**Language/Version**: Node 24 (service, runner, sync), TypeScript/React 19 (Studio module), Nix
(module, test), HCL (edge)
**Primary Dependencies**: none new. The service uses Node's standard library only, like
`homelab/pkgs/google-docs-mcp/oauth/server.mjs`
**Storage**: JSON files under `/var/lib/teemay-studio-mcp/state` written atomically; Git
**Testing**: `node --test` (service, sync), Studio's `pnpm test`, a NixOS VM test, live checks
**Target Platform**: NixOS on think5 behind the Teemay Cloudflare tunnel
**Project Type**: service + CLI script + web module + infrastructure
**Performance Goals**: a save reaches the preview in under 30 s; `main` followed within 60–90 s
**Constraints**: 2,000 Actions minutes a month (no CI before handoff); 16 GB host shared with other
services (one check at a time); browser tests bind port 4173
**Scale/Scope**: a handful of people, tens of branches

## Constitution Check

| Principle | How the plan honours it |
| --- | --- |
| I Clarity | One process per responsibility; flat modules in `apps/teemay-studio-mcp/lib` |
| II Test the contract | Contracts in `contracts/`; each has a unit test and a live check in quickstart |
| III Small steps | Three PRs; the pin is retired only after the poller is verified |
| IV One MCP contract | One endpoint and tool table for Claude and VK; scope differs by token only |
| V, VI, VII | Not applicable (VK settings, layout chrome, bundled catalog) |
| VIII Verified identity | Access JWT verified against JWKS and audience; tokens issued by the service; every edit tool re-checks `canEdit` |
| IX Untrusted code | Runner user has no credential and read-only Git; GitHub cannot confine the credential on this plan, recorded with the compensating control (open question 1) |
| X Authored work | Sync target keeps files it did not make; saves carry a base hash; cleanup moves canvases |

No violations to justify. IX carries a recorded platform limit.

## Project Structure

```text
teemay/
  scripts/design-studio/sync.mjs, sync.test.mjs      per-branch target
  web/src/design-studio/host.tsx                     screen switching
  docs/design/studio-editing.md, design-studio.md    guidelines
  ci/check-teemay-app.sh                             requires the guideline file

homelab/
  apps/teemay-studio-mcp/{server,runner,admin}.mjs, lib/*.mjs, test/*.test.mjs
  pkgs/teemay-studio-mcp/package.nix
  modules/teemay-studio-mcp.nix
  hosts/think/think5.nix
  terragrunt/modules/cloudflare-teemay-edge/studio-mcp.{tf,json}
  terragrunt/environments/cloudflare-teemay/terragrunt.hcl
  ci/check-teemay-studio-mcp.sh, .github/workflows/deploy-invariants.yml
  tests/teemay-studio-mcp-module.nix
  docs/teemay-design-studio.md, docs/teemay-studio-mcp.md

design-studio/
  src/platform/app/modules.ts, src/platform/app/shell/MainNav.tsx   shell slot
  src/modules/teemay-branches/{module.ts,app.tsx,state.ts,state.test.ts}
```

## Phases

- **0 Research**: [research.md](research.md).
- **1 Design**: [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md).
- **2 Tasks**: `tasks.md` (next stage).
