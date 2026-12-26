/** Programs run one at a time, and none of them may block the page for good. A pretended worker stands in for Python and for the Java tracer. */
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import type { Loc } from '../src/content/dsl.ts';

// Vite fills in the address of the site. Here there is no Vite.
registerHooks({
  load(url, context, next) {
    const m = next(url, context);
    if (!url.endsWith('/engine/run.ts') || !m.source) return m;
    const text = typeof m.source === 'string' ? m.source : new TextDecoder().decode(m.source);
    return { ...m, source: text.replace('import.meta.env.BASE_URL', "'/'") };
  },
});

type Hear = (e: { data?: unknown }) => void;
let started = 0;
let ended = 0;

class PretendedWorker {
  hears: Record<string, Set<Hear>> = { message: new Set(), error: new Set() };
  alive = true;
  booted = false;
  constructor() {
    started++;
  }
  addEventListener(type: string, f: Hear) {
    this.hears[type]!.add(f);
  }
  removeEventListener(type: string, f: Hear) {
    this.hears[type]!.delete(f);
  }
  terminate() {
    if (this.alive) ended++;
    this.alive = false;
  }
  tell(type: string, data?: unknown) {
    if (this.alive) for (const f of [...this.hears[type]!]) f({ data });
  }
  /** The text of the “program” says how it behaves. */
  postMessage({ id, code }: { id: number; code: string }) {
    if (code === 'java') return void setTimeout(() => this.tell('message', { id, result: { out: 'from the tracer\n' } }), 5);
    if (!this.booted) this.tell('message', { id, t: 'status', s: 'boot' });
    this.booted = true;
    setTimeout(() => {
      if (code === 'breaks') return this.tell('error');
      if (code === 'fails') return this.tell('message', { id, t: 'fail', msg: 'no network' });
      this.tell('message', { id, t: 'status', s: 'run' });
      this.tell('message', { id, t: 'out', s: `${code} 1\n` });
      if (code !== 'endless') setTimeout(() => this.tell('message', { id, t: 'done', json: JSON.stringify({ out: `${code} 1\n${code} 2\n` }) }), 5);
    }, 5);
  }
}
Object.assign(globalThis, { document: { baseURI: 'http://localhost/' }, Worker: PretendedWorker });
const { pythonReady, run } = await import('../src/engine/run.ts');
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

test('programs run one after the other, and the second one says that it waits', async () => {
  assert.equal(pythonReady(), false);
  const seen: string[] = [];
  const a = run('python', 'a');
  const b = run('python', 'b', { onStatus: (s: Loc) => seen.push(s[0]) });
  assert.match(seen[0]!, /^Another program/);
  assert.equal((await a.result).out, 'a 1\na 2\n');
  assert.equal((await b.result).out, 'b 1\nb 2\n');
  assert.deepEqual(seen.slice(1), ['Running…']);
  assert.equal(started, 1);
  assert.equal(pythonReady(), true);
});

test('stopping an endless program keeps its output, and the next one starts afresh', async () => {
  const live: string[] = [];
  const a = run('python', 'endless', { onOut: (s) => live.push(s) });
  await pause(20);
  assert.equal(pythonReady(), false);
  const b = run('python', 'b');
  a.stop();
  const r = await a.result;
  assert.deepEqual([r.problem?.kind, r.out, live], ['limit', 'endless 1\n', ['endless 1\n']]);
  assert.equal((await b.result).out, 'b 1\nb 2\n');
  assert.deepEqual([started, ended], [2, 1]);
});

test('a waiting program can be stopped at once, without disturbing the running one', async () => {
  const a = run('python', 'endless');
  await pause(20);
  const b = run('python', 'b');
  const before = ended;
  b.stop();
  assert.equal((await b.result).problem?.kind, 'limit');
  assert.equal(ended, before);
  a.stop();
  await a.result;
  assert.equal((await run('python', 'c').result).out, 'c 1\nc 2\n');
});

test('stopping a finished program does nothing', async () => {
  const a = run('python', 'a');
  await a.result;
  const before = ended;
  a.stop();
  assert.equal(ended, before);
  assert.equal(pythonReady(), true);
});

test('with patience, an endless program ends by itself', async () => {
  const r = await run('python', 'endless', { patience: 40 }).result;
  assert.deepEqual([r.problem?.kind, r.out], ['limit', 'endless 1\n']);
  assert.equal((await run('python', 'c', { patience: 40 }).result).out, 'c 1\nc 2\n');
  await pause(60);
  assert.equal(pythonReady(), true, 'the alarm of a finished program must not go off later');
});

test('a runtime that breaks or cannot be loaded is reported, and the next program tries again', async () => {
  assert.equal((await run('python', 'breaks').result).problem?.msg, 'Python could not start');
  assert.equal((await run('python', 'fails').result).problem?.msg, 'no network');
  assert.equal((await run('python', 'c').result).out, 'c 1\nc 2\n');
});

test('the Java tracer reports its status before run() has returned, and gives its result', async () => {
  const seen: string[] = [];
  const job = run('java', 'java', { onStatus: (s: Loc) => seen.push(s[0]) });
  assert.deepEqual(seen, ['Running…']);
  assert.equal((await job.result).out, 'from the tracer\n');
});
