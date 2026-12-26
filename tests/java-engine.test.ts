import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runJava } from '../src/engine/java/index.ts';
import { describe } from '../src/engine/trace.ts';
import { BAD, RUN } from './java-cases.ts';

const expected: Record<string, { out: string; err: string }> = JSON.parse(readFileSync(new URL('./java-expected.json', import.meta.url), 'utf8'));

for (const c of RUN)
  test(`tracer prints what the JVM prints: ${c.name}`, () => {
    const want = expected[`run/${c.name}`]!;
    const got = runJava(c.code, { stdin: c.stdin ?? [] });
    assert.equal(got.out, want.out, (got.problem ? `${got.problem.kind} line ${got.problem.line}: ${got.problem.msg}` : "no problem") + `\n--- got\n${got.out}\n--- want\n${want.out}`);
    if (want.err) {
      const [, line, msg] = /^runtime:(\d+):([\s\S]*)$/.exec(want.err)!;
      assert.equal(got.problem?.kind, 'runtime');
      assert.equal(got.problem?.line, Number(line));
      assert.equal(got.problem?.msg, `Exception in thread "main" ${msg}`);
    } else assert.equal(got.problem, undefined);
  });

for (const c of BAD)
  test(`tracer rejects what javac rejects: ${c.name}`, () => {
    const [, line, msg] = /^compile:(\d+):([^\n]*)/.exec(expected[`bad/${c.name}`]!.err)!;
    const got = runJava(c.code);
    assert.equal(got.problem?.kind, 'compile', got.problem?.msg ?? `accepted it and printed: ${got.out}`);
    assert.equal(got.problem!.msg.split('\n')[0], msg);
    assert.equal(got.problem!.line, Number(line));
    assert.equal(got.out, '');
  });

test('tracing gives the same output as running, with explained steps', () => {
  for (const c of RUN) {
    if (c.name === 'exceptions') continue; // recurses until the stack is full: too many steps to record
    const run = runJava(c.code, { stdin: c.stdin ?? [] });
    const tr = runJava(c.code, { stdin: c.stdin ?? [], trace: true, maxSteps: 60_000 });
    assert.equal(tr.out, run.out, c.name);
    assert.ok(tr.trace!.steps.length > 5, c.name);
    tr.trace!.steps.slice(0, 300).forEach((_, i) => assert.ok(describe(tr.trace!, i).length > 0));
  }
});

test('endless loops are stopped and reported as our limit, not as a Java error', () => {
  const main = (body: string) => runJava(`public class Main {\n    static void deep() {\n        while (true) { }\n    }\n    public static void main(String[] args) {\n${body}\n    }\n}`).problem!;
  const busy = main('        int x = 0;\n        while (true) {\n            x++;\n        }');
  assert.equal(busy.kind, 'limit');
  assert.ok(busy.line === 7 || busy.line === 8, `points at line ${busy.line}`);
  const chatty = main('        while (true) {\n            System.out.println("again and again");\n        }');
  assert.deepEqual([chatty.kind, chatty.line], ['limit', 7]);
  const inside = main('        deep();');
  assert.deepEqual([inside.kind, inside.line], ['limit', 3]);
});

test('asks for input when interactive, and accepts it on the next run', () => {
  const code = 'import java.util.Scanner;\npublic class Main { public static void main(String[] a) { Scanner in = new Scanner(System.in); System.out.print("Name: "); String n = in.nextLine(); System.out.println("Hi " + n); } }';
  const first = runJava(code, { interactive: true });
  assert.equal(first.needsInput, true);
  assert.equal(first.out, 'Name: ');
  assert.equal(runJava(code, { interactive: true, stdin: ['Lina'] }).out, 'Name: ‹Lina›\nHi Lina\n');
});

test('valid Java outside the subset is called unsupported, never wrong', () => {
  const r = runJava('import java.time.LocalDate;\npublic class Main { public static void main(String[] a) { LocalDate d = LocalDate.now(); System.out.println(d); } }');
  assert.equal(r.problem?.kind, 'unsupported');
});
