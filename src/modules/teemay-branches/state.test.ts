// What the branch control shows (state.ts). Run with `pnpm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access, checkBadge, currentBranch, groupBranches, isStudioState, others, previewPath, type Branch } from './state.ts';

const me = { email: 'chris@example.org', name: 'Chris', canEdit: true };
const branches: Branch[] = [
  { name: 'main', editable: false, state: 'main', previewUrl: 'https://design.example/prototypes/d54tch9kn3mf024t' },
  {
    name: 'studio/chris-buyer-wording',
    editable: true,
    state: 'active',
    check: 'passed',
    previewUrl: 'https://design.example/prototypes/xj63yrbdd2ayewjy',
    editors: [
      { email: 'chris@example.org', name: 'Chris', via: 'mcp' },
      { email: 'david@example.org', name: 'David', via: 'studio' },
      { email: 'david@example.org', name: 'David', via: 'mcp' },
    ],
  },
  { name: 'feature/dev-work', editable: false, state: 'developer branch' },
  { name: 'studio/old', editable: false, state: 'merged', pr: { number: 131, url: 'https://github.example/pull/131' } },
];

test('the open preview decides the current branch; everything else is main', () => {
  assert.equal(currentBranch('/prototypes/xj63yrbdd2ayewjy/artifacts/1h91y4b7zag4na3x', branches)?.name, 'studio/chris-buyer-wording');
  assert.equal(currentBranch('/prototypes/xj63yrbdd2ayewjy', branches)?.name, 'studio/chris-buyer-wording');
  assert.equal(currentBranch('/prototypes/d54tch9kn3mf024t/artifacts/aaaaaaaaaaaaaaaa', branches)?.name, 'main');
  for (const elsewhere of ['/', '/systems/5dx729ytjqc5p7vx', '/prototypes/zzzzzzzzzzzzzzzz', '/prototypes']) {
    assert.equal(currentBranch(elsewhere, branches)?.name, 'main', elsewhere);
  }
  assert.equal(currentBranch('/', []), undefined);
});

test('a preview address must be one of this studio’s prototypes', () => {
  assert.equal(previewPath('https://design.example/prototypes/xj63yrbdd2ayewjy/'), '/prototypes/xj63yrbdd2ayewjy');
  assert.equal(previewPath('/prototypes/xj63yrbdd2ayewjy/artifacts/1h91y4b7zag4na3x'), '/prototypes/xj63yrbdd2ayewjy/artifacts/1h91y4b7zag4na3x');
  for (const bad of [undefined, '', 'https://evil.example/login', 'javascript:alert(1)', '/settings', '/prototypes/short']) {
    assert.equal(previewPath(bad), undefined, String(bad));
  }
});

test('groups: main, editable studio branches, developers’ branches, merged', () => {
  const groups = groupBranches(branches);
  assert.equal(groups.main?.name, 'main');
  assert.deepEqual(groups.studio.map(b => b.name), ['studio/chris-buyer-wording']);
  assert.deepEqual(groups.developer.map(b => b.name), ['feature/dev-work']);
  assert.deepEqual(groups.merged.map(b => b.name), ['studio/old']);
});

test('the check badge says what happened and how loudly', () => {
  assert.deepEqual(checkBadge('passed'), { label: 'Checks passed', tone: 'good' });
  assert.deepEqual(checkBadge('failed'), { label: 'Checks failed', tone: 'bad' });
  assert.equal(checkBadge('running').tone, 'busy');
  assert.equal(checkBadge('stale').label, 'Changed since last check');
  assert.equal(checkBadge(undefined).label, 'Not checked yet');
});

test('says what the person may do, and who else is there', () => {
  assert.match(access(branches[0], me), /Read-only/);
  assert.match(access(branches[1], me), /Editable through/);
  assert.match(access(branches[1], { ...me, canEdit: false }), /You can review it/);
  assert.match(access(branches[2], me), /developer’s branch/);
  assert.equal(access(branches[3], me), 'Merged in pull request #131. Showing main.');
  assert.deepEqual(others(branches[1], me), ['David']);
  assert.deepEqual(others(branches[0], me), []);
});

test('only a well-formed answer from the connector is drawn', () => {
  assert.ok(isStudioState({ me, main: null, handoffReady: false, branches }));
  for (const bad of [null, 'ok', {}, { error: 'unavailable' }, { me, branches: 'none' }, { me: { email: 'x' }, branches: [] }, { me, branches: [{ name: 'main' }] },
    { me, branches: [{ ...branches[1], editors: 'chris' }] },
    { me, branches: [{ ...branches[1], editors: [null] }] },
    { me, branches: [{ ...branches[3], pr: { number: '131' } }] },
  ]) {
    assert.equal(isStudioState(bad), false, JSON.stringify(bad));
  }
});
