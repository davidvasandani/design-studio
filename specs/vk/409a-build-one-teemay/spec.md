# Feature Specification: Teemay Design Studio MCP

**Feature dir**: `specs/vk/409a-build-one-teemay/`

**Created**: 2026-12-09

**Status**: Draft

**Input**: User description: "Teemay Design Studio MCP for canvas reads and branch-backed edits (VAS-1313)"

## User Scenarios & Testing

### User Story 1 - Read a design (Priority: P1)

A Claude reviewer or a fresh VK task is given a Teemay canvas link. It asks the connector for the
canvas and gets back the title, each note word for word, and the screens the notes sit with.

**Why this priority**: review notes are the input to every change; today they are retyped.

**Independent Test**: save a canvas with a known note beside a known screen, resolve its link with
a read-only identity, compare the text.

**Acceptance Scenarios**:

1. **Given** a saved canvas with a note on a screen, **When** its link is resolved, **Then** the
   title, the note verbatim, and that screen's name are returned.
2. **Given** a second note is saved, **When** the link is resolved again, **Then** the new note
   appears without any redeploy.
3. **Given** two prototypes with similar names, **When** searching by name, **Then** each result
   carries enough context (owner, prototype, branch, link) to tell them apart.
4. **Given** a link to a missing canvas or an unsupported address, **When** resolved, **Then** the
   error says what was wrong and what to try.
5. **Given** no credential, or a path outside the allowed scope, **When** a read is attempted,
   **Then** it is refused and no file content is disclosed.

### User Story 2 - Edit on a branch and see it live (Priority: P1)

Chris, from his own Claude in Chrome beside Studio, asks for buyer wording to change. The
connector creates a `studio/*` branch, saves the edit as a commit under his name, and the branch
preview in Studio shows it.

**Why this priority**: it removes the developer who re-implements the reviewer's notes.

**Independent Test**: as an editor, change a string, open the branch preview, see the string;
confirm `main` and another branch still show their own.

**Acceptance Scenarios**:

1. **Given** an editor on `main`, **When** a first edit is requested, **Then** a
   `studio/<user>-<slug>` branch is created and its name and preview link are returned.
2. **Given** a save, **Then** it is one local commit authored by the signed-in person with their
   request as the message, and the preview updates without a build.
3. **Given** two people on one branch, **When** both save the same file from the same starting
   point, **Then** the second is told about the conflict and nothing is overwritten.
4. **Given** a read-only identity (a VK task, a non-operator), **When** it calls an edit tool,
   **Then** the server refuses.
5. **Given** a path outside `web/src/**`, `web/e2e/fixtures/**` and `web/e2e/screens.mjs`,
   **Then** read, search and edit all refuse it.
6. **Given** a branch that overrides a theme token, **Then** only that branch's preview changes.
7. **Given** a developer branch, **Then** it can be previewed and is never editable.

### User Story 3 - Check and hand off (Priority: P2)

After edits go quiet the branch is checked locally. Chris asks to send it to the developers and
gets one pull request link.

**Why this priority**: it turns a reviewed preview into a mergeable change with one CI run.

**Independent Test**: break a test on a branch, see handoff refused with the failing log; fix it,
hand off, see one PR and one CI run.

**Acceptance Scenarios**:

1. **Given** edits stopped, **Then** the three checks run locally and the result is tied to the
   checked commit and shown as a badge on the branch.
2. **Given** a failed or stale check, **When** handoff is requested, **Then** it is refused with
   what to fix.
3. **Given** a green check on the branch rebased on current `main`, **When** handoff is requested,
   **Then** the branch is pushed once and one PR is opened; asking again returns the same PR.
4. **Given** the PR merges, **Then** the branch and its worktree are removed, and a canvas made on
   it still opens, shows main's screens and names the merged PR.
5. **Given** 30 days without edits, **Then** the branch expires.

### User Story 4 - Studio shows branches (Priority: P2)

Studio opens on read-only `main`. A dropdown lists every branch with its state.

**Acceptance Scenarios**:

1. **Given** Studio is open, **Then** the dropdown lists every repository branch, marks which are
   editable, and shows each checked branch's badge.
2. **Given** two people on one branch, **Then** each sees the other listed as editing.
3. **Given** `main` moves, **Then** Studio's main screens follow within about a minute.

### Edge Cases

- A branch whose source the projection cannot scope (unsupported CSS) keeps its previous preview
  and reports the error on the save.
