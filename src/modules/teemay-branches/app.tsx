// Branches in the app: one control on the rail. It shows which branch of the app the open prototype is a preview of
// (main, when it is none), and a menu of every branch: which are editable, each one's checks, who is on it, and its
// pull request. Choosing a branch opens its preview. It asks the Design Studio connector on this origin for all of
// it, and draws nothing when there is no connector (any studio but Teemay's).
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import { HugeiconsIcon } from '@hugeicons/react';
import { GitBranchIcon, GitPullRequestIcon, LockIcon, PencilEdit02Icon } from '@hugeicons/core-free-icons';
import type { ModuleApp } from '#studio/ui';
import { railButtonClass } from '#studio/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  toast,
} from '#studio/components';
import {
  access,
  checkBadge,
  currentBranch,
  groupBranches,
  isStudioState,
  others,
  previewNote,
  previewPath,
  type Branch,
  type StudioState,
  type Tone,
} from './state';

const API = '/studio-api';
const REFRESH_MS = 20_000;
const HEARTBEAT_MS = 30_000;

/** The connector's view of the branches, refreshed while the tab is visible. Null until known, or when there is none. */
function useStudioState(): [StudioState | null, () => Promise<StudioState | null>] {
  const [state, setState] = useState<StudioState | null>(null);
  const absent = useRef(false);
  // Refreshes overlap (the timer, the tab becoming visible, a preview being waited for); only an answer
  // to a request newer than the one last shown is shown.
  const asked = useRef(0);
  const shown = useRef(0);
  const load = useCallback(async () => {
    if (absent.current) return null;
    const request = ++asked.current;
    try {
      const response = await fetch(`${API}/state`, { headers: { accept: 'application/json' } });
      // No connector on this studio: stop asking, and show nothing. Anything else that is not an answer
      // (a gateway's error page while the connector restarts) is passing: what is shown stays, and the
      // next refresh asks again.
      if (response.status === 404) {
        // Unless a newer request has already been answered: this one is old news.
        if (request < shown.current) return null;
        absent.current = true;
        setState(null);
        return null;
      }
      if (!response.ok || !(response.headers.get('content-type') ?? '').includes('json')) return null;
      // An answer of another shape (an error object during a rollout) is not drawn: the last good one stays.
      const next: unknown = await response.json();
      if (!isStudioState(next)) return null;
      if (request < shown.current) return next;
      shown.current = request;
      setState(next);
      return next;
    } catch {
      return null;
    }
  }, []);
  useEffect(() => {
    void load();
    const timer = setInterval(() => document.visibilityState === 'visible' && void load(), REFRESH_MS);
    const onVisible = () => document.visibilityState === 'visible' && void load();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [load]);
  return [state, load];
}

const post = (path: string, body: unknown) =>
  fetch(`${API}/${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

// Studio's theme has a colour for trouble and none for success or waiting, so those two are given here.
const dotClass: Record<Tone, string> = { good: '', bad: 'bg-destructive', busy: 'animate-pulse', quiet: 'bg-muted-foreground/50' };
const dotColor: Partial<Record<Tone, string>> = { good: 'oklch(0.72 0.17 150)', busy: 'oklch(0.78 0.16 75)' };
function Dot({ tone, className = '' }: { tone: Tone; className?: string }) {
  return <span aria-hidden='true' className={`size-2 shrink-0 rounded-full ${dotClass[tone]} ${className}`} style={{ backgroundColor: dotColor[tone] }} />;
}

function Row({ branch, me, current, onOpen }: { branch: Branch; me: StudioState['me']; current: boolean; onOpen: () => void }) {
  // A result is shown wherever there is one; "not checked yet" only where a check is to come.
  const badge = branch.check || branch.editable ? checkBadge(branch.check) : null;
  const mayEdit = branch.editable && me.canEdit;
  const here = others(branch, me);
  const note = previewNote(branch);
  return (
    <DropdownMenuItem onClick={onOpen} className='flex flex-col items-start gap-0.5 py-1.5' aria-current={current ? 'true' : undefined}>
      <span className='flex w-full items-center gap-2'>
        <HugeiconsIcon icon={mayEdit ? PencilEdit02Icon : LockIcon} size={14} className='shrink-0 text-muted-foreground' />
        <span className={`min-w-0 flex-1 truncate font-mono text-xs ${current ? 'font-semibold text-foreground' : ''}`}>{branch.name}</span>
        {badge && (
          <span className='flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground' data-check={branch.check ?? 'unchecked'}>
            <Dot tone={badge.tone} />
            {badge.label}
          </span>
        )}
        {branch.pr && (
          <span className='flex shrink-0 items-center gap-1 text-xs text-muted-foreground'>
            <HugeiconsIcon icon={GitPullRequestIcon} size={12} />#{branch.pr.number}
          </span>
        )}
      </span>
      <span className='pl-[22px] text-xs text-muted-foreground'>
        {access(branch, me)}
        {here.length > 0 && ` ${here.join(', ')} ${here.length === 1 ? 'is' : 'are'} on it now.`}
        {note && ` ${note}`}
      </span>
    </DropdownMenuItem>
  );
}

/** A branch's pull request, as an entry of its own so it can be reached and opened from the keyboard. */
function PullRequest({ branch }: { branch: Branch }) {
  if (!branch.pr) return null;
  const { url, number } = branch.pr;
  return (
    <DropdownMenuItem onClick={() => window.open(url, '_blank', 'noopener,noreferrer')} className='gap-2 py-1 pl-[30px] text-xs text-muted-foreground'>
      <HugeiconsIcon icon={GitPullRequestIcon} size={12} />
      Open pull request #{number} on GitHub
    </DropdownMenuItem>
  );
}

function BranchControl({ side }: { side: 'right' | 'bottom' }) {
  const [state, reload] = useStudioState();
  const pathname = useRouterState({ select: s => s.location.pathname });
  const navigate = useNavigate();
  const current = state ? currentBranch(pathname, state.branches) : undefined;
  // The branch most recently chosen from the menu: only it may move the page once its preview is ready.
  const chosen = useRef(0);
  // Going anywhere else, by any means, withdraws a preview that is still being prepared.
  useEffect(() => {
    chosen.current++;
    return () => {
      chosen.current++;
    };
  }, [pathname]);

  // While someone who can edit has a studio branch's preview open, the others on it see them.
  const beat = state?.me.canEdit && current?.editable ? current.name : null;
  useEffect(() => {
    if (!beat) return;
    const send = () => document.visibilityState === 'visible' && void post('presence', { branch: beat }).catch(() => {});
    send();
    const timer = setInterval(send, HEARTBEAT_MS);
    return () => clearInterval(timer);
  }, [beat]);

  if (!state || !current) return null;
  const groups = groupBranches(state.branches);
  const badge = current.editable ? checkBadge(current.check) : null;

  const open = async (branch: Branch) => {
    const choice = ++chosen.current;
    const path = previewPath(branch.previewUrl);
    if (path) return void navigate({ to: path as never });
    if (branch.state === 'merged') return void toast.add({ title: access(branch, state.me) });
    // A developer's branch is drawn on request.
    try {
      const asked = await post('preview', { branch: branch.name });
      if (!asked.ok) return void toast.add({ type: 'error', title: `Could not prepare a preview of ${branch.name}.` });
      toast.add({ title: `Preparing a preview of ${branch.name}. This takes about a minute.` });
      for (let tries = 0; tries < 30; tries++) {
        await new Promise(resolve => setTimeout(resolve, 4000));
        if (chosen.current !== choice) return; // another branch was chosen meanwhile
        const next = await reload();
        const ready = previewPath(next?.branches.find(b => b.name === branch.name)?.previewUrl);
        if (ready && chosen.current === choice) return void navigate({ to: ready as never });
      }
      toast.add({ title: `The preview of ${branch.name} is not ready yet. Try the branch menu again shortly.` });
    } catch {
      toast.add({ type: 'error', title: `Could not prepare a preview of ${branch.name}.` });
    }
  };
  const rows = (list: Branch[]) =>
    list.flatMap(b => [
      <Row key={b.name} branch={b} me={state.me} current={b.name === current.name} onOpen={() => void open(b)} />,
      b.editable && (
        <DropdownMenuItem
          key={`${b.name} history`}
          className='py-1 pl-[30px] text-xs text-muted-foreground'
          aria-label={`About this branch, ${b.name}`}
          onClick={() => window.location.assign(`${API}/history?branch=${encodeURIComponent(b.name)}`)}
        >
          About this branch
        </DropdownMenuItem>
      ),
      <PullRequest key={`${b.name} pr`} branch={b} />,
    ]);
  const label = `Branch: ${current.name}${current.editable && state.me.canEdit ? '' : ' (read-only)'}`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<button type='button' aria-label={label} title={label} data-testid='branch-control' data-branch={current.name} className={`${railButtonClass} relative`} />}
      >
        <HugeiconsIcon icon={GitBranchIcon} size={16} />
        {badge ? <Dot tone={badge.tone} className='absolute right-1 bottom-1 ring-2 ring-sidebar' /> : <span aria-hidden='true' className='absolute right-1 bottom-1 size-2 rounded-full bg-primary ring-2 ring-sidebar' />}
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align='start' className='w-[26rem] max-w-[calc(100vw-4rem)]'>
        <DropdownMenuGroup>
          <DropdownMenuLabel className='flex flex-col gap-0.5'>
            <span>
              On <span className='font-mono'>{current.name}</span>
            </span>
            <span className='text-xs font-normal text-muted-foreground'>{access(current, state.me)}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {groups.main && rows([groups.main])}
          {groups.studio.length > 0 && <DropdownMenuLabel className='text-xs text-muted-foreground'>Studio branches</DropdownMenuLabel>}
          {rows(groups.studio)}
        </DropdownMenuGroup>
        {groups.developer.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel className='text-xs text-muted-foreground'>Developers’ branches</DropdownMenuLabel>
              {rows(groups.developer)}
            </DropdownMenuGroup>
          </>
        )}
        {groups.merged.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel className='text-xs text-muted-foreground'>Merged</DropdownMenuLabel>
              {rows(groups.merged)}
            </DropdownMenuGroup>
          </>
        )}
        {!state.me.canEdit && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className='text-xs font-normal text-muted-foreground'>You are signed in as {state.me.email}, which can review but not edit.</DropdownMenuLabel>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default {
  icon: GitBranchIcon,
  rail: 'none',
  order: 60,
  shell: BranchControl,
} satisfies ModuleApp;
