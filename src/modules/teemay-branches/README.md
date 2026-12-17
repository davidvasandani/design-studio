# Branches

A control on the main rail for a studio that previews an app's Git branches. It is written for Teemay's studio
(design.teemay.org), where the Design Studio connector keeps one prototype per `studio/*` branch.

- `module.ts` says what it is.
- `app.tsx` is the control: a rail button showing the branch of the open preview, and a menu of every branch.
- `state.ts` works out what to show from the connector's answer; `state.test.ts` tests it.
- [Use Branches](skills/use-teemay-branches/SKILL.md) is its guidance for agents.

## Contract

The module reads `GET /studio-api/state` on the studio's own origin every 20 seconds while the tab is visible:

```
{ me: { email, name, canEdit }, main, handoffReady,
  branches: [{ name, editable, state, previewUrl?, check?, editors?, pr?, preview?, previewError?, previewShows? }] }
```

`previewShows` is the commit the live preview shows, or `null` when the branch has never built. When `previewError` is
set, the menu says the earlier save is showing only if `previewShows` names one, and otherwise that there is no preview yet.

It posts `{ branch }` to `/studio-api/presence` every 30 seconds while someone who may edit has a studio branch's
preview open, and `{ branch }` to `/studio-api/preview` when a developer's branch is chosen. If `/studio-api/state`
answers 404, the module stops asking and draws nothing, so it is safe to enable in a studio with no connector. Any
other failure is treated as passing: what is shown stays and the next refresh asks again. The control stores no local state between visits.

Choose **About this branch** under a live Studio branch to open the connector's history page
(`GET /studio-api/history?branch=…`). **Restore** undoes one save in a new commit. **Undo addition**
removes a newly added file. Both take effect immediately. The page offers these actions only to editors
and only for the latest eligible save to each file. A form posts to `/studio-api/restore` and the
connector checks the signed-in editor and the selected save again before committing.

The server side is in the homelab repository (`apps/teemay-studio-mcp`, `docs/teemay-studio-mcp.md`).

It needs `ModuleApp.shell` and `railButtonClass`, which this repository's platform has from the commit that
added this module. `requires` names the platform release that commit is built on (0.6.1), because the
platform's version is upstream's to set; a studio on an earlier commit of 0.6.1 cannot load it.
([module contract](../../platform/context/modules.md))
