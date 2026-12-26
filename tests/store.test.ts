/** Progress, streak, backup and sync. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

const kept = new Map<string, string>();
let full = false;
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  // Like the real one: `Object.keys` gives the names of what is stored.
  value: new Proxy({
    getItem: (k: string) => kept.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (full) throw new Error('QuotaExceededError');
      kept.set(k, String(v));
    },
    removeItem: (k: string) => void kept.delete(k),
  }, { ownKeys: () => [...kept.keys()], getOwnPropertyDescriptor: () => ({ configurable: true, enumerable: true }) }),
});
const { actions, connectSync, draftOf, emptyProgress, getProgress, keepDraft, localDay, mergeProgress, parseProgress, streak } = await import('../src/lib/store.ts');
const saved = () => JSON.parse(kept.get('sifr.progress.v1') ?? 'null');

test('finishing a lesson is remembered and can be taken back', () => {
  actions.reset();
  actions.complete('py-what');
  assert.ok(saved().done['py-what'] > 0);
  assert.deepEqual(saved().days, [localDay()]);
  actions.uncomplete('py-what');
  assert.deepEqual(saved().done, {});
});

test('a solved exercise stays solved, whatever is tried afterwards', () => {
  actions.reset();
  actions.answer('x', false);
  assert.deepEqual(getProgress().ex.x, { ok: false, tries: 1 });
  actions.answer('x', true);
  actions.answer('x', false);
  assert.deepEqual(getProgress().ex.x, { ok: true, tries: 3 });
});

test('the best score is kept, and starts again when the check has changed', () => {
  actions.reset();
  actions.score('py-if', 2, 4);
  actions.score('py-if', 4, 4);
  actions.score('py-if', 1, 4);
  assert.deepEqual({ ...getProgress().checks['py-if'], at: 0 }, { best: 4, last: 1, total: 4, tries: 3, at: 0 });
  actions.score('py-if', 2, 5);
  assert.equal(getProgress().checks['py-if']!.best, 2);
});

test('recently visited: newest first, no doubles, at most twelve', () => {
  actions.reset();
  for (let i = 0; i < 15; i++) actions.visit(`l${i}`);
  actions.visit('l10');
  const ids = getProgress().recent.map((r) => r.id);
  assert.equal(ids.length, 12);
  assert.equal(ids[0], 'l10');
  assert.equal(new Set(ids).size, 12);
});

test('bookmarks, notes and project steps', () => {
  actions.reset();
  actions.toggleMark('a');
  assert.ok(getProgress().marks.a);
  actions.toggleMark('a');
  assert.deepEqual(getProgress().marks, {});
  actions.note('a', 'remember this');
  assert.equal(getProgress().notes.a!.text, 'remember this');
  actions.note('a', '   ');
  assert.deepEqual(getProgress().notes, {});
  actions.projectStep('bank', 2, true);
  actions.projectStep('bank', 0, true);
  actions.projectStep('bank', 2, true);
  assert.deepEqual(getProgress().projects.bank, [0, 2]);
  actions.projectStep('bank', 0, false);
  assert.deepEqual(getProgress().projects.bank, [2]);
});

test('streak', () => {
  const now = new Date(2026, 2, 1, 9); // 1 March 2026: the day before is 28 February
  assert.deepEqual(streak([], now), { current: 0, best: 0 });
  assert.deepEqual(streak(['2026-03-01'], now), { current: 1, best: 1 });
  assert.deepEqual(streak(['2026-02-27', '2026-02-28', '2026-03-01'], now), { current: 3, best: 3 });
  assert.deepEqual(streak(['2026-02-27', '2026-02-28'], now), { current: 2, best: 2 }, 'today is not over yet');
  assert.deepEqual(streak(['2026-02-26', '2026-02-27'], now), { current: 0, best: 2 });
  assert.deepEqual(streak(['2026-01-01', '2026-01-02', '2026-01-03', '2026-03-01'], now), { current: 1, best: 3 });
});

test('damaged or foreign data is refused or cleaned, never trusted', () => {
  for (const x of [null, 5, 'text', [], {}, { v: 2 }]) assert.equal(parseProgress(x), null);
  const p = parseProgress({ v: 1, done: { a: 1, b: 'x' }, checks: { a: { best: 1 } }, ex: 7, marks: null, recent: [{ id: 'a', at: 1 }, { id: 3 }], days: ['2026-01-02', 'soon', '2026-01-02'], notes: { a: { text: 5, at: 1 } }, projects: { x: [1, 'y'] } });
  assert.deepEqual(p, { ...emptyProgress(), done: { a: 1 }, recent: [{ id: 'a', at: 1 }], days: ['2026-01-02'] });
});

test('merging two devices loses nothing', () => {
  const a = { ...emptyProgress(), updated: 5, done: { x: 10, y: 20 }, days: ['2026-01-01'], projects: { bank: [0, 1] }, notes: { x: { text: 'old', at: 1 } }, checks: { x: { best: 3, last: 3, total: 4, tries: 1, at: 1 } }, ex: { e: { ok: true, tries: 1 } }, recent: [{ id: 'x', at: 1 }] };
  const b = { ...emptyProgress(), updated: 9, done: { x: 5, z: 30 }, days: ['2026-01-02'], projects: { bank: [1, 3] }, notes: { x: { text: 'new', at: 2 } }, checks: { x: { best: 2, last: 2, total: 4, tries: 4, at: 7 } }, ex: { e: { ok: false, tries: 6 } }, recent: [{ id: 'x', at: 8 }, { id: 'z', at: 3 }] };
  const m = mergeProgress(a, b);
  assert.deepEqual(m.done, { x: 5, y: 20, z: 30 });
  assert.deepEqual(m.days, ['2026-01-01', '2026-01-02']);
  assert.deepEqual(m.projects.bank, [0, 1, 3]);
  assert.equal(m.notes.x!.text, 'new');
  assert.deepEqual(m.checks.x, { best: 3, last: 2, total: 4, tries: 4, at: 7 });
  assert.deepEqual(m.ex.e, { ok: true, tries: 6 });
  assert.deepEqual(m.recent, [{ id: 'x', at: 8 }, { id: 'z', at: 3 }]);
  assert.deepEqual(mergeProgress(b, a), { ...m }, 'the order does not matter');
});

test('a change starts from what another tab has saved meanwhile', () => {
  actions.reset();
  actions.complete('here');
  // The other tab finishes a second lesson and solves an exercise.
  const other = saved();
  kept.set('sifr.progress.v1', JSON.stringify({ ...other, done: { ...other.done, there: 5 }, ex: { e: { ok: true, tries: 2 } } }));
  actions.toggleMark('here');
  assert.deepEqual(Object.keys(saved().done).sort(), ['here', 'there']);
  assert.deepEqual(saved().ex, { e: { ok: true, tries: 2 } });
  assert.ok(getProgress().done.there, 'and it is visible in this tab too');
  // Something erased over there does not come back from here.
  kept.set('sifr.progress.v1', JSON.stringify(emptyProgress()));
  actions.note('here', 'new');
  assert.deepEqual([saved().done, saved().marks, saved().notes.here.text], [{}, {}, 'new']);
});

test('when the storage is full, the page goes on in memory and saves everything later', () => {
  actions.reset();
  actions.complete('a');
  full = true;
  actions.complete('b');
  actions.complete('c');
  keepDraft('java', 'class Main {}');
  assert.deepEqual(Object.keys(getProgress().done), ['a', 'b', 'c']);
  assert.deepEqual(Object.keys(saved().done), ['a']);
  full = false;
  actions.complete('d');
  assert.deepEqual(Object.keys(saved().done), ['a', 'b', 'c', 'd']);
});

test('code in the editors is kept for each place, and forgotten when everything is erased', () => {
  assert.equal(draftOf('python'), null);
  keepDraft('python', 'print(1)');
  keepDraft('play:tip', '');
  assert.deepEqual([draftOf('python'), draftOf('play:tip'), draftOf('java')], ['print(1)', '', null], 'an emptied editor stays empty');
  keepDraft('play:tip', null);
  assert.equal(draftOf('play:tip'), null);
  actions.complete('a');
  actions.reset();
  assert.equal(draftOf('python'), null);
  assert.deepEqual([...kept.keys()], ['sifr.progress.v1']);
});

test('a backup can be read back', () => {
  actions.reset();
  actions.complete('ja-what');
  actions.note('ja-what', 'نص عربي');
  assert.deepEqual(parseProgress(JSON.parse(JSON.stringify(getProgress()))), getProgress());
});

test('cloud sync sends nothing while the saved copy cannot be read, because that would overwrite it', async () => {
  actions.reset();
  const sent: unknown[] = [];
  await assert.rejects(connectSync({ pull: async () => { throw new Error('offline'); }, push: async (p) => void sent.push(p) }));
  actions.complete('here');
  await new Promise((r) => setTimeout(r, 1700));
  assert.deepEqual(sent, []);
});

test('cloud sync merges first and then sends changes', async () => {
  actions.reset();
  actions.complete('here');
  const sent: unknown[] = [];
  await connectSync({ pull: async () => ({ ...emptyProgress(), done: { there: 1 } }), push: async (p) => void sent.push(Object.keys(p.done).sort()) });
  assert.deepEqual(Object.keys(getProgress().done).sort(), ['here', 'there']);
  await new Promise((r) => setTimeout(r, 1700));
  assert.deepEqual(sent, [['here', 'there']]);
});
