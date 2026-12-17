<!--
SpecKit project constitution.
Edit this to capture the non-negotiable principles every feature must honor.
The Specify / Plan / Analyze stages read this file and check work against it.
-->

# Project Constitution

## Core Principles

### I. Clarity over cleverness
Code and specs are written to be read. Prefer the obvious solution; justify any
non-obvious one in the spec.

### II. Test the contract
Every feature defines how we will know it works (acceptance criteria) before it
is implemented. No feature is "done" without a checkable validation.

### III. Small, reversible steps
Ship the smallest change that delivers value. Avoid speculative generality.

### IV. One MCP contract for all agents
Shared MCP server configuration has one canonical definition and is adapted to
each agent's native config format at the boundary. Agent-specific exceptions must
be documented in the spec, preserve the shared behavior, and include validation
for each affected agent.

### V. Settings host scope is a data boundary
Host-specific Settings features must bind reads, writes, cache keys, and draft
state to the Settings-selected host. Specs must identify whether a Settings
section is local-only, remote-only, or host-scoped, and host-scoped work must
validate that switching hosts cannot show stale data or mutate the wrong
machine.

### VI. Responsive layout state owns layout chrome
Controls that are present only for a desktop, mobile, local, remote, or other
layout mode must use that mode's canonical state as the visibility authority.
Secondary environment or device signals may be retained as defense in depth, but
they must not contradict the selected layout. Specs that alter layout-specific
chrome must identify the owning layout signal and validate mismatches between
layout state and environment detection.

### VII. Bundled executable entries install what they advertise
Bundled catalog entries that cause a user's machine to execute third-party or
forked code must make provenance explicit and testable. The executable source
must match the advertised metadata, use an immutable reviewed version instead of
a moving branch or `latest` when a fork or non-obvious build is required, and
record the verification or audit control that keeps the pin honest. Specs that
change such entries must update the catalog, source constants, dependency
automation, and user documentation together, or record a deliberate exception
with its threat, detection path, and reopening trigger.

### VIII. Identity is verified, authority is checked at the server
A service acts for a person only on an identity it verified itself (a signed
assertion or a token it issued), never on a bare header or a client's claim.
Every state-changing operation re-checks the caller's authority on the server,
including for read-only clients, and a refusal reveals no protected content.
Specs must name each identity, what it may do, and the test that proves a
lesser identity is refused.

### IX. Untrusted code never runs beside a credential
Code that a reviewer or a branch can change (tests, build scripts, screen lists)
runs under a principal that cannot read deployment credentials or write the
repository it came from. A credential is scoped to the narrowest operation the
platform allows; where the platform cannot enforce a restriction, the spec says
so plainly and records the compensating control and how it was verified.

### X. Authored work is never overwritten silently
Generated output goes only to paths declared as generated. Concurrent writers
are serialised or told about the conflict. Cleanup preserves anything a person
made (a canvas, a note) and records where it went.
Undo requires explicit intent. Preserve the original save and attribute the
reversal to the person who requested it.

### XI. Sandboxed services are proven inside their own sandbox
A service that runs under systemd hardening (seccomp, `ProtectSystem`,
`RestrictSUIDSGID`, user switching) is verified with at least one smoke check
that runs under the same properties, not only as an unconfined test user.
Folder modes and ownership are declared in the deployment (tmpfiles,
`StateDirectory`, `ReadWritePaths`) and must hold after every activation, not
only after a restart. Subprocess shells start non-interactive with no rc files
(`--norc --noprofile`, stdin not a socket).

### XII. Status says what is true
A status surface (an MCP tool, a dropdown) never implies a result that does not
exist. When something has never succeeded, it says so and shows the real error;
"showing an earlier version" names that version.

## Constraints
- Follow the existing architecture and conventions of the repository.
- Do not introduce new top-level dependencies without recording the reason in
  the plan's research notes.

## Governance
This constitution supersedes ad-hoc preferences. When a spec or plan conflicts
with it, the constitution wins or the conflict is recorded as an open question.

**Version** 0.7.0 (explicit undo, 2026-12-17)
