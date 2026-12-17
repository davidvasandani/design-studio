# Explicit undo for Teemay Design Studio

7e4b-design-studio-mc · 2026-12-17

## User stories and acceptance

1. P1. David asks to center dropdown text. After an interruption, an agent misreads a short reply. Both a passage edit and a whole-file save restoring an earlier version must fail with the affected commit and a pointer to revert_commit. No commit or preview job results. A genuinely new edit still works.
2. P1. An editor explicitly asks to undo a save. The agent can append one reversal containing the person's exact words. The history retains the original save. Later unrelated files stay intact. A viewer or service identity cannot do this.
3. P2. An editor opens About this branch from Studio and sees the branch's commits. One Restore action reverses the selected eligible change. Viewers can review history without being offered writes.

## Functional requirements

- FR1 Compare earlier content at the same path since the branch fork, including the starting version. Preserve no-change and stale edit errors.
- FR2 Require the person's verbatim edit instruction and separate undo words. Mark undo destructive. Instruct agents to ask first on ambiguous replies. Neither a message field nor a client hint proves consent.
- FR3 Verify identity, branch, change scope and conflicts at each write. A successful undo refreshes the preview and requires fresh checks. Never alter main or rewrite existing history.
- FR4 Show what Restore changes, the outcome and a way back to Studio. Block scripted background writes from previews.

## Success criteria

The incident fixture yields zero unintended commits. An explicit reversal yields one attributed commit. Invalid targets, read-only calls and stale restores yield zero mutations.

## Edge cases

Restore undoes one commit. Only the latest save for a file can be undone directly. When the file has changed again, show why Restore is unavailable. A later save to another file is safe. Require the full target commit on the named branch. No open questions remain.
