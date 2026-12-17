---
name: use-teemay-branches
description: Explain app branches and their previews in a studio that has the Branches control, and where edits to a previewed app are made.
---

Read this module's README ([src/modules/teemay-branches/README.md](../../README.md)).

- The prototypes under `src/prototypes/studio-branches/` are previews of an app's Git branches. Their screens and
  `_components/` are generated from the branch on every save. Do not edit them here: the next save replaces them.
- To change a previewed screen, change the app on its `studio/*` branch through the Design Studio connector
  (`edit_file`), or in the app's repository. `main` and developers' branches are read-only.
- A canvas or note a person adds to a branch's prototype is theirs and is kept, including after the branch merges.
- The branch menu on the rail lists every branch, which are editable, each one's checks and pull request.
- Quote the person's exact editing instruction in `user_message_verbatim`. If an edit would restore an earlier file
  version, leave it alone. A short reply after an interruption, or one that could refer to several things, needs clarification.
- Use `revert_commit` only when the person explicitly asks to undo the selected save. Give the branch, full commit ID
  and their exact `user_words`. Editors can also choose **About this branch** in the branch menu and restore a save directly.
