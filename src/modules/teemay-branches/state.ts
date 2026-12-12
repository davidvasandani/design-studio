// What the branch control shows, worked out from the connector's answer. No React here, so it is tested on its own
// (state.test.ts).

export type Check = 'unchecked' | 'stale' | 'queued' | 'running' | 'passed' | 'failed';
export type Branch = {
  name: string;
  editable: boolean;
  /** main, developer branch, active, handed-off or merged. */
  state: string;
  previewUrl?: string;
  check?: Check;
  editors?: { email: string; name: string; via: 'studio' | 'mcp' }[];
  pr?: { number: number; url: string };
  owner?: string;
  /** preview: the last preview job's result (queued, passed or failed). */
  preview?: string;
  /** Why the last preview could not be made. */
  previewError?: string;
  /** The commit the live preview shows; null when the branch has never built. */
  previewShows?: string | null;
};
export type StudioState = {
  me: { email: string; name: string; canEdit: boolean };
  main: string | null;
  handoffReady: boolean;
  branches: Branch[];
};

const PROTOTYPE = /^\/prototypes\/([0-9a-z]{16})(?:\/|$)/;
/** The app path of a preview address, or undefined when it is not one of this studio's. */
export function previewPath(url: string | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const { pathname } = new URL(url, 'https://studio.invalid');
    return PROTOTYPE.test(pathname) ? pathname.replace(/\/$/, '') : undefined;
  } catch {
    return undefined;
  }
}

/** The branch whose preview is open. Anything else in the studio is main, which is where it opens. */
export function currentBranch(pathname: string, branches: Branch[]): Branch | undefined {
  const open = PROTOTYPE.exec(pathname)?.[1];
  const shown = open && branches.find(b => PROTOTYPE.exec(previewPath(b.previewUrl) ?? '')?.[1] === open);
  return shown || branches.find(b => b.name === 'main');
}

export type Groups = { main?: Branch; studio: Branch[]; developer: Branch[]; merged: Branch[] };
export function groupBranches(branches: Branch[]): Groups {
  return {
    main: branches.find(b => b.name === 'main'),
    studio: branches.filter(b => b.editable),
    developer: branches.filter(b => !b.editable && b.name !== 'main' && b.state !== 'merged'),
    merged: branches.filter(b => b.state === 'merged'),
  };
}

export type Tone = 'good' | 'bad' | 'busy' | 'quiet';
/** The badge for a branch's checks: what to say, and how loudly. */
export function checkBadge(check: Check | undefined): { label: string; tone: Tone } {
  switch (check) {
    case 'passed':
      return { label: 'Checks passed', tone: 'good' };
    case 'failed':
      return { label: 'Checks failed', tone: 'bad' };
    case 'running':
      return { label: 'Checking', tone: 'busy' };
    case 'queued':
      return { label: 'Check queued', tone: 'busy' };
    case 'stale':
      return { label: 'Changed since last check', tone: 'quiet' };
    default:
      return { label: 'Not checked yet', tone: 'quiet' };
  }
}

/** One line on what the signed-in person may do with a branch. */
export function access(branch: Branch, me: StudioState['me']): string {
  if (branch.name === 'main') return 'Read-only. Editing main starts a studio branch.';
  if (branch.state === 'merged') return branch.pr ? `Merged in pull request #${branch.pr.number}. Showing main.` : 'Merged.';
  if (!branch.editable) return 'A developer’s branch. Read-only here.';
  return me.canEdit ? 'Editable through the Design Studio connector.' : 'Editable by Teemay’s operators. You can review it.';
}

/**
 * What to say about a preview that could not be made, or nothing. It names the earlier save that is showing only when
 * there is one: a branch that has never built has no preview to point at.
 */
export function previewNote(branch: Branch): string | undefined {
  if (!branch.previewError) return undefined;
  const reason = branch.previewError.split('\n')[0].slice(0, 200);
  if (branch.previewShows) return `The last save could not be shown; the preview shows the earlier save ${branch.previewShows.slice(0, 12)}. ${reason}`;
  return `No preview yet: this branch has not built. ${reason}`;
}

/** Other people on the branch, by name, without the person looking. */
export function others(branch: Branch, me: StudioState['me']): string[] {
  return [...new Set((branch.editors ?? []).filter(e => e.email !== me.email).map(e => e.name))];
}

/** Whether an answer from the connector is the state this control can draw. Anything else is ignored. */
export function isStudioState(value: unknown): value is StudioState {
  const state = value as Partial<StudioState> | null;
  return Boolean(
    state &&
      typeof state === 'object' &&
      typeof state.me?.email === 'string' &&
      typeof state.me?.canEdit === 'boolean' &&
      Array.isArray(state.branches) &&
      state.branches.every(
        b =>
          b &&
          typeof b.name === 'string' &&
          typeof b.editable === 'boolean' &&
          typeof b.state === 'string' &&
          (b.previewUrl === undefined || typeof b.previewUrl === 'string') &&
          (b.previewError === undefined || typeof b.previewError === 'string') &&
          (b.previewShows === undefined || b.previewShows === null || typeof b.previewShows === 'string') &&
          (b.pr === undefined || (b.pr !== null && typeof b.pr.number === 'number' && typeof b.pr.url === 'string')) &&
          (b.editors === undefined ||
            (Array.isArray(b.editors) && b.editors.every(e => e && typeof e.email === 'string' && typeof e.name === 'string'))),
      ),
  );
}
