# Feature Specification: Branch previews build again, and say honestly when they have not

**Feature dir**: `specs/vk/7e63-design-studio-br/`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "Design Studio branch previews fail: runner cannot prepare its stand-in workspace (setgid seed + RestrictSUIDSGID; /etc/bashrc under set -u); honest no-preview messaging in list_branches and the Branches dropdown; regression guard."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A new studio branch gets a preview (Priority: P1)

A reviewer makes a branch with `new_branch` and saves an edit with `edit_file`. Within about a minute the branch's preview URL shows the edited app, and `list_branches` reports `preview: passed`.

**Why this priority**: Previews are the whole point of studio branches. Today no newly saved branch gets one.

**Independent Test**: On think5, run `new_branch` and then `edit_file` on `web/src/styles.css`, poll `list_branches`, and open the preview URL.

**Acceptance Scenarios**:

1. **Given** a fresh studio branch, **When** a save is made, **Then** the runner prepares its stand-in workspace without errors and the preview is published within about a minute.
2. **Given** `studio/david-card-page-layout` (a branch whose previews failed for infrastructure reasons), **When** the fix is deployed, **Then** its current head builds without anyone saving again, and the Card screen shows the two-column consultant card at desktop width.
3. **Given** `studio/chris-buyer-requests`, **When** it is previewed after the fix, **Then** it still renders correctly.

### User Story 2 - A failed preview says what is true (Priority: P2)

When a preview build fails, the Branches dropdown and `list_branches` show the real error. They say that an earlier save is being shown only when one exists, and they name it.

**Why this priority**: The current message, "the preview is the save before it", sent a reviewer to a page that returned 404.

**Independent Test**: Unit tests on the connector's branch listing and the dropdown's state guard. Live, a branch whose first build failed shows the "no preview yet" wording.

**Acceptance Scenarios**:

1. **Given** a branch that has never built successfully, **When** its build fails, **Then** `list_branches` reports `preview: failed`, the real error, and that no preview exists yet. The dropdown says "No preview yet" with the error.
2. **Given** a branch whose earlier save built, **When** a later save fails, **Then** both surfaces say the preview shows the earlier save and identify it.

### User Story 3 - Checks are reported against the commit (Priority: P2)

`check_status` for a branch reports a result tied to the branch's head commit once the quiet period and the run have finished.

**Independent Test**: Call `check_status` for `studio/david-card-page-layout` after its running check finishes.

**Acceptance Scenarios**:

1. **Given** a check running for head H, **When** it finishes, **Then** `check_status` reports passed or failed for H, with its steps.

### User Story 4 - The regression cannot come back silently (Priority: P3)

A change that makes a runner folder setgid again, or reintroduces rc-file sourcing in step shells, fails a test.

**Independent Test**: Revert either fix locally and confirm a test fails.

### Edge Cases

- A host deploy re-applies tmpfiles modes while the runner keeps running, because deploys do not restart it.
- A failure caused by the runner's infrastructure must not be reported as the branch's fault. It is retried a bounded number of times.
- A preview built from a branch that existed before this change has no record of an earlier passed build. A preview whose current status is `passed` counts as shown.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The runner MUST stage a preview's stand-in workspace successfully under its systemd sandbox, including `RestrictSUIDSGID`, whatever mode the host has given its folders.
- **FR-002**: Folders the runner and executors share MUST be declared in Homelab (tmpfiles) with modes that work under the sandbox. No folder whose writer and reader share a primary group may be setgid.
- **FR-003**: Step shells MUST NOT source system or user rc files.
- **FR-004**: The connector MUST retry a preview that failed for infrastructure reasons, up to 3 times per head commit, without a new save.
- **FR-005**: `list_branches` (and the `/studio-api/state` branch entries) MUST expose which commit the live preview shows, or that none exists, alongside `preview` status and `previewError`.
- **FR-006**: The Branches dropdown MUST describe a failed preview according to FR-005 and MUST NOT claim an earlier preview exists when none does.
- **FR-007**: A test MUST cover setgid staging and the no-preview and earlier-preview listing cases. The NixOS module test MUST assert that the seed folder is not setgid.

### Key Entities

- **Branch record**: holds `projection` (the latest preview job: commit, status, error, attempt) and `shown` (the commit last published successfully).
- **Branch listing entry**: `preview`, `previewError` and `previewShows` (a commit, or `null`).

## Success Criteria *(mandatory)*

- **SC-001**: `new_branch` followed by `edit_file` gives `preview: passed` within about 60 s on think5.
- **SC-002**: The 4 failed david-card-page-layout preview jobs are followed by a passing one for head 4920568a after deploy.
- **SC-003**: No dropdown or `list_branches` text refers to an earlier save for a branch that has never built.

## Clarifications

### Session 2026-12-12
- Q: Should the preview URL be hidden while no preview exists? → A: No. It stays listed, because it is where the preview will appear, and `previewShows: null` plus the message tell the truth about it. Hiding it would also break the dropdown's "current branch" detection.
- Q: How is "an earlier save" identified? → A: By its 12-character commit, the same short form `list_branches` uses elsewhere.
- Q: What does "infrastructure failure" cover? → A: Exactly the runner's existing `infrastructure: true` flag (an exception in the supervisor, not a non-zero exit from the branch's sync). Those failures are retried, up to 3 attempts per head. A failure in the sync itself is the branch's and is not retried until main moves or a new save.
- Q: Does `check_status` need a change? → A: No code change. It was "not checked yet" during the 3-minute quiet period and the run itself, and checks use their own scratch folder, which this bug does not affect. Verify it live.
