# Tasks for 7e4b-design-studio-mc

Connector paths are relative to homelab/apps/teemay-studio-mcp. Module paths are relative to design-studio/src/modules/teemay-branches. Each layer follows the preceding one.

## 1. Regression and guarded saves
- [x] T001 Cover incident, discovery, identity and explicit undo in test/mcp.test.mjs.
- [x] T002 Guard both save shapes and implement scope-checked Git reversal in lib/git.mjs.
- [x] T003 Share save bookkeeping and publish the new MCP contract in lib/branches.mjs and lib/mcp.mjs. Migrate test/server.test.mjs.

## 2. Human recovery
- [x] T004 [P] Render history and enforce browser and server gates in lib/history.mjs and server.mjs. Exercise test/server.test.mjs.
- [x] T005 [P] Link history from the branch menu in app.tsx and inspect its rendered behavior.

## 3. Guidance and validation
- [x] T006 [P] Update homelab/docs/teemay-studio-mcp.md.
- [x] T007 [P] Refresh module README.md and skills/use-teemay-branches/SKILL.md.
- [x] T008 Verify connector tests, Studio checks and build. Record evidence in verification.md.
