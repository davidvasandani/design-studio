# Verification on 2026-12-17

- All 68 connector tests passed locally and in the Nix app test. The Nix module contract passed. The connector invariant check caught all 42 mutations.
- A disposable NixOS VM ran the 11 MCP and HTTP tests in an unprivileged systemd oneshot with the connector's hardening block, memory and task limits, and private temporary files. All passed.
- Studio sync, link checks, module checks, formatting, all 420 tests and the production build passed with Node 24 and pnpm 12.
- In an isolated checkout with the Teemay module enabled, Chromium opened the menu, loaded the authenticated history page and reversed a save against a real local Git fixture. The fixture supplied a test Access assertion. The agent-browser executable was unavailable, so Playwright drove Chromium directly.
- The branch skill now directs exact edits and explicit undo requests to separate tools. Ambiguous replies call for clarification. Canvas notes stay outside this workflow. These were guidance walkthroughs.
- Evidence includes [before](evidence/before.png), [after](evidence/after.png), [history](evidence/history.png), [mobile result](evidence/mobile.png) and a [recording](evidence/restore.webm). This verifies local behavior. Production rollout and client approval prompts were outside the test.

Independent review prompted six regression checks. The refusal now explains when a single undo cannot reach the requested version. Restore accepts equivalent encodings of the history link and rejects other branches. A 131-commit fixture checks that the original version and restore eligibility survive a batch boundary. A separate fixture verifies that replacing a file with a directory, or the reverse, disables incompatible restores while keeping siblings eligible. The length check accepts a 4,000th Unicode character even when it occupies two UTF-16 code units. Invalid Unicode paths are refused before Node can substitute a different filename.