- A rebase conflict at handoff is reported with the conflicting files; nothing is pushed.
- The server restarts mid-check: the check is re-queued for the same commit.
- A branch name supplied by a client contains characters a ref cannot hold.
- A canvas embeds screens from two branches.

## Requirements

### Functional Requirements

- **FR-001**: Resolve a saved canvas URL to its title, verbatim notes and associated screens.
- **FR-002**: Search prototypes and canvases by name with disambiguating context.
- **FR-003**: Actionable errors for missing canvases and unsupported links.
- **FR-004**: Every caller is identified by a credential the service verified; unauthenticated and
  out-of-scope reads are refused without revealing content.
- **FR-005**: Editing is allowed only to the annotation-button group, checked on the server for
  every edit call; VK read clients are read-only.
- **FR-006**: `new_branch` or a first edit from `main` creates `studio/<user>-<slug>` with its own
  worktree and returns the branch and preview URL.
- **FR-007**: Only `studio/*` branches are editable; all other branches are read-only.
- **FR-008**: `get_guidelines`, `read_file`, `search` and `edit_file` operate only within
  `web/src/**`, `web/e2e/fixtures/**` and `web/e2e/screens.mjs`.
- **FR-009**: Each save is a local commit under the signed-in user's identity with their request
  as the message.
- **FR-010**: Concurrent saves are serialised or reported as conflicts.
- **FR-011**: On save the branch's source, fixtures, screen list and scoped stylesheet reach its
  preview without a build; the shared system stays on `main`.
- **FR-012**: Checks run after edits go quiet; `check_status` returns the result for a named
  commit with failure logs; the dropdown shows it.
- **FR-013**: `send_to_dev` rebases on `main`, requires green checks on that revision, pushes once,
  opens one PR, and is idempotent.
- **FR-014**: After merge the branch and worktree are removed; branches expire after 30 days idle.
- **FR-015**: `main` is polled every minute and re-synced when it moves.
- **FR-016**: A canvas records its branch, renders that branch's screens by stable screen-name
  identity, and after merge falls back to `main` and names the PR.
- **FR-017**: People on a branch can see who else is editing.
- **FR-018**: Users never hold Git credentials; the service's credential is limited to pushing
  `studio/*` and opening PRs as far as the platform allows, and the effective limits are verified
  and recorded.
- **FR-019**: Browser sign-in to Studio is unchanged.
- **FR-020**: The Design guide lists the endpoint, sign-in steps, identities and a first read and
  edit.

### Key Entities

- **Identity**: a person (email, can-edit) or a service token (name, read scope).
- **Branch record**: name, slug, owner, head commit, last save, check result, PR, state
  (active, handed off, merged, expired).
- **Check result**: commit, status, per-step outcome and log tail.
- **Canvas record**: canvas id, branch, screens by name, merged PR.

## Success Criteria

### Measurable Outcomes

- **SC-001**: A known note is returned verbatim with its screen by both a Claude client and a
  read-only token.
- **SC-002**: A wording edit is visible in the branch preview within 30 seconds of the save.
- **SC-003**: A handoff produces exactly one PR and one CI run.
- **SC-004**: A read-only identity's edit and push attempts all fail.
- **SC-005**: After merge, no branch or worktree remains and the canvas still opens.

## Assumptions

- Chris's Claude in Chrome can add a custom connector.
- The annotation-button group is the app's operator list (the two founders and teemay.org).

## Clarifications

Session 2026-12-09. No answers were supplied; each item records the working decision.

- **What is the annotation-button group?** The app's operators: `services.teemay.admins` and
  `adminDomains` in homelab. Resolved from teemay `specs/vk/074a-restrict-sitepin`.
- **What counts as "edits go quiet"?** Three minutes without a save on the branch.
- **What is a stale check?** One whose commit is not the branch head, or whose base is not current
  `main` at handoff.
- **What does the VK identity look like?** A service token named `vk-readonly` with read scope,
  issued by the service and held in 1Password.
- **Which branches can be previewed?** Every repository branch, on demand; only `studio/*` is kept
  projected continuously.
- **Does a canvas on a merged branch move?** Yes. It is kept in the workspace, its screens are
  re-pointed at main's screens of the same names, and the record names the PR.

## Open questions

1. GitHub cannot protect `main` or confine a credential on the free plan. Working decision:
   confinement on think5 (push refspec guard, credential isolated from branch code), reported as
   "not enforced by GitHub" until the owner upgrades the plan. Asked on VAS-1313.
2. The GitHub App must be created by an organisation owner. Working decision: build and test
   handoff against a fake GitHub; live handoff waits for the credential. Asked on VAS-1313.
