# Data model

State lives in `/var/lib/teemay-studio-mcp/state/*.json`, each file replaced atomically.

## Identity (derived, not stored)
`{ kind: 'person', email, canEdit }` or `{ kind: 'service', name, scope: 'read' }`.

## oauth.json
`clients{ id → {redirect_uris, name, created} }`, `grants{ id → {client, email, refreshHash,
accessHash, accessExp, lastUsed} }`. Tokens are stored hashed. Codes and transactions are in memory.

## service-tokens.json
`{ name → {hash, scope: 'read', created} }`.

## branches.json
```
{ "<branch>": {
    slug, owner, created, lastSave, head, base,
    editable,                       // studio/* only
    prototypeId,                    // Studio id of the preview
    projection: {commit, status, error?},
    check: {commit, base, status: queued|running|passed|failed, steps[], finished}?,
    handoff: {commit, pr: {number, url}, pushedAt}?,
    state: active|handed-off|merged|expired
} }
```
Transitions: active → handed-off (push + PR) → merged (PR merged; worktree removed) ; active →
expired (30 days since `lastSave`; worktree removed). A check is *fresh* when `check.commit ==
head`; handoff additionally needs `check.base == main`.

## presence (memory)
`branch → email → {lastSeen, via: 'studio'|'mcp'}`; entries older than 90 s are dropped.

## canvases.json
`{ "<canvas studioId>": {branch, firstSeen, screens: [name], merged?: {pr, url, at}} }`.

## Spool (`/var/lib/teemay-studio-mcp/spool`)
`jobs/<id>.json {id, kind: project|check, branch, commit, base?, target?}` written by the server;
`results/<id>.json {id, status, steps[{name, status, seconds, logTail}], error?}` and
`logs/<id>.log` written by the runner.
