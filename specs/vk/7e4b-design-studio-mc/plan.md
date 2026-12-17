# Plan for explicit undo

## Technical context and sequence

Use Node and Git in homelab/apps/teemay-studio-mcp and the React module in design-studio/src/modules/teemay-branches. No new dependencies or deployment changes.

1. Exercise both save shapes in test/mcp.test.mjs. Inspect branch-local raw Git history in lib/git.mjs. Compare staged blobs against preimages and reset failed staging. Restrict inverse changes to a single scoped regular path using the parent's version.
2. Share the locked save lifecycle in lib/branches.mjs. Validate words before branch creation. Declare the two separate tool contracts in lib/mcp.mjs. Test tool discovery, ambiguity guidance, identity, target validation and preview scheduling.
3. Add a server-rendered history page and user-activated form in server.mjs and lib/history.mjs. Expose it through app.tsx. Exercise permission, escaping and restore flows in test/server.test.mjs and in a browser.
4. Update the module README, agent skill and connector runbook. Run Node tests, Studio checks, build and independent review.

## Constitution check

One tool contract for all clients. Verify OAuth editor or signed Studio identity, block viewers and service tokens, keep Git hooks off and run no preview code on the connector. Preserve original saves and display truthful errors. Exercise the existing sandbox smoke test where available and distinguish local evidence from deployment verification. No changes to settings, runner, credentials, or responsive layout authority.
