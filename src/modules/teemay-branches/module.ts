import type { ModuleSpec } from '#studio/module';

// Branches: a control on the rail that lists the branches of the app this studio previews, which of them can be
// edited, each one's checks and who is on it. It reads the Design Studio connector on the same origin
// (/studio-api/state) and shows nothing in a studio that has no connector.
export default {
  lib: false,
  id: 'teemay-branches',
  label: 'Branches',
  version: '0.1.0',
  requires: '0.6.1',
  description:
    'Lists the app branches previewed in this studio, marks which are editable, and shows each one’s checks, editors and pull request.',
  optional: true,
  settings: { group: 'team', order: 20 },
  instructions: [
    {
      path: 'skills/use-teemay-branches/',
      when: 'asks about app branches, branch previews, or why a previewed screen cannot be edited in the studio',
    },
  ],
} satisfies ModuleSpec;
